"""Google Drive helpers.

v1 uses the public Drive preview embed (see docs/google-drive-setup.md).
Private-video authenticated streaming is designed in `stream_private_video`
below: the endpoint skeleton exists, parses HTTP Range headers and documents
the missing pieces (service-account Drive API download). It is NOT claimed
as working DRM — see the setup guide.
"""
import re
from urllib.parse import urlparse, parse_qs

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
    if not range_header or not range_header.startswith("bytes="):
        return None
    spec = range_header[len("bytes="):].strip()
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

def stream_private_video_design():
    """Documentation of the private-video streaming design (not live in v1).

    Flow: frontend requests /api/drive/stream/{episode_id} with a JWT ->
    backend checks enrollment -> backend uses the service-account credential
    (GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON, server-side only) to call the Drive
    API files.get with alt=media, forwarding the client's Range header ->
    backend streams bytes back with 206 Partial Content / Content-Range.
    Requires: google-api-python-client + a service account with the file
    shared to it. See docs/google-drive-setup.md section 7.
    """
    return {
        "status": "not_implemented",
        "reason": "Requires live Google Cloud service-account credentials and the Drive API client; see docs/google-drive-setup.md",
        "design": "JWT -> enrollment check -> service-account Drive files.get(alt=media) with Range -> 206 stream",
    }
