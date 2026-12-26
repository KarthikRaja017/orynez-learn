import os
import re
import uuid
from pathlib import Path

import httpx
from fastapi import APIRouter, Depends, File, HTTPException, Request, UploadFile
from fastapi.responses import FileResponse
from pydantic import BaseModel, EmailStr
from slowapi import Limiter
from slowapi.util import get_remote_address
from ..config import settings
from ..db import conn_ctx, get_conn, has_column, public_user
from ..security import (verify_password, make_access_token, make_refresh_token,
                        hash_token, validate_password, hash_password)
from ..deps import get_current_user, client_ip
from datetime import datetime, timedelta, timezone

router = APIRouter(prefix="/api/auth", tags=["auth"])
limiter = Limiter(key_func=get_remote_address)

class LoginIn(BaseModel):
    email: EmailStr
    password: str

class RefreshIn(BaseModel):
    refresh_token: str

class ChangePwIn(BaseModel):
    current_password: str
    new_password: str

def _roles(conn, user_id):
    return [r["name"] for r in conn.execute(
        "SELECT r.name FROM roles r JOIN user_roles ur ON ur.role_id=r.id WHERE ur.user_id=%s", (user_id,))]

def _issue_tokens(conn, user, roles):
    access = make_access_token(str(user["id"]), roles)
    refresh = make_refresh_token()
    exp = datetime.now(timezone.utc) + timedelta(days=7)
    conn.execute("INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (%s,%s,%s)",
                 (user["id"], hash_token(refresh), exp))
    return {"access_token": access, "refresh_token": refresh, "token_type": "bearer",
            "expires_in": 1800, "user": {**public_user(user), "roles": roles}}

@router.post("/login")
@limiter.limit("10/minute")
def login(body: LoginIn, request: Request):
    with conn_ctx() as conn:
        user = conn.execute("SELECT * FROM users WHERE email=%s", (body.email.lower(),)).fetchone()
        if not user or not verify_password(body.password, user["password_hash"]):
            raise HTTPException(status_code=401, detail={"code": "INVALID_CREDENTIALS", "message": "Invalid email or password"})
        if not user["is_active"] or user["status"] != "active":
            raise HTTPException(status_code=403, detail={"code": "ACCOUNT_INACTIVE", "message": "Account is inactive"})
        conn.execute("UPDATE users SET last_login_at=now() WHERE id=%s", (user["id"],))
        roles = _roles(conn, user["id"])
        return {"success": True, "data": _issue_tokens(conn, user, roles)}

@router.post("/refresh")
def refresh(body: RefreshIn):
    with conn_ctx() as conn:
        row = conn.execute(
            "SELECT * FROM refresh_tokens WHERE token_hash=%s AND revoked=FALSE AND expires_at > now()",
            (hash_token(body.refresh_token),)).fetchone()
        if not row:
            raise HTTPException(status_code=401, detail={"code": "INVALID_REFRESH", "message": "Invalid or expired refresh token"})
        user = conn.execute("SELECT * FROM users WHERE id=%s AND is_active=TRUE AND status='active'", (row["user_id"],)).fetchone()
        if not user:
            raise HTTPException(status_code=401, detail={"code": "INVALID_REFRESH", "message": "User not found"})
        conn.execute("UPDATE refresh_tokens SET revoked=TRUE WHERE id=%s", (row["id"],))
        roles = _roles(conn, user["id"])
        return {"success": True, "data": _issue_tokens(conn, user, roles)}

@router.post("/logout")
def logout(body: RefreshIn, user=Depends(get_current_user)):
    with conn_ctx() as conn:
        conn.execute("UPDATE refresh_tokens SET revoked=TRUE WHERE token_hash=%s", (hash_token(body.refresh_token),))
    return {"success": True, "data": {"message": "Logged out"}}

@router.get("/me")
def me(user=Depends(get_current_user)):
    return {"success": True, "data": {**public_user(user), "roles": user["roles"]}}

@router.post("/change-password")
def change_password(body: ChangePwIn, user=Depends(get_current_user)):
    err = validate_password(body.new_password)
    if err:
        raise HTTPException(status_code=400, detail={"code": "WEAK_PASSWORD", "message": err})
    with conn_ctx() as conn:
        row = conn.execute("SELECT password_hash FROM users WHERE id=%s", (user["id"],)).fetchone()
        if not verify_password(body.current_password, row["password_hash"]):
            raise HTTPException(status_code=400, detail={"code": "WRONG_PASSWORD", "message": "Current password is incorrect"})
        conn.execute("UPDATE users SET password_hash=%s, updated_at=now() WHERE id=%s",
                     (hash_password(body.new_password), user["id"]))
    return {"success": True, "data": {"message": "Password changed"}}

# ---------------- Avatar (profile photo) ----------------
# Storage: Supabase Storage when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are
# configured (bucket = STORAGE_BUCKET, object path avatars/<file>, public URL
# stored in users.profile_image_url); otherwise the backend uploads dir
# (settings.UPLOAD_DIR/avatars, override with the UPLOAD_DIR env var) and
# the file is served by GET /api/auth/avatars/{filename} below, with the
# relative path stored in users.profile_image_url. See docs/avatar-storage.md.
AVATAR_MAX_BYTES = 2 * 1024 * 1024  # 2 MB - the client crops/resizes to 512px first
_AVATAR_TYPES = {  # sniffed magic bytes -> (extension, content type)
    "png": ("png", "image/png"),
    "jpeg": ("jpg", "image/jpeg"),
    "webp": ("webp", "image/webp"),
}
_AVATAR_NAME_RE = re.compile(r"^[0-9a-f]{32}\.(png|jpg|webp)$")


