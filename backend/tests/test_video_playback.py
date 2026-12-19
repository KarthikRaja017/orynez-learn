"""Video playback + resume: range streaming, progress save/restore,
auto-completion, Continue Watching, and stream auth/isolation."""
import io
import json
import os
import shutil
import subprocess

import psycopg
import pytest

from app.config import settings
from app.drive import (
    cap_range_header, is_local_source, make_playback_token, make_stream_token,
    playback_mode, resolve_local_path, service_account_info,
    verify_playback_token, verify_stream_token,
)

SAMPLE = bytes((i * 7) % 256 for i in range(100_000))


@pytest.fixture(scope="module")
def media(tmp_path_factory):
    """A local sample video under a temp MEDIA_DIR."""
    d = tmp_path_factory.mktemp("media")
    (d / "sample.mp4").write_bytes(SAMPLE)
    old = settings.MEDIA_DIR
    settings.MEDIA_DIR = str(d)
    yield d
    settings.MEDIA_DIR = old


@pytest.fixture(scope="module")
def video_course(client, auth, media):
    """Own course (independent of other test files): one local-stream
    episode, one Drive episode, one preview episode; an enrolled student
    and an outsider who is not enrolled."""
    r = client.post("/api/admin/courses", json={
        "title": "Video Playback Course", "description": "streaming tests",
        "instructor_name": "Orynez Faculty", "status": "Published"}, headers=auth)
    assert r.status_code == 200, r.text
    cid = r.json()["data"]["id"]
    r = client.post(f"/api/admin/courses/{cid}/chapters",
                    json={"title": "Watch", "chapter_number": 1}, headers=auth)
    ch = r.json()["data"]["id"]

    def add_episode(number, title, drive_file_id, is_preview=False, duration=600):
        with psycopg.connect(os.environ["DATABASE_URL"], autocommit=True) as conn:
            row = conn.execute(
                "INSERT INTO course_episodes (chapter_id, course_id, title, "
                "episode_number, drive_file_id, duration_seconds, is_preview, is_published) "
                "VALUES (%s,%s,%s,%s,%s,%s,%s,TRUE) RETURNING id",
                (ch, cid, title, number, drive_file_id, duration, is_preview)).fetchone()
        return str(row[0])

    eps = {
        "local": add_episode(1, "Local lesson", "local:sample.mp4"),
        "drive": add_episode(2, "Drive lesson", "1AbC2dEfGhIjKlMnOpQrStUvWxYz"),
        "preview": add_episode(3, "Preview lesson", "local:sample.mp4", is_preview=True),
        "resume": add_episode(4, "Resume lesson", "local:sample.mp4", duration=0),
    }

    def make_student(email):
        r = client.post("/api/admin/students", json={
            "full_name": "Video Student", "email": email,
            "password": "StudentPass123"}, headers=auth)
        assert r.status_code == 200, r.text
        sid = r.json()["data"]["id"]
        r = client.post("/api/auth/login",
                        json={"email": email, "password": "StudentPass123"})
        return sid, {"Authorization": f"Bearer {r.json()['data']['access_token']}"}

    student_id, sauth = make_student("video-student@test.com")
    _, outsider = make_student("video-outsider@test.com")
    r = client.post("/api/admin/enrollments",
                    json={"student_id": student_id, "course_id": cid}, headers=auth)
    assert r.status_code == 200, r.text
    return {"id": cid, "episodes": eps, "student_id": student_id,
            "sauth": sauth, "outsider": outsider}


# ---------- Range streaming (local source) ----------

