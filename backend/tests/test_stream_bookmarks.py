"""Signed stream tokens + named video bookmarks (migration 008) and the
student episode payload contract: stream / next_episode / bookmarks,
with no Drive link anywhere."""
import json
import os
import time
from pathlib import Path

import psycopg
import pytest

from app.config import settings
from app.db import clear_schema_cache
from app.drive import make_stream_token, verify_stream_token

SAMPLE = bytes((i * 11) % 256 for i in range(50_000))
DRIVE_ID = "1AbC2dEfGhIjKlMnOpQrStUvWxYz"


@pytest.fixture(scope="module")
def media(tmp_path_factory):
    d = tmp_path_factory.mktemp("bookmark-media")
    (d / "lesson.mp4").write_bytes(SAMPLE)
    old = settings.MEDIA_DIR
    settings.MEDIA_DIR = str(d)
    yield d
    settings.MEDIA_DIR = old


@pytest.fixture(scope="module")
def course2(client, auth, media):
    """Two chapters (next-episode must cross the boundary), a Drive
    episode carrying a drive_url + Drive link inside resources, two
    enrolled students and one outsider."""
    r = client.post("/api/admin/courses", json={
        "title": "Bookmarks Course", "description": "bookmark tests",
        "instructor_name": "Orynez Faculty", "status": "Published"}, headers=auth)
    assert r.status_code == 200, r.text
    cid = r.json()["data"]["id"]
    chapters = []
    for num, title in ((1, "Getting Started"), (2, "Deep Dive")):
        r = client.post(f"/api/admin/courses/{cid}/chapters",
                        json={"title": title, "chapter_number": num}, headers=auth)
        chapters.append(r.json()["data"]["id"])

    def add_episode(chapter, number, title, drive_file_id, drive_url=None,
                    resources=None):
        with psycopg.connect(os.environ["DATABASE_URL"], autocommit=True) as conn:
            row = conn.execute(
                "INSERT INTO course_episodes (chapter_id, course_id, title, "
                "episode_number, drive_file_id, drive_url, resources, "
                "duration_seconds, is_published) "
                "VALUES (%s,%s,%s,%s,%s,%s,%s::jsonb,600,TRUE) RETURNING id",
                (chapter, cid, title, number, drive_file_id, drive_url,
                 json.dumps(resources or []))).fetchone()
        return str(row[0])

    eps = {
        "first": add_episode(chapters[0], 1, "Intro", "local:lesson.mp4"),
        "second": add_episode(chapters[0], 2, "Basics", "local:lesson.mp4"),
        "third": add_episode(
            chapters[1], 1, "Advanced", DRIVE_ID,
            drive_url=f"https://drive.google.com/file/d/{DRIVE_ID}/view?usp=sharing",
            resources=[{"title": "Slides",
                        "url": f"https://drive.google.com/file/d/{DRIVE_ID}/view"},
                       {"title": "Notes", "url": "https://example.com/notes"}]),
    }

    def make_student(email):
        r = client.post("/api/admin/students", json={
            "full_name": "Bookmark Student", "email": email,
            "password": "StudentPass123"}, headers=auth)
        assert r.status_code == 200, r.text
        sid = r.json()["data"]["id"]
        r = client.post("/api/auth/login",
                        json={"email": email, "password": "StudentPass123"})
        return sid, {"Authorization": f"Bearer {r.json()['data']['access_token']}"}

    a_id, a_auth = make_student("bookmark-a@test.com")
    b_id, b_auth = make_student("bookmark-b@test.com")
    _, outsider = make_student("bookmark-outsider@test.com")
    for sid in (a_id, b_id):
        r = client.post("/api/admin/enrollments",
                        json={"student_id": sid, "course_id": cid}, headers=auth)
        assert r.status_code == 200, r.text
    return {"id": cid, "episodes": eps, "a_id": a_id, "a": a_auth,
            "b_id": b_id, "b": b_auth, "outsider": outsider}


# ---------- Signed stream tokens (unit) ----------

def test_stream_token_valid_expired_tampered_wrong_episode():
    tok, expires_at = make_stream_token("user-1", "episode-1")
    assert verify_stream_token(tok, "episode-1") == "user-1"
    assert expires_at.endswith("Z")
    # wrong episode
    assert verify_stream_token(tok, "episode-2") is None
    # expired
    old, _ = make_stream_token("user-1", "episode-1", ttl_seconds=-60)
    assert verify_stream_token(old, "episode-1") is None
    soon, _ = make_stream_token("user-1", "episode-1", ttl_seconds=60,
                                now=int(time.time()) - 120)
    assert verify_stream_token(soon, "episode-1") is None
    # tampered signature
    parts = tok.split(".")
    parts[3] = ("A" if parts[3][0] != "A" else "B") + parts[3][1:]
    assert verify_stream_token(".".join(parts), "episode-1") is None
    # tampered user segment (swap in another user id)
    import base64
    parts = tok.split(".")
    parts[2] = base64.urlsafe_b64encode(b"user-2").rstrip(b"=").decode()
    assert verify_stream_token(".".join(parts), "episode-1") is None
    # garbage
    assert verify_stream_token("not-a-token", "episode-1") is None
    assert verify_stream_token("", "episode-1") is None


