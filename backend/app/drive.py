"""Google Drive video playback helpers.

Two playback modes (see docs/video-playback.md):

1. **Stream** (preferred): an HTML5 ``<video>`` player plays
   ``GET /api/drive/stream/{episode_id}``. The backend checks enrollment,
   then proxies byte ranges from Google Drive using a service-account
   credential (server-side only), so the Drive file can stay Restricted.
   Episodes whose ``drive_file_id`` starts with ``local:`` are streamed
   from ``MEDIA_DIR`` instead — that is the dev/testing source and needs
   no Google credentials.

2. **Preview** (fallback, no streaming credentials): the watch page embeds
   ``https://drive.google.com/file/d/<id>/preview``. That only plays when
   the file is shared "Anyone with the link" (or with the viewer's Google
   account), and resume-position tracking is not possible inside Google's
   player.

The service-account OAuth flow (RS256 JWT -> access token -> Drive
``files.get?alt=media``) is implemented with the standard library only:
PyJWT is present but has no RS256 backend installed, so the RSA
PKCS#1 v1.5 signature is computed directly from the PEM key.
"""
import base64
import hashlib
import json
import mimetypes
import os
import re
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

import jwt as _jwt

from .config import settings

# Cap each proxied response so one request never buffers a whole lesson;
# browsers simply ask for the next range. 8 MiB keeps round-trips low.
MAX_CHUNK_BYTES = 8 * 1024 * 1024
DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.readonly"
TOKEN_URL = "https://oauth2.googleapis.com/token"

_PATTERNS = [
    re.compile(r"/file/d/([A-Za-z0-9_-]+)"),
    re.compile(r"[?&]id=([A-Za-z0-9_-]+)"),
    re.compile(r"/folders/([A-Za-z0-9_-]+)"),
    re.compile(r"^([A-Za-z0-9_-]{10,})$"),
]


def extract_drive_file_id(url_or_id: str):
    """Extract a Drive file ID from standard share links, open?id= links, or a bare ID."""
    if not url_or_id:
        return None
    s = url_or_id.strip()
    for pat in _PATTERNS:
        m = pat.search(s)
        if m:
            return m.group(1)
    return None


def preview_url(file_id: str) -> str:
    return f"https://drive.google.com/file/d/{file_id}/preview"


def download_url(file_id: str) -> str:
    return f"https://drive.google.com/uc?export=download&id={file_id}"


def parse_range_header(range_header: str, total: int):
    """Parse an HTTP Range header like 'bytes=0-1023' -> (start, end) inclusive.
    Returns None for an invalid/unsatisfiable range."""
    if not range_header or not range_header.startswith("bytes=") or total <= 0:
        return None
    spec = range_header[len("bytes="):].strip().split(",", 1)[0].strip()
    if "-" not in spec:
        return None
    start_s, end_s = spec.split("-", 1)
    try:
        if start_s == "":
            # suffix range: last N bytes
            n = int(end_s)
            if n <= 0:
                return None
            start = max(0, total - n)
            return (start, total - 1)
        start = int(start_s)
        end = int(end_s) if end_s else total - 1
    except ValueError:
        return None
    if start < 0 or start >= total or end < start:
        return None
    return (start, min(end, total - 1))


def cap_range_header(range_header: str, cap: int = MAX_CHUNK_BYTES):
    """Bound a client Range header to at most ``cap`` bytes before forwarding
    it to Drive (whose total size we do not know up front). Returns the
    header to send upstream, or None to send no Range at all."""
    if not range_header or not range_header.startswith("bytes="):
        return f"bytes=0-{cap - 1}"
    spec = range_header[len("bytes="):].strip().split(",", 1)[0].strip()
    if "-" not in spec:
        return f"bytes=0-{cap - 1}"
    start_s, end_s = spec.split("-", 1)
    try:
        if start_s == "":
            n = int(end_s)
            return f"bytes=-{min(n, cap)}" if n > 0 else f"bytes=0-{cap - 1}"
        start = int(start_s)
        end = int(end_s) if end_s else start + cap - 1
    except ValueError:
        return f"bytes=0-{cap - 1}"
    if start < 0 or end < start:
        return range_header  # let Drive answer 416 for a truly bad range
    return f"bytes={start}-{min(end, start + cap - 1)}"