def test_stream_full_and_ranges(client, video_course):
    ep = video_course["episodes"]["local"]
    h = video_course["sauth"]
    r = client.get(f"/api/drive/stream/{ep}", headers=h)
    assert r.status_code == 200 and r.content == SAMPLE
    assert r.headers["accept-ranges"] == "bytes"
    assert r.headers["content-type"].startswith("video/mp4")

    r = client.get(f"/api/drive/stream/{ep}",
                   headers={**h, "Range": "bytes=1000-1999"})
    assert r.status_code == 206
    assert r.content == SAMPLE[1000:2000]
    assert r.headers["content-range"] == f"bytes 1000-1999/{len(SAMPLE)}"
    assert r.headers["content-length"] == "1000"

    r = client.get(f"/api/drive/stream/{ep}",
                   headers={**h, "Range": "bytes=99900-"})
    assert r.status_code == 206 and r.content == SAMPLE[99900:]

    r = client.get(f"/api/drive/stream/{ep}",
                   headers={**h, "Range": "bytes=-500"})
    assert r.status_code == 206 and r.content == SAMPLE[-500:]
    assert r.headers["content-range"] == f"bytes {len(SAMPLE)-500}-{len(SAMPLE)-1}/{len(SAMPLE)}"

    # student-prefix alias serves the same stream
    r = client.get(f"/api/student/drive/stream/{ep}",
                   headers={**h, "Range": "bytes=0-9"})
    assert r.status_code == 206 and r.content == SAMPLE[:10]


def test_stream_unsatisfiable_range_416(client, video_course):
    ep = video_course["episodes"]["local"]
    r = client.get(f"/api/drive/stream/{ep}",
                   headers={**video_course["sauth"], "Range": "bytes=999999-"})
    assert r.status_code == 416
    assert r.headers["content-range"] == f"bytes */{len(SAMPLE)}"


def test_stream_auth_and_isolation(client, auth, video_course):
    ep = video_course["episodes"]["local"]
    # no credentials at all
    assert client.get(f"/api/drive/stream/{ep}").status_code == 401
    # signed in but NOT enrolled -> cannot stream
    r = client.get(f"/api/drive/stream/{ep}", headers=video_course["outsider"])
    assert r.status_code == 403
    # admin can stream without enrollment
    r = client.get(f"/api/drive/stream/{ep}",
                   headers={**auth, "Range": "bytes=0-3"})
    assert r.status_code == 206
    # playback token (what the <video> element uses) works without a header
    detail = client.get(f"/api/student/episodes/{ep}",
                        headers=video_course["sauth"]).json()["data"]
    assert detail["playback_mode"] == "stream"
    assert detail["stream"]["available"] is True
    assert detail["stream"]["url"].startswith(f"/api/drive/stream/{ep}?token=")
    assert detail["stream"]["expires_at"]
    assert detail["stream_url"] == detail["stream"]["url"]
    # signed-token streaming without a Bearer header (what <video> uses)
    r = client.get(detail["stream"]["url"], headers={"Range": "bytes=0-3"})
    assert r.status_code == 206 and r.content == SAMPLE[:4]
    assert r.headers["content-disposition"] == "inline"
    assert r.headers["cache-control"] == "private, no-store"
    # a token minted for a different episode is rejected
    other, _ = make_stream_token(video_course["student_id"],
                                 video_course["episodes"]["drive"])
    assert client.get(f"/api/drive/stream/{ep}?token={other}").status_code == 403
    # preview episodes stream for any signed-in user
    r = client.get(f"/api/drive/stream/{video_course['episodes']['preview']}",
                   headers={**video_course["outsider"], "Range": "bytes=0-3"})
    assert r.status_code == 206