def test_stream_via_token_without_bearer_and_bad_tokens_403(client, course2):
    ep = course2["episodes"]["first"]
    detail = client.get(f"/api/student/episodes/{ep}",
                        headers=course2["a"]).json()["data"]
    url = detail["stream"]["url"]
    r = client.get(url, headers={"Range": "bytes=0-99"})  # no Bearer
    assert r.status_code == 206 and r.content == SAMPLE[:100]
    assert r.headers["content-disposition"] == "inline"
    assert r.headers["cache-control"] == "private, no-store"
    assert "drive.google" not in str(r.headers)

    token = url.split("token=", 1)[1]
    # expired
    expired, _ = make_stream_token(course2["a_id"], ep, ttl_seconds=-1)
    assert client.get(f"/api/drive/stream/{ep}?token={expired}").status_code == 403
    # tampered
    bad = token[:-2] + ("AA" if not token.endswith("AA") else "BB")
    assert client.get(f"/api/drive/stream/{ep}?token={bad}").status_code == 403
    # wrong episode
    other_ep = course2["episodes"]["second"]
    assert client.get(
        f"/api/drive/stream/{other_ep}?token={token}").status_code == 403
    # wrong user: a valid token for the non-enrolled outsider still 403s
    # on enrollment, and student B's token never authenticates as A.
    outsider_tok, _ = make_stream_token("00000000-0000-0000-0000-000000000001", ep)
    assert client.get(
        f"/api/drive/stream/{ep}?token={outsider_tok}").status_code == 403
    # no credentials at all
    assert client.get(f"/api/drive/stream/{ep}").status_code == 401


# ---------- Episode payload contract ----------

def test_episode_payload_contract_no_drive_links(client, course2, monkeypatch):
    monkeypatch.setattr(settings, "GOOGLE_SERVICE_ACCOUNT_JSON", "")
    monkeypatch.setattr(settings, "GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON", "")
    monkeypatch.setattr(settings, "GOOGLE_SERVICE_ACCOUNT_JSON_PATH", "")
    monkeypatch.setattr(settings, "GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON_PATH", "")
    eps = course2["episodes"]

    # Drive episode, streaming not configured: unavailable, no Drive data,
    # resources Drive link scrubbed, other resource kept.
    r = client.get(f"/api/student/episodes/{eps['third']}", headers=course2["a"])
    assert r.status_code == 200, r.text
    assert "drive.google" not in r.text
    assert DRIVE_ID not in r.text
    d = r.json()["data"]
    assert d["stream"] == {"available": False, "url": None, "expires_at": None}
    assert d["next_episode"] is None  # last episode in the course
    assert d["bookmarks"] == []
    for leaked in ("preview_url", "download_url", "drive_url", "drive_file_id"):
        assert leaked not in d
    assert d["resources"][0]["url"] is None
    assert d["resources"][1]["url"] == "https://example.com/notes"
    # existing fields retained
    assert d["progress"]["resume_seconds"] == 0
    assert d["viewer"]["admin_preview"] is False
    assert len(d["curriculum"]) == 3

    # Local episode: stream available with signed relative URL.
    r = client.get(f"/api/student/episodes/{eps['first']}", headers=course2["a"])
    assert "drive.google" not in r.text
    d = r.json()["data"]
    assert d["stream"]["available"] is True
    assert d["stream"]["url"].startswith(
        f"/api/drive/stream/{eps['first']}?token=v1.")
    assert d["stream"]["expires_at"]
    assert d["next_episode"] == {"id": eps["second"], "title": "Basics",
                                 "chapter_title": "Getting Started",
                                 "episode_number": 2}

    # next_episode crosses the chapter boundary.
    d = client.get(f"/api/student/episodes/{eps['second']}",
                   headers=course2["a"]).json()["data"]
    assert d["next_episode"] == {"id": eps["third"], "title": "Advanced",
                                 "chapter_title": "Deep Dive",
                                 "episode_number": 1}


# ---------- Bookmarks CRUD + isolation ----------

