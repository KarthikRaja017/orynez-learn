"""Avatar upload: validation, storage, payload, removal (docs/avatar-storage.md)."""
import base64

import pytest

# 1x1 transparent PNG
PNG = base64.b64decode(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=")
JPEG = b"\xff\xd8\xff\xe0" + b"\x00" * 64 + b"\xff\xd9"
WEBP = b"RIFF" + (32).to_bytes(4, "little") + b"WEBP" + b"\x00" * 24


@pytest.fixture(autouse=True)
def _local_storage(tmp_path, monkeypatch):
    """Force local-disk storage into a temp dir (never Supabase in tests)."""
    from app.config import settings
    monkeypatch.setattr(settings, "SUPABASE_URL", "")
    monkeypatch.setattr(settings, "SUPABASE_SERVICE_ROLE_KEY", "")
    monkeypatch.setenv("UPLOAD_DIR", str(tmp_path))
    yield tmp_path


def _upload(client, headers, data, name="photo.png", ctype="image/png"):
    return client.post("/api/auth/me/avatar", headers=headers,
                       files={"file": (name, data, ctype)})


def test_avatar_upload_roundtrip_and_payload(client, auth, _local_storage):
    r = _upload(client, auth, PNG)
    assert r.status_code == 200, r.text
    url = r.json()["data"]["profile_image_url"]
    assert url.startswith("/api/auth/avatars/") and url.endswith(".png")

    # Stored on disk and served back with the right type.
    assert list((_local_storage / "avatars").glob("*.png"))
    served = client.get(url)
    assert served.status_code == 200
    assert served.headers["content-type"].startswith("image/png")
    assert served.content == PNG

    # Current-user payloads carry the avatar (no re-login needed).
    me = client.get("/api/auth/me", headers=auth)
    assert me.json()["data"]["profile_image_url"] == url
    login = client.post("/api/auth/login",
                        json={"email": "admin@orynezlearn.com", "password": "AdminPass1234"})
    assert login.json()["data"]["user"]["profile_image_url"] == url


def test_avatar_replace_removes_old_file(client, auth, _local_storage):
    first = _upload(client, auth, PNG).json()["data"]["profile_image_url"]
    second = _upload(client, auth, JPEG, "photo.jpg", "image/jpeg").json()["data"]["profile_image_url"]
    assert second.endswith(".jpg") and second != first
    assert client.get(first).status_code == 404
    assert client.get(second).status_code == 200


def test_avatar_remove(client, auth):
    url = _upload(client, auth, WEBP, "photo.webp", "image/webp").json()["data"]["profile_image_url"]
    assert url.endswith(".webp")
    r = client.delete("/api/auth/me/avatar", headers=auth)
    assert r.status_code == 200
    assert r.json()["data"]["profile_image_url"] is None
    assert client.get(url).status_code == 404
    assert client.get("/api/auth/me", headers=auth).json()["data"]["profile_image_url"] is None


def test_avatar_student_can_upload_own(client, sauth):
    r = _upload(client, sauth, PNG)
    assert r.status_code == 200, r.text
    assert r.json()["data"]["profile_image_url"].endswith(".png")
    client.delete("/api/auth/me/avatar", headers=sauth)


def test_avatar_rejects_non_image_even_if_named_png(client, auth):
    r = _upload(client, auth, b"this is not an image at all", "evil.png", "image/png")
    assert r.status_code == 400
    assert r.json()["detail"]["code"] == "AVATAR_INVALID_TYPE"


def test_avatar_rejects_svg_and_gif(client, auth):
    svg = b'<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'
    assert _upload(client, auth, svg, "x.svg", "image/svg+xml").status_code == 400
    assert _upload(client, auth, b"GIF89a" + b"\x00" * 32, "x.gif", "image/gif").status_code == 400


def test_avatar_rejects_empty_and_oversize(client, auth):
    r = _upload(client, auth, b"")
    assert r.status_code == 400
    assert r.json()["detail"]["code"] == "AVATAR_EMPTY"

    big = PNG + b"\x00" * (2 * 1024 * 1024)
    r = _upload(client, auth, big)
    assert r.status_code == 413
    assert r.json()["detail"]["code"] == "AVATAR_TOO_LARGE"


def test_avatar_requires_auth(client):
    assert _upload(client, {}, PNG).status_code == 401
    assert client.delete("/api/auth/me/avatar").status_code == 401


def test_avatar_serving_rejects_traversal(client):
    assert client.get("/api/auth/avatars/..%2F..%2Fconfig.py").status_code in (404, 422)
    assert client.get("/api/auth/avatars/not-a-real-name.png").status_code == 404
    assert client.get("/api/auth/avatars/" + "0" * 32 + ".png").status_code == 404