def test_drive_episode_without_credentials_stream_unavailable(client, video_course, monkeypatch):
    """No service account: stream.available=false and NO Drive link,
    preview/download URL or file id anywhere in the student payload."""
    monkeypatch.setattr(settings, "GOOGLE_SERVICE_ACCOUNT_JSON", "")
    monkeypatch.setattr(settings, "GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON", "")
    monkeypatch.setattr(settings, "GOOGLE_SERVICE_ACCOUNT_JSON_PATH", "")
    monkeypatch.setattr(settings, "GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON_PATH", "")
    ep = video_course["episodes"]["drive"]
    r = client.get(f"/api/student/episodes/{ep}", headers=video_course["sauth"])
    assert r.status_code == 200, r.text
    assert "drive.google" not in r.text
    detail = r.json()["data"]
    assert detail["stream"] == {"available": False, "url": None, "expires_at": None}
    assert detail["playback_mode"] is None
    assert detail["stream_url"] is None
    for leaked in ("preview_url", "download_url", "drive_url", "drive_file_id"):
        assert leaked not in detail
    # learning page episodes are scrubbed the same way
    r = client.get(f"/api/student/courses/{video_course['id']}",
                   headers=video_course["sauth"])
    assert "drive.google" not in r.text
    # stream endpoint is honest about the missing credential
    r = client.get(f"/api/drive/stream/{ep}", headers=video_course["sauth"])
    assert r.status_code == 503
    assert r.json()["detail"]["code"] == "STREAMING_NOT_CONFIGURED"
    assert "drive.google" not in r.text


def test_drive_stream_proxies_range(client, video_course, monkeypatch):
    """With a (fake) service account configured, Drive bytes are proxied
    with the client's Range forwarded (capped) and 206 headers preserved."""
    monkeypatch.setattr(settings, "GOOGLE_SERVICE_ACCOUNT_JSON", json.dumps(
        {"client_email": "svc@test.iam.gserviceaccount.com",
         "private_key": "-----BEGIN PRIVATE KEY-----\nfake\n-----END PRIVATE KEY-----\n"}))
    seen = {}

    def fake_open(file_id, range_header):
        seen["file_id"] = file_id
        seen["range"] = range_header
        body = SAMPLE[2000:3000]
        return 206, {"content-type": "video/mp4",
                     "content-length": str(len(body)),
                     "content-range": f"bytes 2000-2999/{len(SAMPLE)}"}, io.BytesIO(body)

    monkeypatch.setattr("app.routers.student.open_drive_media", fake_open)
    ep = video_course["episodes"]["drive"]
    detail = client.get(f"/api/student/episodes/{ep}",
                        headers=video_course["sauth"]).json()["data"]
    assert detail["playback_mode"] == "stream"
    assert detail["stream"]["available"] is True
    r = client.get(f"/api/drive/stream/{ep}",
                   headers={**video_course["sauth"], "Range": "bytes=2000-"})
    assert r.status_code == 206 and r.content == SAMPLE[2000:3000]
    assert r.headers["content-range"] == f"bytes 2000-2999/{len(SAMPLE)}"
    assert seen["file_id"] == "1AbC2dEfGhIjKlMnOpQrStUvWxYz"
    assert seen["range"] == "bytes=2000-8390607"  # capped at 8 MiB


# ---------- Progress save / resume / auto-complete ----------

def test_progress_save_resume_and_continue_watching(client, video_course):
    ep = video_course["episodes"]["resume"]
    h = video_course["sauth"]
    r = client.post("/api/student/progress", headers=h, json={
        "episode_id": ep, "position_seconds": 300, "duration_seconds": 600})
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["progress_seconds"] == 300 and data["percent"] == 50.0
    assert data["is_completed"] is False and data["auto_completed"] is False

    # reopening the lesson restores the saved position
    detail = client.get(f"/api/student/episodes/{ep}", headers=h).json()["data"]
    assert detail["progress"]["progress_seconds"] == 300
    assert detail["resume_seconds"] == 300
    item = next(c for c in detail["curriculum"] if str(c["id"]) == ep)
    assert item["resume_seconds"] == 300 and item["percent"] == 50.0
    assert item["chapter_title"] == "Watch"

    # dashboard Continue Watching carries it with a progress percent
    dash = client.get("/api/student/dashboard", headers=h).json()["data"]
    cw = [c for c in dash["continue_watching"] if str(c["episode_id"]) == ep]
    assert len(cw) == 1
    assert cw[0]["resume_seconds"] == 300 and cw[0]["percent"] == 50.0
    assert cw[0]["course_title"] == "Video Playback Course"

    # a save with unknown duration must not wipe the known duration
    r = client.post("/api/student/progress", headers=h, json={
        "episode_id": ep, "position_seconds": 310, "duration_seconds": 0})
    assert r.json()["data"]["duration_seconds"] == 600

    # position past the end is clamped
    r = client.post("/api/student/progress", headers=h, json={
        "episode_id": ep, "position_seconds": 99999, "duration_seconds": 600})
    assert r.json()["data"]["progress_seconds"] == 600