# --------------------------------------------------------------------------
# Local media source (dev / testing): drive_file_id = "local:<filename>"
# --------------------------------------------------------------------------

def is_local_source(drive_file_id) -> bool:
    return bool(drive_file_id) and str(drive_file_id).startswith("local:")


def media_dir() -> Path:
    return Path(getattr(settings, "MEDIA_DIR", "") or (Path(__file__).resolve().parent.parent / "media"))


def resolve_local_path(drive_file_id):
    """Map ``local:<filename>`` to a file inside MEDIA_DIR, or None.
    Path traversal outside MEDIA_DIR is refused."""
    if not is_local_source(drive_file_id):
        return None
    name = str(drive_file_id)[len("local:"):].strip()
    if not name:
        return None
    base = media_dir().resolve()
    candidate = (base / name).resolve()
    if candidate != base and base not in candidate.parents:
        return None
    return candidate


def content_type_for(name: str) -> str:
    guessed, _ = mimetypes.guess_type(name or "")
    return guessed or "video/mp4"


def iter_file_range(path: Path, start: int, end: int, chunk: int = 64 * 1024):
    with open(path, "rb") as fh:
        fh.seek(start)
        remaining = end - start + 1
        while remaining > 0:
            data = fh.read(min(chunk, remaining))
            if not data:
                break
            remaining -= len(data)
            yield data


# --------------------------------------------------------------------------
# Service-account credentials + OAuth (stdlib only)
# --------------------------------------------------------------------------

class DriveStreamError(Exception):
    def __init__(self, status: int, code: str, message: str):
        super().__init__(message)
        self.status = status
        self.code = code
        self.message = message


_sa_cache = {"key": None, "info": None}


def service_account_info():
    """Parsed service-account JSON from env, or None when not configured.

    Accepts the JSON content in GOOGLE_SERVICE_ACCOUNT_JSON /
    GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON, or a path to the key file in
    GOOGLE_SERVICE_ACCOUNT_JSON_PATH /
    GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON_PATH (a JSON env value that is
    actually an existing file path is also read as a file)."""
    raw = (getattr(settings, "GOOGLE_SERVICE_ACCOUNT_JSON", "")
           or getattr(settings, "GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON", "") or "").strip()
    path = (getattr(settings, "GOOGLE_SERVICE_ACCOUNT_JSON_PATH", "")
            or getattr(settings, "GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON_PATH", "") or "").strip()
    cache_key = (raw, path)
    if _sa_cache["key"] == cache_key:
        return _sa_cache["info"]
    info = None
    try:
        if raw.startswith("{"):
            info = json.loads(raw)
        elif raw and os.path.isfile(raw):
            info = json.loads(Path(raw).read_text())
        elif path and os.path.isfile(path):
            info = json.loads(Path(path).read_text())
    except Exception:
        info = None
    if info is not None and not (info.get("client_email") and info.get("private_key")):
        info = None
    _sa_cache.update(key=cache_key, info=info)
    return info


def streaming_configured(drive_file_id) -> bool:
    if is_local_source(drive_file_id):
        return True
    return service_account_info() is not None


def playback_mode(drive_file_id):
    """'stream' when the backend can proxy bytes, 'preview' for the Drive
    embed fallback, None when the episode has no video linked."""
    if not drive_file_id:
        return None
    return "stream" if streaming_configured(drive_file_id) else "preview"


# --- RSA PKCS#1 v1.5 (SHA-256) signing from a PEM private key -------------

