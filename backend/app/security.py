import hashlib
import re
import secrets
from datetime import datetime, timedelta, timezone
import bcrypt
import jwt
from .config import settings

def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()

def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False

def validate_password(pw: str):
    if len(pw) < 10:
        return "Password must be at least 10 characters"
    if not re.search(r"[A-Za-z]", pw) or not re.search(r"[0-9]", pw):
        return "Password must contain letters and numbers"
    return None

def make_access_token(user_id: str, roles: list) -> str:
    now = datetime.now(timezone.utc)
    return jwt.encode({"sub": user_id, "roles": roles, "exp": now + timedelta(minutes=30), "iat": now},
                      settings.JWT_SECRET, algorithm="HS256")

def decode_access_token(token: str):
    return jwt.decode(token, settings.JWT_SECRET, algorithms=["HS256"])

def make_refresh_token() -> str:
    return secrets.token_urlsafe(48)

def hash_token(tok: str) -> str:
    return hashlib.sha256(tok.encode()).hexdigest()

def temp_password(length: int = 12) -> str:
    alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#"
    return "".join(secrets.choice(alphabet) for _ in range(length))