def test_auto_complete_at_ninety_percent(client, video_course):
    ep = video_course["episodes"]["local"]
    h = video_course["sauth"]
    r = client.post("/api/student/progress", headers=h, json={
        "episode_id": ep, "position_seconds": 539, "duration_seconds": 600})
    assert r.json()["data"]["is_completed"] is False  # 89.8% — not yet
    r = client.post("/api/student/progress", headers=h, json={
        "episode_id": ep, "position_seconds": 540, "duration_seconds": 600})
    data = r.json()["data"]
    assert data["is_completed"] is True and data["auto_completed"] is True
    # completed lessons leave Continue Watching and do not resume mid-way
    dash = client.get("/api/student/dashboard", headers=h).json()["data"]
    assert all(str(c["episode_id"]) != ep for c in dash["continue_watching"])
    detail = client.get(f"/api/student/episodes/{ep}", headers=h).json()["data"]
    assert detail["progress"]["is_completed"] is True
    assert detail["resume_seconds"] == 0
    # rewinding a completed lesson never un-completes it
    r = client.post("/api/student/progress", headers=h, json={
        "episode_id": ep, "position_seconds": 10, "duration_seconds": 600})
    assert r.json()["data"]["is_completed"] is True


def test_progress_beacon_with_playback_token(client, video_course):
    ep = video_course["episodes"]["drive"]
    detail = client.get(f"/api/student/episodes/{ep}",
                        headers=video_course["sauth"]).json()["data"]
    token = detail["playback_token"]
    assert token
    # sendBeacon: no Authorization header, token in the JSON body
    r = client.post("/api/student/progress/beacon", json={
        "episode_id": ep, "position_seconds": 123,
        "duration_seconds": 600, "token": token})
    assert r.status_code == 200, r.text
    assert r.json()["data"]["progress_seconds"] == 123
    # bad / missing token is rejected
    r = client.post("/api/student/progress/beacon", json={
        "episode_id": ep, "position_seconds": 1, "duration_seconds": 600,
        "token": "not-a-token"})
    assert r.status_code == 401
    # outsider cannot save progress on a course they are not enrolled in
    r = client.post("/api/student/progress", headers=video_course["outsider"],
                    json={"episode_id": ep, "position_seconds": 5,
                          "duration_seconds": 600})
    assert r.status_code == 403


# ---------- drive.py units ----------

def test_local_source_resolution(media):
    assert is_local_source("local:sample.mp4")
    assert not is_local_source("1AbC2dEfGhIjKlMnOpQrStUvWxYz")
    assert resolve_local_path("local:sample.mp4") == (media / "sample.mp4").resolve()
    assert resolve_local_path("local:../secret.mp4") is None
    assert resolve_local_path("local:/etc/passwd") is None
    assert playback_mode("local:sample.mp4") == "stream"
    assert playback_mode("local:missing.mp4") is None  # file must exist
    assert playback_mode(None) is None


def test_cap_range_header():
    assert cap_range_header("bytes=0-") == "bytes=0-8388607"
    assert cap_range_header("bytes=100-200") == "bytes=100-200"
    assert cap_range_header("bytes=-500") == "bytes=-500"
    assert cap_range_header("bytes=-99999999") == "bytes=-8388608"
    assert cap_range_header(None) == "bytes=0-8388607"