def _der_read(data: bytes, pos: int):
    """Read one DER TLV at pos -> (tag, content_start, content_end, next_pos)."""
    tag = data[pos]
    pos += 1
    first_len = data[pos]
    pos += 1
    if first_len & 0x80:
        n = first_len & 0x7F
        length = int.from_bytes(data[pos:pos + n], "big")
        pos += n
    else:
        length = first_len
    return tag, pos, pos + length, pos + length


def _der_ints(data: bytes, start: int, end: int):
    ints = []
    pos = start
    while pos < end:
        tag, cs, ce, pos = _der_read(data, pos)
        if tag == 0x02:  # INTEGER
            ints.append(int.from_bytes(data[cs:ce], "big"))
    return ints


def _rsa_key_from_pem(pem: str):
    """(n, e, d) from a PKCS#8 ('BEGIN PRIVATE KEY', what Google issues)
    or PKCS#1 ('BEGIN RSA PRIVATE KEY') PEM."""
    b64 = "".join(line.strip() for line in pem.splitlines()
                  if line.strip() and not line.startswith("-----"))
    der = base64.b64decode(b64)
    tag, cs, ce, _ = _der_read(der, 0)
    if tag != 0x30:
        raise ValueError("not a DER sequence")
    # Walk the outer sequence's children.
    children = []
    pos = cs
    while pos < ce:
        t, s, e, pos = _der_read(der, pos)
        children.append((t, s, e))
    if len(children) >= 3 and children[2][0] == 0x04:
        # PKCS#8: version, algorithm identifier, OCTET STRING wrapping PKCS#1
        inner = der[children[2][1]:children[2][2]]
        t, s, e, _ = _der_read(inner, 0)
        ints = _der_ints(inner, s, e)
    else:
        ints = _der_ints(der, cs, ce)
    # PKCS#1 order: version, n, e, d, p, q, ...
    if len(ints) < 4:
        raise ValueError("RSA key too short")
    return ints[1], ints[2], ints[3]


_SHA256_DIGEST_INFO_PREFIX = bytes.fromhex("3031300d060960864801650304020105000420")


def _rs256_sign(signing_input: bytes, pem: str) -> bytes:
    n, _e, d = _rsa_key_from_pem(pem)
    digest_info = _SHA256_DIGEST_INFO_PREFIX + hashlib.sha256(signing_input).digest()
    k = (n.bit_length() + 7) // 8
    padding = b"\xff" * (k - len(digest_info) - 3)
    encoded = b"\x00\x01" + padding + b"\x00" + digest_info
    return pow(int.from_bytes(encoded, "big"), d, n).to_bytes(k, "big")


