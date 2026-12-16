from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from .db import get_conn
from .security import decode_access_token

bearer = HTTPBearer(auto_error=False)

def _err(code, msg, status=401):
    raise HTTPException(status_code=status, detail={"code": code, "message": msg})

def get_current_user(creds: HTTPAuthorizationCredentials = Depends(bearer)):
    if not creds:
        _err("UNAUTHORIZED", "Missing Authorization header")
    try:
        payload = decode_access_token(creds.credentials)
    except Exception:
        _err("UNAUTHORIZED", "Invalid or expired token")
    with get_conn() as conn:
        u = conn.execute("SELECT * FROM users WHERE id=%s AND is_active=TRUE", (payload["sub"],)).fetchone()
        if not u:
            _err("UNAUTHORIZED", "User not found or inactive")
        roles = [r["name"] for r in conn.execute(
            "SELECT r.name FROM roles r JOIN user_roles ur ON ur.role_id=r.id WHERE ur.user_id=%s", (u["id"],))]
    u["roles"] = roles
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
    if "STUDENT" not in user["roles"] and "SUPER_ADMIN" not in user["roles"]:
        _err("FORBIDDEN", "Student access required", 403)
    return user

def has_enrollment(conn, student_id, course_id):
    row = conn.execute(
        "SELECT id FROM course_enrollments WHERE student_id=%s AND course_id=%s AND status IN ('active','completed')",
        (student_id, course_id)).fetchone()
    return row is not None

def require_enrollment(user, course_id):
    """Backend access enforcement: students only see courses they are enrolled in."""
    if "SUPER_ADMIN" in user["roles"] or "ADMIN" in user["roles"]:
        return True
    with get_conn() as conn:
        if not has_enrollment(conn, user["id"], course_id):
            _err("FORBIDDEN", "You are not enrolled in this course", 403)
    return True

def client_ip(request: Request):
    return request.client.host if request.client else None

def progress_math(completed: int, total: int) -> float:
    """Episode/chapter/course completion math: 25/50 episodes = 50%."""
    if total <= 0:
        return 0.0
    return round(completed / total * 100, 2)
