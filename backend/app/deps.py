import threading
import time
from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from .config import settings
from .db import get_conn
from .security import decode_access_token

bearer = HTTPBearer(auto_error=False)
_USER_CACHE_TTL = 20.0
_user_cache_lock = threading.Lock()
_user_cache: dict[tuple[str, str], tuple[float, dict]] = {}


def invalidate_user_cache(user_id=None):
    with _user_cache_lock:
        if user_id is None:
            _user_cache.clear()
        else:
            uid = str(user_id)
            for k in [k for k in _user_cache if k[1] == uid]:
                _user_cache.pop(k, None)


def _err(code, msg, status=401):
    raise HTTPException(status_code=status, detail={"code": code, "message": msg})

def get_current_user(creds: HTTPAuthorizationCredentials = Depends(bearer)):
    if not creds:
        _err("UNAUTHORIZED", "Missing Authorization header")
    try:
        payload = decode_access_token(creds.credentials)
    except Exception:
        _err("UNAUTHORIZED", "Invalid or expired token")
    uid = str(payload["sub"])
    cache_key = (settings.DATABASE_URL, uid)
    now = time.monotonic()
    with _user_cache_lock:
        hit = _user_cache.get(cache_key)
        if hit and now - hit[0] < _USER_CACHE_TTL:
            return dict(hit[1])
    with get_conn() as conn:
        u = conn.execute(
            "SELECT u.*, COALESCE(array_agg(r.name) FILTER (WHERE r.name IS NOT NULL), '{}') AS roles "
            "FROM users u "
            "LEFT JOIN user_roles ur ON ur.user_id=u.id "
            "LEFT JOIN roles r ON r.id=ur.role_id "
            "WHERE u.id=%s AND u.is_active=TRUE AND u.status='active' "
            "GROUP BY u.id",
            (uid,),
        ).fetchone()
    if not u:
        invalidate_user_cache(uid)
        _err("UNAUTHORIZED", "User not found or inactive")
    u["roles"] = list(u.get("roles") or [])
    with _user_cache_lock:
        _user_cache[cache_key] = (now, dict(u))
    return u

def require_role(*roles):
    def dep(user=Depends(get_current_user)):
        if "SUPER_ADMIN" in user["roles"]:
            return user
        if not any(r in user["roles"] for r in roles):
            _err("FORBIDDEN", "Insufficient role", 403)
        return user
    return dep

def require_admin(user=Depends(get_current_user)):
    if not ({"SUPER_ADMIN", "ADMIN"} & set(user["roles"])):
        _err("FORBIDDEN", "Admin access required", 403)
    return user

def require_super_admin(user=Depends(get_current_user)):
    if "SUPER_ADMIN" not in user["roles"]:
        _err("FORBIDDEN", "Super admin access required", 403)
    return user

def require_student(user=Depends(get_current_user)):
    if not ({"STUDENT", "SUPER_ADMIN", "ADMIN"} & set(user["roles"])):
        _err("FORBIDDEN", "Student access required", 403)
    return user

def has_enrollment(conn, student_id, course_id):
    row = conn.execute(
        "SELECT id FROM course_enrollments WHERE student_id=%s AND course_id=%s AND status IN ('active','completed')",
        (student_id, course_id)).fetchone()
    return row is not None

def require_enrollment(user, course_id, conn=None):
    """Backend access enforcement: students only see courses they are enrolled in."""
    if "SUPER_ADMIN" in user["roles"] or "ADMIN" in user["roles"]:
        return True
    if conn is not None:
        if not has_enrollment(conn, user["id"], course_id):
            _err("FORBIDDEN", "You are not enrolled in this course", 403)
        return True
    with get_conn() as c:
        if not has_enrollment(c, user["id"], course_id):
            _err("FORBIDDEN", "You are not enrolled in this course", 403)
    return True

def client_ip(request: Request):
    return request.client.host if request.client else None

def progress_math(completed: int, total: int) -> float:
    """Episode/chapter/course completion math: 25/50 episodes = 50%."""
    if total <= 0:
        return 0.0
    return round(completed / total * 100, 2)