def _b64url(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode()


def make_service_account_jwt(info: dict, now: int = None) -> str:
    now = int(time.time()) if now is None else now
    header = {"alg": "RS256", "typ": "JWT"}
    if info.get("private_key_id"):
        header["kid"] = info["private_key_id"]
    claims = {
        "iss": info["client_email"],
        "scope": DRIVE_SCOPE,
        "aud": TOKEN_URL,
        "iat": now,
        "exp": now + 3600,
    }
    signing_input = (
        _b64url(json.dumps(header, separators=(",", ":")).encode())
        + "." + _b64url(json.dumps(claims, separators=(",", ":")).encode())
    ).encode()
    return signing_input.decode() + "." + _b64url(_rs256_sign(signing_input, info["private_key"]))


_token_cache = {"token": None, "expires_at": 0.0, "email": None}


def get_drive_access_token() -> str:
    info = service_account_info()
    if not info:
        raise DriveStreamError(
            503, "STREAMING_NOT_CONFIGURED",
            "Drive streaming is not configured on the server. Set "
            "GOOGLE_SERVICE_ACCOUNT_JSON (see docs/video-playback.md), or "
            "share the video 'Anyone with the link' for the preview player.")
    if (_token_cache["token"] and _token_cache["email"] == info["client_email"]
            and _token_cache["expires_at"] > time.time() + 60):
        return _token_cache["token"]
    body = urllib.parse.urlencode({
        "grant_type": "urn:ietf:params:oauth:grant-type:jwt-bearer",
        "assertion": make_service_account_jwt(info),
    }).encode()
    req = urllib.request.Request(TOKEN_URL, data=body, method="POST",
                                 headers={"Content-Type": "application/x-www-form-urlencoded"})
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            payload = json.loads(resp.read().decode())
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode(errors="replace")[:300]
        raise DriveStreamError(502, "DRIVE_AUTH_FAILED",
                               f"Google rejected the service-account credential ({exc.code}): {detail}")
    except Exception as exc:  # network etc.
        raise DriveStreamError(502, "DRIVE_AUTH_FAILED", f"Could not reach Google OAuth: {exc}")
    token = payload.get("access_token")
    if not token:
        raise DriveStreamError(502, "DRIVE_AUTH_FAILED", "Google OAuth returned no access token")
    _token_cache.update(token=token, email=info["client_email"],
                        expires_at=time.time() + int(payload.get("expires_in", 3600)))
    return token


def open_drive_media(file_id: str, range_header: str = None):
    """Open a Drive ``files.get?alt=media`` download, forwarding Range.

    Returns ``(status, headers, fileobj)``; the caller streams and closes
    the file object. Raises DriveStreamError with an honest message."""
    token = get_drive_access_token()
    url = ("https://www.googleapis.com/drive/v3/files/"
           + urllib.parse.quote(str(file_id), safe="")
           + "?alt=media&supportsAllDrives=true")
    headers = {"Authorization": f"Bearer {token}"}
    if range_header:
        headers["Range"] = range_header
    req = urllib.request.Request(url, headers=headers, method="GET")
    try:
        resp = urllib.request.urlopen(req, timeout=30)
    except urllib.error.HTTPError as exc:
        exc.read()
        if exc.code in (403, 404):
            email = (service_account_info() or {}).get("client_email", "the service account")
            raise DriveStreamError(
                exc.code, "DRIVE_ACCESS_DENIED",
                f"Google Drive refused access to this video ({exc.code}). "
                f"Share the file or its folder with {email} as Viewer, "
                "then try again (docs/video-playback.md).")
        if exc.code == 416:
            raise DriveStreamError(416, "RANGE_NOT_SATISFIABLE", "Requested range is not satisfiable")
        raise DriveStreamError(502, "DRIVE_STREAM_FAILED", f"Google Drive returned {exc.code}")
    except Exception as exc:
        raise DriveStreamError(502, "DRIVE_STREAM_FAILED", f"Could not reach Google Drive: {exc}")
    resp_headers = {k.lower(): v for k, v in resp.headers.items()}
    return resp.status, resp_headers, resp


def iter_response_body(resp, chunk: int = 64 * 1024):
    try:
        while True:
            data = resp.read(chunk)
            if not data:
                break
            yield data
    finally:
        try:
            resp.close()
        except Exception:
            pass


# --------------------------------------------------------------------------
# Short-lived playback tokens
#
# A <video> element and navigator.sendBeacon cannot send an Authorization
# header, so the episode-detail response carries a signed, episode-scoped
# token the player puts in the stream URL / beacon body. Enrollment is
# still re-checked on every request; the token only identifies the user.
# --------------------------------------------------------------------------

PLAYBACK_TOKEN_TTL_HOURS = 6


def make_playback_token(user_id, episode_id) -> str:
    now = datetime.now(timezone.utc)
    return _jwt.encode(
        {"sub": str(user_id), "ep": str(episode_id), "purpose": "playback",
         "iat": now, "exp": now + timedelta(hours=PLAYBACK_TOKEN_TTL_HOURS)},
        settings.JWT_SECRET, algorithm="HS256")


def verify_playback_token(token: str, episode_id):
    """User id when the token is a valid playback token for this episode."""
    if not token:
        return None
    try:
        payload = _jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])
    except Exception:
        return None
    if payload.get("purpose") != "playback" or str(payload.get("ep")) != str(episode_id):
        return None
    return payload.get("sub")