def test_bookmark_crud_and_cross_user_isolation(client, course2):
    ep = course2["episodes"]["first"]
    a, b = course2["a"], course2["b"]

    r = client.post("/api/student/bookmarks", headers=a, json={
        "episode_id": ep, "position_seconds": 754.5, "label": "Important formula"})
    assert r.status_code == 201, r.text
    bm = r.json()["data"]
    assert bm["episode_id"] == ep
    assert bm["position_seconds"] == 754.5
    assert bm["label"] == "Important formula"
    assert bm["created_at"]

    r = client.post("/api/student/bookmarks", headers=a, json={
        "episode_id": ep, "position_seconds": 60, "label": "Intro recap"})
    assert r.status_code == 201, r.text
    bm2 = r.json()["data"]

    # per-episode list, sorted by position; also in the episode payload
    rows = client.get(f"/api/student/bookmarks?episode_id={ep}",
                      headers=a).json()["data"]
    assert [x["label"] for x in rows] == ["Intro recap", "Important formula"]
    detail = client.get(f"/api/student/episodes/{ep}", headers=a).json()["data"]
    assert [x["id"] for x in detail["bookmarks"]] == [bm2["id"], bm["id"]]

    # all-bookmarks list carries episode/course titles
    rows = client.get("/api/student/bookmarks", headers=a).json()["data"]
    mine = [x for x in rows if x["id"] == bm["id"]]
    assert len(mine) == 1
    assert mine[0]["episode_title"] == "Intro"
    assert mine[0]["course_id"] == course2["id"]
    assert mine[0]["course_title"] == "Bookmarks Course"

    # validation
    assert client.post("/api/student/bookmarks", headers=a, json={
        "episode_id": ep, "position_seconds": -1, "label": "x"}).status_code == 422
    assert client.post("/api/student/bookmarks", headers=a, json={
        "episode_id": ep, "position_seconds": 1,
        "label": "x" * 121}).status_code == 422

    # rename own bookmark
    r = client.patch(f"/api/student/bookmarks/{bm['id']}", headers=a,
                     json={"label": "Key formula"})
    assert r.status_code == 200 and r.json()["data"]["label"] == "Key formula"

    # cross-user isolation: B sees none of A's, cannot rename/delete A's
    assert client.get(f"/api/student/bookmarks?episode_id={ep}",
                      headers=b).json()["data"] == []
    assert client.patch(f"/api/student/bookmarks/{bm['id']}", headers=b,
                        json={"label": "hijack"}).status_code == 404
    assert client.delete(f"/api/student/bookmarks/{bm['id']}",
                         headers=b).status_code == 404

    # outsider (not enrolled) cannot create or list for the episode
    assert client.post("/api/student/bookmarks", headers=course2["outsider"],
                       json={"episode_id": ep, "position_seconds": 1,
                             "label": "x"}).status_code == 403
    assert client.get(f"/api/student/bookmarks?episode_id={ep}",
                      headers=course2["outsider"]).status_code == 403

    # delete own -> 204, then gone; second delete 404
    assert client.delete(f"/api/student/bookmarks/{bm2['id']}",
                         headers=a).status_code == 204
    rows = client.get(f"/api/student/bookmarks?episode_id={ep}",
                      headers=a).json()["data"]
    assert [x["id"] for x in rows] == [bm["id"]]
    assert client.delete(f"/api/student/bookmarks/{bm2['id']}",
                         headers=a).status_code == 404


def test_bookmarks_missing_table_fallback(client, course2):
    """Pre-008 database: reads empty, writes 503 with instructions,
    episode payload bookmarks=[] — never a 500. Migration 008 then
    recreates the table and copies legacy episode_bookmarks over."""
    ep = course2["episodes"]["first"]
    a = course2["a"]
    with psycopg.connect(os.environ["DATABASE_URL"], autocommit=True) as conn:
        conn.execute(
            "INSERT INTO episode_bookmarks (student_id, episode_id, course_id, "
            "timestamp_seconds, note) VALUES (%s,%s,%s,42,'legacy mark') "
            "ON CONFLICT (student_id, episode_id, timestamp_seconds) DO NOTHING",
            (course2["a_id"], ep, course2["id"]))
        conn.execute("DROP TABLE video_bookmarks")
    clear_schema_cache()
    try:
        detail = client.get(f"/api/student/episodes/{ep}", headers=a)
        assert detail.status_code == 200, detail.text
        assert detail.json()["data"]["bookmarks"] == []
        assert client.get("/api/student/bookmarks",
                          headers=a).json()["data"] == []
        assert client.get(f"/api/student/bookmarks?episode_id={ep}",
                          headers=a).json()["data"] == []
        r = client.post("/api/student/bookmarks", headers=a, json={
            "episode_id": ep, "position_seconds": 5, "label": "x"})
        assert r.status_code == 503, r.text
        assert "sync-schema" in r.json()["detail"]["message"]
        assert client.patch(
            "/api/student/bookmarks/00000000-0000-0000-0000-000000000001",
            headers=a, json={"label": "x"}).status_code == 503
        assert client.delete(
            "/api/student/bookmarks/00000000-0000-0000-0000-000000000001",
            headers=a).status_code == 503
    finally:
        sql = (Path(__file__).resolve().parents[2]
               / "migrations" / "008_video_bookmarks.sql").read_text()
        with psycopg.connect(os.environ["DATABASE_URL"], autocommit=True) as conn:
            conn.execute(sql)
            conn.execute(sql)  # idempotent re-run
        clear_schema_cache()
    # legacy bookmark copied over by the migration
    rows = client.get(f"/api/student/bookmarks?episode_id={ep}",
                      headers=a).json()["data"]
    legacy = [x for x in rows if x["label"] == "legacy mark"]
    assert len(legacy) == 1 and legacy[0]["position_seconds"] == 42
