from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, EmailStr
from slowapi import Limiter
from slowapi.util import get_remote_address
from ..db import conn_ctx, get_conn, public_user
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
        user = conn.execute("SELECT * FROM users WHERE id=%s AND is_active=TRUE", (row["user_id"],)).fetchone()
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