def _sniff_image(data: bytes):
    """Return the real image kind from magic bytes, or None. The declared
    content type / filename are never trusted."""
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if data.startswith(b"\xff\xd8\xff"):
        return "jpeg"
    if len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp"
    return None


def _avatar_dir() -> Path:
    return Path(os.environ.get("UPLOAD_DIR") or settings.UPLOAD_DIR) / "avatars"


def _supabase_configured() -> bool:
    return bool(settings.SUPABASE_URL and settings.SUPABASE_SERVICE_ROLE_KEY)


def _store_avatar(filename: str, data: bytes, content_type: str) -> str:
    """Persist avatar bytes and return the URL/path for profile_image_url."""
    if _supabase_configured():
        base = settings.SUPABASE_URL.rstrip("/")
        bucket = settings.STORAGE_BUCKET
        try:
            r = httpx.put(
                f"{base}/storage/v1/object/{bucket}/avatars/{filename}",
                content=data,
                headers={
                    "Authorization": f"Bearer {settings.SUPABASE_SERVICE_ROLE_KEY}",
                    "Content-Type": content_type,
                    "x-upsert": "true",
                },
                timeout=30,
            )
            r.raise_for_status()
        except httpx.HTTPError:
            raise HTTPException(status_code=502, detail={
                "code": "AVATAR_STORAGE_FAILED",
                "message": "Could not store the photo. Please try again."})
        return f"{base}/storage/v1/object/public/{bucket}/avatars/{filename}"
    folder = _avatar_dir()
    folder.mkdir(parents=True, exist_ok=True)
    (folder / filename).write_bytes(data)
    return f"/api/auth/avatars/{filename}"


def _delete_local_avatar(url) -> None:
    """Best-effort removal of a previously stored local avatar file."""
    if not url or not isinstance(url, str):
        return
    name = url.rsplit("/", 1)[-1]
    if url.startswith("/api/auth/avatars/") and _AVATAR_NAME_RE.match(name):
        try:
            (_avatar_dir() / name).unlink(missing_ok=True)
        except OSError:
            pass


def _require_avatar_column():
    """profile_image_url exists since migration 001; if a very old database
    lacks it, fail with a clear 503 instead of a raw 500."""
    with get_conn() as conn:
        if not has_column(conn, "users", "profile_image_url"):
            raise HTTPException(status_code=503, detail={
                "code": "SCHEMA_OUTDATED",
                "message": "Run backend/migrations/manual/2026-12-18-sync-schema.sql in the Supabase SQL Editor, then retry."})


@router.post("/me/avatar")
async def upload_avatar(file: UploadFile = File(...), user=Depends(get_current_user)):
    _require_avatar_column()
    data = await file.read(AVATAR_MAX_BYTES + 1)
    if not data:
        raise HTTPException(status_code=400, detail={
            "code": "AVATAR_EMPTY", "message": "The uploaded file is empty."})
    if len(data) > AVATAR_MAX_BYTES:
        raise HTTPException(status_code=413, detail={
            "code": "AVATAR_TOO_LARGE",
            "message": "Photo is too large. Please choose an image under 2 MB."})
    kind = _sniff_image(data)
    if kind is None:
        raise HTTPException(status_code=400, detail={
            "code": "AVATAR_INVALID_TYPE",
            "message": "Only PNG, JPEG or WebP images can be used as a profile photo."})
    ext, content_type = _AVATAR_TYPES[kind]
    filename = f"{uuid.uuid4().hex}.{ext}"
    url = _store_avatar(filename, data, content_type)
    old_url = user.get("profile_image_url")
    with conn_ctx() as conn:
        conn.execute(
            "UPDATE users SET profile_image_url=%s, updated_at=now() WHERE id=%s",
            (url, user["id"]))
        row = conn.execute("SELECT * FROM users WHERE id=%s", (user["id"],)).fetchone()
    if old_url != url:
        _delete_local_avatar(old_url)
    return {"success": True, "data": {**public_user(row), "roles": user["roles"]}}


@router.delete("/me/avatar")
def remove_avatar(user=Depends(get_current_user)):
    _require_avatar_column()
    old_url = user.get("profile_image_url")
    with conn_ctx() as conn:
        conn.execute(
            "UPDATE users SET profile_image_url=NULL, updated_at=now() WHERE id=%s",
            (user["id"],))
        row = conn.execute("SELECT * FROM users WHERE id=%s", (user["id"],)).fetchone()
    _delete_local_avatar(old_url)
    return {"success": True, "data": {**public_user(row), "roles": user["roles"]}}


@router.get("/avatars/{filename}")
def serve_avatar(filename: str):
    """Serve a locally stored avatar (Supabase mode uses public URLs instead)."""
    if not _AVATAR_NAME_RE.match(filename):
        raise HTTPException(status_code=404, detail={
            "code": "NOT_FOUND", "message": "Photo not found"})
    path = _avatar_dir() / filename
    if not path.is_file():
        raise HTTPException(status_code=404, detail={
            "code": "NOT_FOUND", "message": "Photo not found"})
    media = {"png": "image/png", "jpg": "image/jpeg", "webp": "image/webp"}[
        filename.rsplit(".", 1)[-1]]
    return FileResponse(path, media_type=media,
                        headers={"Cache-Control": "public, max-age=31536000, immutable"})