def test_playback_token_round_trip():
    tok = make_playback_token("user-1", "episode-1")
    assert verify_playback_token(tok, "episode-1") == "user-1"
    assert verify_playback_token(tok, "episode-2") is None
    assert verify_playback_token("garbage", "episode-1") is None


def test_service_account_info_parsing(monkeypatch, tmp_path):
    monkeypatch.setattr(settings, "GOOGLE_SERVICE_ACCOUNT_JSON", "")
    monkeypatch.setattr(settings, "GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON", "")
    monkeypatch.setattr(settings, "GOOGLE_SERVICE_ACCOUNT_JSON_PATH", "")
    monkeypatch.setattr(settings, "GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON_PATH", "")
    assert service_account_info() is None
    payload = {"client_email": "svc@test.iam.gserviceaccount.com",
               "private_key": "-----BEGIN PRIVATE KEY-----\nx\n-----END PRIVATE KEY-----\n"}
    monkeypatch.setattr(settings, "GOOGLE_SERVICE_ACCOUNT_JSON", json.dumps(payload))
    assert service_account_info()["client_email"] == payload["client_email"]
    # path variant
    monkeypatch.setattr(settings, "GOOGLE_SERVICE_ACCOUNT_JSON", "")
    key_file = tmp_path / "sa.json"
    key_file.write_text(json.dumps(payload))
    monkeypatch.setattr(settings, "GOOGLE_SERVICE_ACCOUNT_JSON_PATH", str(key_file))
    assert service_account_info()["client_email"] == payload["client_email"]
    # incomplete JSON is treated as not configured
    monkeypatch.setattr(settings, "GOOGLE_SERVICE_ACCOUNT_JSON_PATH", "")
    monkeypatch.setattr(settings, "GOOGLE_SERVICE_ACCOUNT_JSON", '{"client_email": "x@y"}')
    assert service_account_info() is None


@pytest.mark.skipif(not shutil.which("openssl"), reason="openssl not available")
def test_service_account_jwt_rs256(tmp_path):
    """The stdlib RS256 signature must verify against the public key."""
    from app.drive import _rs256_sign, make_service_account_jwt
    key = tmp_path / "key.pem"
    subprocess.run(["openssl", "genrsa", "-out", str(key), "2048"],
                   check=True, capture_output=True)
    key8 = tmp_path / "key8.pem"  # PKCS#8, the format Google issues
    subprocess.run(["openssl", "pkcs8", "-topk8", "-nocrypt",
                    "-in", str(key), "-out", str(key8)],
                   check=True, capture_output=True)
    pub = tmp_path / "pub.pem"
    subprocess.run(["openssl", "rsa", "-in", str(key), "-pubout", "-out", str(pub)],
                   check=True, capture_output=True)
    info = {"client_email": "svc@test.iam.gserviceaccount.com",
            "private_key": key8.read_text(), "private_key_id": "kid-1"}
    header_b64, claims_b64, sig_b64 = make_service_account_jwt(info, now=1700000000).split(".")
    import base64
    pad = lambda s: s + "=" * (-len(s) % 4)
    assert json.loads(base64.urlsafe_b64decode(pad(header_b64)))["alg"] == "RS256"
    claims = json.loads(base64.urlsafe_b64decode(pad(claims_b64)))
    assert claims["iss"] == info["client_email"]
    assert claims["scope"].endswith("drive.readonly")
    msg = tmp_path / "msg.txt"
    msg.write_bytes(f"{header_b64}.{claims_b64}".encode())
    sig = tmp_path / "sig.bin"
    sig.write_bytes(base64.urlsafe_b64decode(pad(sig_b64)))
    out = subprocess.run(["openssl", "dgst", "-sha256", "-verify", str(pub),
                          "-signature", str(sig), str(msg)],
                         capture_output=True, text=True)
    assert "Verified OK" in out.stdout, out.stdout + out.stderr
    # PKCS#1 PEM also signs correctly
    assert _rs256_sign(b"a.b", key.read_text())
