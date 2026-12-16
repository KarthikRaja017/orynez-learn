import csv, io, secrets, string
from datetime import date, datetime
from fastapi import APIRouter, Depends, HTTPException, Query, UploadFile, File, Request
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, EmailStr
from typing import Optional
from ..db import conn_ctx, get_conn, public_user, audit, paginate
from ..deps import require_admin, require_super_admin, client_ip, progress_math
from ..security import hash_password, validate_password, temp_password
from ..drive import extract_drive_file_id, preview_url, download_url

router = APIRouter(prefix="/api/admin", tags=["admin"])

def _not_found(msg="Not found"):
    raise HTTPException(status_code=404, detail={"code": "NOT_FOUND", "message": msg})

def _notify(conn, user_id, ntype, title, message, course_id=None, episode_id=None):
    conn.execute(
        "INSERT INTO notifications (user_id, type, title, message, related_course_id, related_episode_id) VALUES (%s,%s,%s,%s,%s,%s)",
        (user_id, ntype, title, message, course_id, episode_id))

def _notify_course_students(conn, course_id, ntype, title, message, episode_id=None):
    rows = conn.execute("SELECT student_id FROM course_enrollments WHERE course_id=%s AND status='active'", (course_id,)).fetchall()
    for r in rows:
        _notify(conn, r["student_id"], ntype, title, message, course_id, episode_id)

def _course_progress(conn, course_id, student_id):
    total = conn.execute("SELECT COUNT(*) c FROM course_episodes WHERE course_id=%s AND is_published=TRUE", (course_id,)).fetchone()["c"]
    done = conn.execute(
        "SELECT COUNT(*) c FROM episode_progress WHERE course_id=%s AND student_id=%s AND is_completed=TRUE",
        (course_id, student_id)).fetchone()["c"]
    return progress_math(done, total), done, total

# ---------------- Dashboard ----------------
@router.get("/dashboard")
def dashboard(from_date: Optional[str] = None, to_date: Optional[str] = None,
              course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        d = {}
        d["total_students"] = conn.execute(
            "SELECT COUNT(*) c FROM users u JOIN user_roles ur ON ur.user_id=u.id JOIN roles r ON r.id=ur.role_id WHERE r.name='STUDENT'").fetchone()["c"]
        d["active_students"] = conn.execute(
            "SELECT COUNT(*) c FROM users u JOIN user_roles ur ON ur.user_id=u.id JOIN roles r ON r.id=ur.role_id WHERE r.name='STUDENT' AND u.status='active'").fetchone()["c"]
        d["total_courses"] = conn.execute("SELECT COUNT(*) c FROM courses").fetchone()["c"]
        d["published_courses"] = conn.execute("SELECT COUNT(*) c FROM courses WHERE status='Published'").fetchone()["c"]
        d["total_chapters"] = conn.execute("SELECT COUNT(*) c FROM course_chapters").fetchone()["c"]
        d["total_episodes"] = conn.execute("SELECT COUNT(*) c FROM course_episodes").fetchone()["c"]
        d["total_enrollments"] = conn.execute("SELECT COUNT(*) c FROM course_enrollments WHERE status='active'").fetchone()["c"]
        d["completed_enrollments"] = conn.execute("SELECT COUNT(*) c FROM course_enrollments WHERE status='completed'").fetchone()["c"]
        d["total_completed_episodes"] = conn.execute("SELECT COUNT(*) c FROM episode_progress WHERE is_completed=TRUE").fetchone()["c"]
        tot_eps = conn.execute("SELECT COUNT(*) c FROM episode_progress").fetchone()["c"]
        d["overall_completion_percent"] = progress_math(d["total_completed_episodes"], tot_eps)
        d["recent_students"] = [dict(r) for r in conn.execute(
            "SELECT u.id, u.full_name, u.email, u.created_at FROM users u JOIN user_roles ur ON ur.user_id=u.id "
            "JOIN roles r ON r.id=ur.role_id WHERE r.name='STUDENT' ORDER BY u.created_at DESC LIMIT 8").fetchall()]
        d["recent_activity"] = [dict(r) for r in conn.execute(
            "SELECT la.*, u.full_name FROM learning_activity la JOIN users u ON u.id=la.student_id "
            "ORDER BY la.created_at DESC LIMIT 15").fetchall()]
        d["popular_courses"] = [dict(r) for r in conn.execute(
            "SELECT c.id, c.title, c.thumbnail_url, COUNT(e.id) AS enrollments, "
            "(SELECT COUNT(*) FROM episode_progress p WHERE p.course_id=c.id AND p.is_completed=TRUE) AS completions "
            "FROM courses c LEFT JOIN course_enrollments e ON e.course_id=c.id AND e.status='active' "
            "GROUP BY c.id ORDER BY enrollments DESC LIMIT 6").fetchall()]
        d["enrollments_by_day"] = [dict(r) for r in conn.execute(
            "SELECT DATE(enrolled_at) AS day, COUNT(*) AS count FROM course_enrollments "
            "WHERE enrolled_at >= CURRENT_DATE - INTERVAL '30 days' GROUP BY day ORDER BY day").fetchall()]
        d["activity_by_day"] = [dict(r) for r in conn.execute(
            "SELECT DATE(created_at) AS day, COUNT(*) AS count FROM learning_activity "
            "WHERE created_at >= CURRENT_DATE - INTERVAL '30 days' GROUP BY day ORDER BY day").fetchall()]
    return {"success": True, "data": d}

# ---------------- Categories ----------------
class CategoryIn(BaseModel):
    name: str; description: Optional[str] = None; icon: Optional[str] = None

@router.get("/categories")
def list_categories(user=Depends(require_admin)):
    with get_conn() as conn:
        rows = [dict(r) for r in conn.execute("SELECT * FROM course_categories ORDER BY name").fetchall()]
    return {"success": True, "data": rows}

@router.post("/categories")
def create_category(body: CategoryIn, user=Depends(require_admin)):
    slug = body.name.lower().strip().replace(" ", "-")
    with conn_ctx() as conn:
        row = conn.execute("INSERT INTO course_categories (name, slug, description, icon) VALUES (%s,%s,%s,%s) RETURNING *",
                           (body.name, slug, body.description, body.icon)).fetchone()
    return {"success": True, "data": dict(row)}

@router.delete("/categories/{category_id}")
def delete_category(category_id: str, user=Depends(require_admin)):
    with conn_ctx() as conn:
        conn.execute("DELETE FROM course_categories WHERE id=%s", (category_id,))
    return {"success": True, "data": {"message": "Category deleted"}}

# ---------------- Courses ----------------
class CourseIn(BaseModel):
    title: str; subtitle: Optional[str] = None; description: Optional[str] = None
    thumbnail_url: Optional[str] = None; banner_url: Optional[str] = None
    category_id: Optional[str] = None; instructor_name: Optional[str] = None
    instructor_bio: Optional[str] = None; difficulty: str = "Beginner"
    estimated_duration_minutes: int = 0
    learning_objectives: list = []; prerequisites: list = []; what_you_will_learn: list = []
    status: str = "Draft"; visibility: str = "enrolled"
    certificate_enabled: bool = True; certificate_min_completion_percent: int = 100

import json as _json
def _course_row(conn, course_id):
    row = conn.execute(
        "SELECT c.*, cc.name AS category_name, "
        "(SELECT COUNT(*) FROM course_chapters WHERE course_id=c.id) AS chapter_count, "
        "(SELECT COUNT(*) FROM course_episodes WHERE course_id=c.id) AS episode_count, "
        "(SELECT COUNT(*) FROM course_enrollments WHERE course_id=c.id AND status='active') AS enrollment_count "
        "FROM courses c LEFT JOIN course_categories cc ON cc.id=c.category_id WHERE c.id=%s", (course_id,)).fetchone()
    return dict(row) if row else None

@router.get("/courses")
def list_courses(q: Optional[str] = None, status: Optional[str] = None, category_id: Optional[str] = None,
                 page: int = 1, per_page: int = 20, user=Depends(require_admin)):
    page, per_page, off = paginate(page, per_page)
    where, params = [], []
    if q:
        where.append("(c.title ILIKE %s OR c.description ILIKE %s)"); params += [f"%{q}%", f"%{q}%"]
    if status:
        where.append("c.status=%s"); params.append(status)
    if category_id:
        where.append("c.category_id=%s"); params.append(category_id)
    w = ("WHERE " + " AND ".join(where)) if where else ""
    with get_conn() as conn:
        total = conn.execute(f"SELECT COUNT(*) c FROM courses c {w}", params).fetchone()["c"]
        rows = [dict(r) for r in conn.execute(
            f"SELECT c.*, cc.name AS category_name, "
            "(SELECT COUNT(*) FROM course_chapters WHERE course_id=c.id) AS chapter_count, "
            "(SELECT COUNT(*) FROM course_episodes WHERE course_id=c.id) AS episode_count, "
            "(SELECT COUNT(*) FROM course_enrollments WHERE course_id=c.id AND status='active') AS enrollment_count "
            f"FROM courses c LEFT JOIN course_categories cc ON cc.id=c.category_id {w} ORDER BY c.created_at DESC LIMIT %s OFFSET %s",
            params + [per_page, off]).fetchall()]
    return {"success": True, "data": rows, "meta": {"total": total, "page": page, "per_page": per_page}}

@router.post("/courses")
def create_course(body: CourseIn, request: Request, user=Depends(require_admin)):
    with conn_ctx() as conn:
        row = conn.execute(
            "INSERT INTO courses (title, subtitle, description, thumbnail_url, banner_url, category_id, instructor_name, "
            "instructor_bio, difficulty, estimated_duration_minutes, learning_objectives, prerequisites, what_you_will_learn, "
            "status, visibility, certificate_enabled, certificate_min_completion_percent, created_by) "
            "VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s::jsonb,%s::jsonb,%s::jsonb,%s,%s,%s,%s,%s) RETURNING id",
            (body.title, body.subtitle, body.description, body.thumbnail_url, body.banner_url, body.category_id,
             body.instructor_name, body.instructor_bio, body.difficulty, body.estimated_duration_minutes,
             _json.dumps(body.learning_objectives), _json.dumps(body.prerequisites), _json.dumps(body.what_you_will_learn),
             body.status, body.visibility, body.certificate_enabled, body.certificate_min_completion_percent, user["id"])).fetchone()
        audit(conn, user["id"], "course.create", "course", row["id"], new={"title": body.title}, ip=client_ip(request))
        data = _course_row(conn, row["id"])
    return {"success": True, "data": data}

@router.get("/courses/{course_id}")
def get_course(course_id: str, user=Depends(require_admin)):
    with get_conn() as conn:
        data = _course_row(conn, course_id)
        if not data:
            _not_found("Course not found")
        data["chapters"] = [dict(r) for r in conn.execute(
            "SELECT ch.*, (SELECT COUNT(*) FROM course_episodes WHERE chapter_id=ch.id) AS episode_count "
            "FROM course_chapters ch WHERE course_id=%s ORDER BY chapter_number", (course_id,)).fetchall()]
        for ch in data["chapters"]:
            ch["episodes"] = [dict(r) for r in conn.execute(
                "SELECT * FROM course_episodes WHERE chapter_id=%s ORDER BY episode_number", (ch["id"],)).fetchall()]
    return {"success": True, "data": data}

@router.put("/courses/{course_id}")
def update_course(course_id: str, body: CourseIn, user=Depends(require_admin)):
    with conn_ctx() as conn:
        old = conn.execute("SELECT * FROM courses WHERE id=%s", (course_id,)).fetchone()
        if not old:
            _not_found("Course not found")
        conn.execute(
            "UPDATE courses SET title=%s, subtitle=%s, description=%s, thumbnail_url=%s, banner_url=%s, category_id=%s, "
            "instructor_name=%s, instructor_bio=%s, difficulty=%s, estimated_duration_minutes=%s, "
            "learning_objectives=%s::jsonb, prerequisites=%s::jsonb, what_you_will_learn=%s::jsonb, status=%s, "
            "visibility=%s, certificate_enabled=%s, certificate_min_completion_percent=%s, updated_at=now() WHERE id=%s",
            (body.title, body.subtitle, body.description, body.thumbnail_url, body.banner_url, body.category_id,
             body.instructor_name, body.instructor_bio, body.difficulty, body.estimated_duration_minutes,
             _json.dumps(body.learning_objectives), _json.dumps(body.prerequisites), _json.dumps(body.what_you_will_learn),
             body.status, body.visibility, body.certificate_enabled, body.certificate_min_completion_percent, course_id))
        data = _course_row(conn, course_id)
    return {"success": True, "data": data}

@router.delete("/courses/{course_id}")
def delete_course(course_id: str, user=Depends(require_admin)):
    with conn_ctx() as conn:
        conn.execute("DELETE FROM courses WHERE id=%s", (course_id,))
        audit(conn, user["id"], "course.delete", "course", course_id)
    return {"success": True, "data": {"message": "Course deleted"}}

@router.post("/courses/{course_id}/duplicate")
def duplicate_course(course_id: str, user=Depends(require_admin)):
    with conn_ctx() as conn:
        src = conn.execute("SELECT * FROM courses WHERE id=%s", (course_id,)).fetchone()
        if not src:
            _not_found("Course not found")
        new = conn.execute(
            "INSERT INTO courses (title, subtitle, description, thumbnail_url, banner_url, category_id, instructor_name, "
            "instructor_bio, difficulty, estimated_duration_minutes, learning_objectives, prerequisites, what_you_will_learn, "
            "status, visibility, certificate_enabled, certificate_min_completion_percent, created_by) "
            "VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,'Draft',%s,%s,%s,%s) RETURNING id",
            (src["title"] + " (Copy)", src["subtitle"], src["description"], src["thumbnail_url"], src["banner_url"],
             src["category_id"], src["instructor_name"], src["instructor_bio"], src["difficulty"],
             src["estimated_duration_minutes"], _json.dumps(src["learning_objectives"]), _json.dumps(src["prerequisites"]),
             _json.dumps(src["what_you_will_learn"]), src["visibility"], src["certificate_enabled"],
             src["certificate_min_completion_percent"], user["id"])).fetchone()
        new_id = new["id"]
        ch_map = {}
        for ch in conn.execute("SELECT * FROM course_chapters WHERE course_id=%s ORDER BY chapter_number", (course_id,)).fetchall():
            nch = conn.execute(
                "INSERT INTO course_chapters (course_id, title, description, thumbnail_url, chapter_number, objectives, duration_minutes, is_published) "
                "VALUES (%s,%s,%s,%s,%s,%s,%s,%s) RETURNING id",
                (new_id, ch["title"], ch["description"], ch["thumbnail_url"], ch["chapter_number"],
                 _json.dumps(ch["objectives"]), ch["duration_minutes"], ch["is_published"])).fetchone()
            ch_map[str(ch["id"])] = nch["id"]
        for ep in conn.execute("SELECT * FROM course_episodes WHERE course_id=%s ORDER BY episode_number", (course_id,)).fetchall():
            conn.execute(
                "INSERT INTO course_episodes (chapter_id, course_id, title, description, episode_number, drive_url, drive_file_id, "
                "thumbnail_url, duration_seconds, objectives, resources, is_preview, is_published) "
                "VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s,%s)",
                (ch_map[str(ep["chapter_id"])], new_id, ep["title"], ep["description"], ep["episode_number"],
                 ep["drive_url"], ep["drive_file_id"], ep["thumbnail_url"], ep["duration_seconds"],
                 _json.dumps(ep["objectives"]), _json.dumps(ep["resources"]), ep["is_preview"], ep["is_published"]))
        data = _course_row(conn, new_id)
    return {"success": True, "data": data}

@router.post("/courses/{course_id}/publish")
def publish_course(course_id: str, user=Depends(require_admin)):
    with conn_ctx() as conn:
        row = conn.execute("UPDATE courses SET status='Published', updated_at=now() WHERE id=%s RETURNING id, title", (course_id,)).fetchone()
        if not row:
            _not_found("Course not found")
        _notify_course_students(conn, course_id, "course_update", "Course published",
                                f"'{row['title']}' is now available.")
    return {"success": True, "data": {"message": "Course published"}}

@router.post("/courses/{course_id}/unpublish")
def unpublish_course(course_id: str, user=Depends(require_admin)):
    with conn_ctx() as conn:
        row = conn.execute("UPDATE courses SET status='Draft', updated_at=now() WHERE id=%s RETURNING id", (course_id,)).fetchone()
        if not row:
            _not_found("Course not found")
    return {"success": True, "data": {"message": "Course unpublished"}}

# ---------------- Chapters ----------------
class ChapterIn(BaseModel):
    title: str; description: Optional[str] = None; thumbnail_url: Optional[str] = None
    chapter_number: int = 1; objectives: list = []; duration_minutes: int = 0
    is_published: bool = True

@router.post("/courses/{course_id}/chapters")
def create_chapter(course_id: str, body: ChapterIn, user=Depends(require_admin)):
    with conn_ctx() as conn:
        if not conn.execute("SELECT id FROM courses WHERE id=%s", (course_id,)).fetchone():
            _not_found("Course not found")
        row = conn.execute(
            "INSERT INTO course_chapters (course_id, title, description, thumbnail_url, chapter_number, objectives, duration_minutes, is_published) "
            "VALUES (%s,%s,%s,%s,%s,%s::jsonb,%s,%s) RETURNING *",
            (course_id, body.title, body.description, body.thumbnail_url, body.chapter_number,
             _json.dumps(body.objectives), body.duration_minutes, body.is_published)).fetchone()
    return {"success": True, "data": dict(row)}

@router.put("/chapters/{chapter_id}")
def update_chapter(chapter_id: str, body: ChapterIn, user=Depends(require_admin)):
    with conn_ctx() as conn:
        row = conn.execute(
            "UPDATE course_chapters SET title=%s, description=%s, thumbnail_url=%s, chapter_number=%s, objectives=%s::jsonb, "
            "duration_minutes=%s, is_published=%s, updated_at=now() WHERE id=%s RETURNING *",
            (body.title, body.description, body.thumbnail_url, body.chapter_number, _json.dumps(body.objectives),
             body.duration_minutes, body.is_published, chapter_id)).fetchone()
        if not row:
            _not_found("Chapter not found")
    return {"success": True, "data": dict(row)}

@router.delete("/chapters/{chapter_id}")
def delete_chapter(chapter_id: str, user=Depends(require_admin)):
    with conn_ctx() as conn:
        conn.execute("DELETE FROM course_chapters WHERE id=%s", (chapter_id,))
    return {"success": True, "data": {"message": "Chapter deleted"}}

@router.post("/chapters/reorder")
def reorder_chapters(body: dict, user=Depends(require_admin)):
    with conn_ctx() as conn:
        for item in body.get("order", []):
            conn.execute("UPDATE course_chapters SET chapter_number=%s WHERE id=%s", (item["number"], item["id"]))
    return {"success": True, "data": {"message": "Chapters reordered"}}

# ---------------- Episodes ----------------
class EpisodeIn(BaseModel):
    title: str; description: Optional[str] = None; episode_number: int = 1
    drive_url: Optional[str] = None; thumbnail_url: Optional[str] = None
    duration_seconds: int = 0; objectives: list = []; resources: list = []
    is_preview: bool = False; is_published: bool = True

def _episode_dict(row):
    d = dict(row)
    if d.get("drive_file_id"):
        d["preview_url"] = preview_url(d["drive_file_id"])
        d["download_url"] = download_url(d["drive_file_id"])
    return d

@router.post("/chapters/{chapter_id}/episodes")
def create_episode(chapter_id: str, body: EpisodeIn, user=Depends(require_admin)):
    file_id = extract_drive_file_id(body.drive_url) if body.drive_url else None
    if body.drive_url and not file_id:
        raise HTTPException(status_code=400, detail={"code": "INVALID_DRIVE_URL", "message": "Could not extract a Google Drive file ID from the URL"})
    with conn_ctx() as conn:
        ch = conn.execute("SELECT course_id FROM course_chapters WHERE id=%s", (chapter_id,)).fetchone()
        if not ch:
            _not_found("Chapter not found")
        row = conn.execute(
            "INSERT INTO course_episodes (chapter_id, course_id, title, description, episode_number, drive_url, drive_file_id, "
            "thumbnail_url, duration_seconds, objectives, resources, is_preview, is_published) "
            "VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s,%s::jsonb,%s::jsonb,%s,%s) RETURNING *",
            (chapter_id, ch["course_id"], body.title, body.description, body.episode_number, body.drive_url, file_id,
             body.thumbnail_url, body.duration_seconds, _json.dumps(body.objectives), _json.dumps(body.resources),
             body.is_preview, body.is_published)).fetchone()
        _notify_course_students(conn, str(ch["course_id"]), "new_episode", "New episode available",
                                f"New episode '{body.title}' was added.", episode_id=str(row["id"]))
    return {"success": True, "data": _episode_dict(row)}

@router.put("/episodes/{episode_id}")
def update_episode(episode_id: str, body: EpisodeIn, user=Depends(require_admin)):
    file_id = extract_drive_file_id(body.drive_url) if body.drive_url else None
    if body.drive_url and not file_id:
        raise HTTPException(status_code=400, detail={"code": "INVALID_DRIVE_URL", "message": "Could not extract a Google Drive file ID from the URL"})
    with conn_ctx() as conn:
        row = conn.execute(
            "UPDATE course_episodes SET title=%s, description=%s, episode_number=%s, drive_url=%s, drive_file_id=%s, "
            "thumbnail_url=%s, duration_seconds=%s, objectives=%s::jsonb, resources=%s::jsonb, is_preview=%s, is_published=%s, "
            "updated_at=now() WHERE id=%s RETURNING *",
            (body.title, body.description, body.episode_number, body.drive_url, file_id, body.thumbnail_url,
             body.duration_seconds, _json.dumps(body.objectives), _json.dumps(body.resources),
             body.is_preview, body.is_published, episode_id)).fetchone()
        if not row:
            _not_found("Episode not found")
    return {"success": True, "data": _episode_dict(row)}

@router.delete("/episodes/{episode_id}")
def delete_episode(episode_id: str, user=Depends(require_admin)):
    with conn_ctx() as conn:
        conn.execute("DELETE FROM course_episodes WHERE id=%s", (episode_id,))
    return {"success": True, "data": {"message": "Episode deleted"}}

@router.post("/episodes/reorder")
def reorder_episodes(body: dict, user=Depends(require_admin)):
    with conn_ctx() as conn:
        for item in body.get("order", []):
            conn.execute("UPDATE course_episodes SET episode_number=%s WHERE id=%s", (item["number"], item["id"]))
    return {"success": True, "data": {"message": "Episodes reordered"}}

# ---------------- Students ----------------
class StudentIn(BaseModel):
    full_name: str; email: EmailStr; phone: Optional[str] = None
    username: Optional[str] = None; password: Optional[str] = None
    profile_image_url: Optional[str] = None; status: str = "active"

def _student_row(conn, user_id):
    row = conn.execute(
        "SELECT u.*, (SELECT COUNT(*) FROM course_enrollments WHERE student_id=u.id AND status='active') AS active_enrollments, "
        "(SELECT COUNT(*) FROM episode_progress WHERE student_id=u.id AND is_completed=TRUE) AS completed_episodes "
        "FROM users u WHERE u.id=%s", (user_id,)).fetchone()
    return public_user(row) if row else None

@router.get("/students")
def list_students(q: Optional[str] = None, status: Optional[str] = None,
                  page: int = 1, per_page: int = 20, user=Depends(require_admin)):
    page, per_page, off = paginate(page, per_page)
    where = ["r.name='STUDENT'"]; params = []
    if q:
        where.append("(u.full_name ILIKE %s OR u.email ILIKE %s OR u.username ILIKE %s)")
        params += [f"%{q}%", f"%{q}%", f"%{q}%"]
    if status:
        where.append("u.status=%s"); params.append(status)
    w = "WHERE " + " AND ".join(where)
    with get_conn() as conn:
        total = conn.execute(
            f"SELECT COUNT(*) c FROM users u JOIN user_roles ur ON ur.user_id=u.id JOIN roles r ON r.id=ur.role_id {w}", params).fetchone()["c"]
        rows = [public_user(r) for r in conn.execute(
            f"SELECT u.*, (SELECT COUNT(*) FROM course_enrollments WHERE student_id=u.id AND status='active') AS active_enrollments "
            f"FROM users u JOIN user_roles ur ON ur.user_id=u.id JOIN roles r ON r.id=ur.role_id {w} "
            "ORDER BY u.created_at DESC LIMIT %s OFFSET %s", params + [per_page, off]).fetchall()]
    return {"success": True, "data": rows, "meta": {"total": total, "page": page, "per_page": per_page}}

@router.post("/students")
def create_student(body: StudentIn, user=Depends(require_admin)):
    pw = body.password or temp_password()
    err = validate_password(pw)
    if err:
        raise HTTPException(status_code=400, detail={"code": "WEAK_PASSWORD", "message": err})
    username = body.username or body.email.split("@")[0]
    with conn_ctx() as conn:
        if conn.execute("SELECT id FROM users WHERE email=%s OR username=%s", (body.email.lower(), username)).fetchone():
            raise HTTPException(status_code=400, detail={"code": "DUPLICATE", "message": "Email or username already exists"})
        role = conn.execute("SELECT id FROM roles WHERE name='STUDENT'").fetchone()
        row = conn.execute(
            "INSERT INTO users (full_name, username, email, phone, password_hash, profile_image_url, status) "
            "VALUES (%s,%s,%s,%s,%s,%s,%s) RETURNING id",
            (body.full_name, username, body.email.lower(), body.phone, hash_password(pw),
             body.profile_image_url, body.status)).fetchone()
        conn.execute("INSERT INTO user_roles (user_id, role_id) VALUES (%s,%s)", (row["id"], role["id"]))
        audit(conn, user["id"], "student.create", "user", row["id"], new={"email": body.email})
        data = _student_row(conn, row["id"])
    # Temporary password is returned ONCE so the admin can share it securely; it is never stored in plaintext.
    return {"success": True, "data": {**data, "temporary_password": pw if not body.password else None}}

@router.get("/students/{student_id}")
def get_student(student_id: str, user=Depends(require_admin)):
    with get_conn() as conn:
        data = _student_row(conn, student_id)
        if not data:
            _not_found("Student not found")
        data["enrollments"] = [dict(r) for r in conn.execute(
            "SELECT e.*, c.title AS course_title, c.thumbnail_url FROM course_enrollments e "
            "JOIN courses c ON c.id=e.course_id WHERE e.student_id=%s ORDER BY e.enrolled_at DESC", (student_id,)).fetchall()]
        for e in data["enrollments"]:
            pct, done, total = _course_progress(conn, str(e["course_id"]), student_id)
            e["progress_percent"] = pct; e["completed_episodes"] = done; e["total_episodes"] = total
        data["recent_activity"] = [dict(r) for r in conn.execute(
            "SELECT * FROM learning_activity WHERE student_id=%s ORDER BY created_at DESC LIMIT 20", (student_id,)).fetchall()]
    return {"success": True, "data": data}

@router.put("/students/{student_id}")
def update_student(student_id: str, body: StudentIn, user=Depends(require_admin)):
    with conn_ctx() as conn:
        row = conn.execute(
            "UPDATE users SET full_name=%s, phone=%s, profile_image_url=%s, status=%s, updated_at=now() WHERE id=%s RETURNING id",
            (body.full_name, body.phone, body.profile_image_url, body.status, student_id)).fetchone()
        if not row:
            _not_found("Student not found")
        data = _student_row(conn, student_id)
    return {"success": True, "data": data}

@router.delete("/students/{student_id}")
def delete_student(student_id: str, user=Depends(require_admin)):
    with conn_ctx() as conn:
        conn.execute("DELETE FROM users WHERE id=%s", (student_id,))
        audit(conn, user["id"], "student.delete", "user", student_id)
    return {"success": True, "data": {"message": "Student deleted"}}

@router.post("/students/{student_id}/reset-password")
def reset_student_password(student_id: str, user=Depends(require_admin)):
    pw = temp_password()
    with conn_ctx() as conn:
        row = conn.execute("UPDATE users SET password_hash=%s, updated_at=now() WHERE id=%s RETURNING id",
                           (hash_password(pw), student_id)).fetchone()
        if not row:
            _not_found("Student not found")
        audit(conn, user["id"], "student.reset_password", "user", student_id)
    return {"success": True, "data": {"temporary_password": pw}}

@router.post("/students/bulk-upload")
async def bulk_upload_students(file: UploadFile = File(...), user=Depends(require_admin)):
    """Bulk student creation from CSV or Excel. Columns: full_name, email, phone, username.
    Each student gets a generated temporary password returned once in the result."""
    content = await file.read()
    rows = []
    if file.filename.lower().endswith((".xlsx", ".xls")):
        import openpyxl
        wb = openpyxl.load_workbook(io.BytesIO(content), read_only=True, data_only=True)
        ws = wb.active
        vals = list(ws.iter_rows(values_only=True))
        headers = [str(h).strip().lower() for h in vals[0]]
        for v in vals[1:]:
            rows.append(dict(zip(headers, [str(c).strip() if c is not None else "" for c in v])))
    else:
        text = content.decode("utf-8-sig")
        rows = list(csv.DictReader(io.StringIO(text)))
    created, errors = [], []
    with conn_ctx() as conn:
        role = conn.execute("SELECT id FROM roles WHERE name='STUDENT'").fetchone()
        for i, r in enumerate(rows, start=2):
            name = (r.get("full_name") or "").strip(); email = (r.get("email") or "").strip().lower()
            if not name or not email or "@" not in email:
                errors.append({"row": i, "error": "full_name and a valid email are required"}); continue
            if conn.execute("SELECT id FROM users WHERE email=%s", (email,)).fetchone():
                errors.append({"row": i, "error": f"Email {email} already exists"}); continue
            pw = temp_password()
            username = (r.get("username") or email.split("@")[0]).strip()
            try:
                u = conn.execute(
                    "INSERT INTO users (full_name, username, email, phone, password_hash) VALUES (%s,%s,%s,%s,%s) RETURNING id",
                    (name, username, email, (r.get("phone") or "").strip(), hash_password(pw))).fetchone()
                conn.execute("INSERT INTO user_roles (user_id, role_id) VALUES (%s,%s)", (u["id"], role["id"]))
                created.append({"email": email, "full_name": name, "temporary_password": pw})
            except Exception as e:
                errors.append({"row": i, "error": str(e)})
    return {"success": True, "data": {"created": created, "errors": errors, "created_count": len(created)}}

# ---------------- Enrollments ----------------
class EnrollIn(BaseModel):
    student_id: str; course_id: str; start_date: Optional[str] = None; end_date: Optional[str] = None

class BulkEnrollIn(BaseModel):
    student_ids: list; course_ids: list

@router.get("/enrollments")
def list_enrollments(course_id: Optional[str] = None, student_id: Optional[str] = None,
                     page: int = 1, per_page: int = 20, user=Depends(require_admin)):
    page, per_page, off = paginate(page, per_page)
    where, params = [], []
    if course_id:
        where.append("e.course_id=%s"); params.append(course_id)
    if student_id:
        where.append("e.student_id=%s"); params.append(student_id)
    w = ("WHERE " + " AND ".join(where)) if where else ""
    with get_conn() as conn:
        rows = [dict(r) for r in conn.execute(
            "SELECT e.*, u.full_name AS student_name, u.email AS student_email, c.title AS course_title "
            "FROM course_enrollments e JOIN users u ON u.id=e.student_id JOIN courses c ON c.id=e.course_id "
            f"{w} ORDER BY e.enrolled_at DESC LIMIT %s OFFSET %s", params + [per_page, off]).fetchall()]
    return {"success": True, "data": rows}

@router.post("/enrollments")
def enroll(body: EnrollIn, user=Depends(require_admin)):
    with conn_ctx() as conn:
        if not conn.execute("SELECT id FROM users WHERE id=%s", (body.student_id,)).fetchone():
            _not_found("Student not found")
        course = conn.execute("SELECT id, title FROM courses WHERE id=%s", (body.course_id,)).fetchone()
        if not course:
            _not_found("Course not found")
        row = conn.execute(
            "INSERT INTO course_enrollments (student_id, course_id, start_date, end_date, enrolled_by) "
            "VALUES (%s,%s,%s,%s,%s) ON CONFLICT (student_id, course_id) DO UPDATE SET status='active', start_date=EXCLUDED.start_date, "
            "end_date=EXCLUDED.end_date, updated_at=now() RETURNING *",
            (body.student_id, body.course_id, body.start_date, body.end_date, user["id"])).fetchone()
        _notify(conn, body.student_id, "course_assigned", "New course assigned",
                f"You have been enrolled in '{course['title']}'.", course_id=body.course_id)
        audit(conn, user["id"], "enrollment.create", "enrollment", row["id"])
    return {"success": True, "data": dict(row)}

@router.post("/enrollments/bulk")
def bulk_enroll(body: BulkEnrollIn, user=Depends(require_admin)):
    count = 0
    with conn_ctx() as conn:
        for sid in body.student_ids:
            for cid in body.course_ids:
                conn.execute(
                    "INSERT INTO course_enrollments (student_id, course_id, enrolled_by) VALUES (%s,%s,%s) "
                    "ON CONFLICT (student_id, course_id) DO UPDATE SET status='active', updated_at=now()",
                    (sid, cid, user["id"]))
                _notify(conn, sid, "course_assigned", "New course assigned",
                        "You have been enrolled in a new course.", course_id=cid)
                count += 1
    return {"success": True, "data": {"enrolled_count": count}}

@router.post("/enrollments/{enrollment_id}/deactivate")
def deactivate_enrollment(enrollment_id: str, user=Depends(require_admin)):
    with conn_ctx() as conn:
        row = conn.execute("UPDATE course_enrollments SET status='inactive', updated_at=now() WHERE id=%s RETURNING *",
                           (enrollment_id,)).fetchone()
        if not row:
            _not_found("Enrollment not found")
    return {"success": True, "data": dict(row)}

@router.delete("/enrollments/{enrollment_id}")
def remove_enrollment(enrollment_id: str, user=Depends(require_admin)):
    with conn_ctx() as conn:
        conn.execute("DELETE FROM course_enrollments WHERE id=%s", (enrollment_id,))
    return {"success": True, "data": {"message": "Enrollment removed"}}

# ---------------- Assessments ----------------
class AssessmentIn(BaseModel):
    course_id: Optional[str] = None; chapter_id: Optional[str] = None
    title: str; description: Optional[str] = None; passing_percent: int = 60
    time_limit_minutes: Optional[int] = None; max_attempts: Optional[int] = None
    is_published: bool = True
    questions: list = []

@router.get("/assessments")
def list_assessments(course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        q = "SELECT a.*, c.title AS course_title FROM assessments a LEFT JOIN courses c ON c.id=a.course_id"
        params = []
        if course_id:
            q += " WHERE a.course_id=%s"; params.append(course_id)
        rows = [dict(r) for r in conn.execute(q + " ORDER BY a.created_at DESC", params).fetchall()]
        for r in rows:
            r["question_count"] = conn.execute("SELECT COUNT(*) c FROM assessment_questions WHERE assessment_id=%s", (r["id"],)).fetchone()["c"]
            r["attempt_count"] = conn.execute("SELECT COUNT(*) c FROM assessment_attempts WHERE assessment_id=%s", (r["id"],)).fetchone()["c"]
    return {"success": True, "data": rows}

@router.post("/assessments")
def create_assessment(body: AssessmentIn, user=Depends(require_admin)):
    with conn_ctx() as conn:
        a = conn.execute(
            "INSERT INTO assessments (course_id, chapter_id, title, description, passing_percent, time_limit_minutes, max_attempts, is_published, created_by) "
            "VALUES (%s,%s,%s,%s,%s,%s,%s,%s,%s) RETURNING id",
            (body.course_id, body.chapter_id, body.title, body.description, body.passing_percent,
             body.time_limit_minutes, body.max_attempts, body.is_published, user["id"])).fetchone()
        aid = a["id"]
        for qi, q in enumerate(body.questions, start=1):
            qq = conn.execute(
                "INSERT INTO assessment_questions (assessment_id, question_text, question_order, points) VALUES (%s,%s,%s,%s) RETURNING id",
                (aid, q["question_text"], qi, q.get("points", 1))).fetchone()
            for oi, opt in enumerate(q.get("options", []), start=1):
                conn.execute(
                    "INSERT INTO assessment_options (question_id, option_text, option_order, is_correct) VALUES (%s,%s,%s,%s)",
                    (qq["id"], opt["option_text"], oi, bool(opt.get("is_correct", False))))
    return {"success": True, "data": {"id": str(aid), "title": body.title}}

@router.get("/assessments/{assessment_id}")
def get_assessment(assessment_id: str, user=Depends(require_admin)):
    with get_conn() as conn:
        a = conn.execute("SELECT * FROM assessments WHERE id=%s", (assessment_id,)).fetchone()
        if not a:
            _not_found("Assessment not found")
        data = dict(a)
        data["questions"] = []
        for q in conn.execute("SELECT * FROM assessment_questions WHERE assessment_id=%s ORDER BY question_order", (assessment_id,)).fetchall():
            qd = dict(q)
            qd["options"] = [dict(o) for o in conn.execute("SELECT * FROM assessment_options WHERE question_id=%s ORDER BY option_order", (q["id"],)).fetchall()]
            data["questions"].append(qd)
    return {"success": True, "data": data}

@router.delete("/assessments/{assessment_id}")
def delete_assessment(assessment_id: str, user=Depends(require_admin)):
    with conn_ctx() as conn:
        conn.execute("DELETE FROM assessments WHERE id=%s", (assessment_id,))
    return {"success": True, "data": {"message": "Assessment deleted"}}

# ---------------- Certificates ----------------
@router.get("/certificates")
def list_certificates(page: int = 1, per_page: int = 20, user=Depends(require_admin)):
    page, per_page, off = paginate(page, per_page)
    with get_conn() as conn:
        rows = [dict(r) for r in conn.execute(
            "SELECT * FROM certificates ORDER BY issued_at DESC LIMIT %s OFFSET %s", (per_page, off)).fetchall()]
    return {"success": True, "data": rows}

def issue_certificate_for(conn, student_id, course_id):
    """Issue if completion meets the course's configured requirement. Returns cert row or None."""
    course = conn.execute("SELECT * FROM courses WHERE id=%s", (course_id,)).fetchone()
    if not course or not course["certificate_enabled"]:
        return None
    pct, done, total = _course_progress(conn, str(course_id), str(student_id))
    if total == 0 or pct < course["certificate_min_completion_percent"]:
        return None
    existing = conn.execute("SELECT * FROM certificates WHERE student_id=%s AND course_id=%s", (student_id, course_id)).fetchone()
    if existing:
        return dict(existing)
    student = conn.execute("SELECT full_name FROM users WHERE id=%s", (student_id,)).fetchone()
    cert_id = f"OL-{datetime.now().year}-{secrets.token_hex(3).upper()}"
    row = conn.execute(
        "INSERT INTO certificates (certificate_id, student_id, course_id, student_name, course_title, completion_percent) "
        "VALUES (%s,%s,%s,%s,%s,%s) RETURNING *",
        (cert_id, student_id, course_id, student["full_name"], course["title"], pct)).fetchone()
    _notify(conn, student_id, "certificate", "Certificate issued",
            f"Your certificate for '{course['title']}' is ready.", course_id=course_id)
    return dict(row)

@router.post("/certificates/issue/{student_id}/{course_id}")
def issue_certificate(student_id: str, course_id: str, user=Depends(require_admin)):
    with conn_ctx() as conn:
        cert = issue_certificate_for(conn, student_id, course_id)
        if not cert:
            raise HTTPException(status_code=400, detail={"code": "REQUIREMENTS_NOT_MET",
                                "message": "Completion requirements for a certificate have not been met yet"})
    return {"success": True, "data": cert}

# ---------------- Announcements ----------------
class AnnouncementIn(BaseModel):
    title: str; message: str; scope: str = "platform"; course_id: Optional[str] = None

@router.get("/announcements")
def list_announcements(user=Depends(require_admin)):
    with get_conn() as conn:
        rows = [dict(r) for r in conn.execute(
            "SELECT a.*, c.title AS course_title FROM announcements a LEFT JOIN courses c ON c.id=a.course_id ORDER BY a.created_at DESC").fetchall()]
    return {"success": True, "data": rows}

@router.post("/announcements")
def create_announcement(body: AnnouncementIn, user=Depends(require_admin)):
    with conn_ctx() as conn:
        row = conn.execute(
            "INSERT INTO announcements (title, message, scope, course_id, created_by) VALUES (%s,%s,%s,%s,%s) RETURNING *",
            (body.title, body.message, body.scope, body.course_id, user["id"])).fetchone()
        if body.scope == "platform":
            targets = conn.execute(
                "SELECT u.id FROM users u JOIN user_roles ur ON ur.user_id=u.id JOIN roles r ON r.id=ur.role_id WHERE r.name='STUDENT'").fetchall()
            for t in targets:
                _notify(conn, t["id"], "announcement", body.title, body.message)
        elif body.course_id:
            _notify_course_students(conn, body.course_id, "announcement", body.title, body.message)
    return {"success": True, "data": dict(row)}

@router.delete("/announcements/{announcement_id}")
def delete_announcement(announcement_id: str, user=Depends(require_admin)):
    with conn_ctx() as conn:
        conn.execute("DELETE FROM announcements WHERE id=%s", (announcement_id,))
    return {"success": True, "data": {"message": "Announcement deleted"}}

# ---------------- Reports & exports ----------------
def _student_report_rows(conn, course_id=None):
    q = ("SELECT u.id, u.full_name, u.email, u.phone, u.status, u.created_at AS registered_at, u.last_login_at, "
         "(SELECT COUNT(*) FROM course_enrollments WHERE student_id=u.id AND status='active') AS enrolled_courses, "
         "(SELECT COUNT(*) FROM episode_progress WHERE student_id=u.id AND is_completed=TRUE) AS completed_episodes "
         "FROM users u JOIN user_roles ur ON ur.user_id=u.id JOIN roles r ON r.id=ur.role_id WHERE r.name='STUDENT'")
    params = []
    if course_id:
        q += " AND EXISTS (SELECT 1 FROM course_enrollments e WHERE e.student_id=u.id AND e.course_id=%s)"
        params.append(course_id)
    return [dict(r) for r in conn.execute(q + " ORDER BY u.created_at DESC", params).fetchall()]

def _course_report_rows(conn, course_id=None):
    q = ("SELECT c.id, c.title, c.status, c.instructor_name, "
         "(SELECT COUNT(*) FROM course_enrollments WHERE course_id=c.id AND status='active') AS enrolled, "
         "(SELECT COUNT(*) FROM course_enrollments WHERE course_id=c.id AND status='completed') AS completed_students, "
         "(SELECT COUNT(*) FROM course_episodes WHERE course_id=c.id) AS total_episodes, "
         "(SELECT COUNT(*) FROM episode_progress WHERE course_id=c.id AND is_completed=TRUE) AS completed_episodes, "
         "(SELECT COUNT(*) FROM episode_progress WHERE course_id=c.id) AS progress_records "
         "FROM courses c")
    params = []
    if course_id:
        q += " WHERE c.id=%s"; params.append(course_id)
    rows = [dict(r) for r in conn.execute(q + " ORDER BY c.title", params).fetchall()]
    for r in rows:
        r["completion_rate"] = progress_math(r["completed_episodes"], r["progress_records"])
        r["avg_progress_percent"] = r["completion_rate"]
        eps = conn.execute(
            "SELECT e.id, e.title, COUNT(p.id) AS watches FROM course_episodes e "
            "LEFT JOIN episode_progress p ON p.episode_id=e.id AND p.is_completed=TRUE "
            "WHERE e.course_id=%s GROUP BY e.id ORDER BY watches DESC", (r["id"],)).fetchall()
        r["most_watched_episodes"] = [dict(e) for e in eps[:3]]
        chs = conn.execute(
            "SELECT ch.id, ch.title, COUNT(e.id) AS episodes, "
            "COALESCE(SUM(CASE WHEN p.is_completed THEN 1 ELSE 0 END),0) AS completed "
            "FROM course_chapters ch LEFT JOIN course_episodes e ON e.chapter_id=ch.id "
            "LEFT JOIN episode_progress p ON p.episode_id=e.id "
            "WHERE ch.course_id=%s GROUP BY ch.id ORDER BY completed ASC", (r["id"],)).fetchall()
        r["least_completed_chapters"] = [dict(c) for c in chs[:3]]
    return rows

@router.get("/reports/students")
def report_students(course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        return {"success": True, "data": _student_report_rows(conn, course_id)}

@router.get("/reports/courses")
def report_courses(course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        return {"success": True, "data": _course_report_rows(conn, course_id)}

def _export_response(rows, kind, filename_base):
    if kind == "csv":
        buf = io.StringIO()
        if rows:
            w = csv.DictWriter(buf, fieldnames=list(rows[0].keys()))
            w.writeheader()
            for r in rows:
                w.writerow({k: ("" if v is None else v) for k, v in r.items()})
        return StreamingResponse(iter([buf.getvalue()]), media_type="text/csv",
                                 headers={"Content-Disposition": f"attachment; filename={filename_base}.csv"})
    if kind == "xlsx":
        import openpyxl
        wb = openpyxl.Workbook(); ws = wb.active
        if rows:
            ws.append(list(rows[0].keys()))
            for r in rows:
                ws.append([("" if v is None else str(v)) for v in r.values()])
        buf = io.BytesIO(); wb.save(buf); buf.seek(0)
        return StreamingResponse(buf, media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                                 headers={"Content-Disposition": f"attachment; filename={filename_base}.xlsx"})
    if kind == "pdf":
        from reportlab.lib.pagesizes import A4
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
        from reportlab.lib.styles import getSampleStyleSheet
        from reportlab.lib import colors
        buf = io.BytesIO()
        doc = SimpleDocTemplate(buf, pagesize=A4)
        styles = getSampleStyleSheet()
        els = [Paragraph("Orynez Learn — Report", styles["Title"]), Spacer(1, 12)]
        if rows:
            header = list(rows[0].keys())[:6]
            data = [header] + [[str(r.get(h, ""))[:40] for h in header] for r in rows]
            t = Table(data, repeatRows=1)
            t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#6d28d9")),
                                   ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                                   ("FONTSIZE", (0, 0), (-1, -1), 8),
                                   ("GRID", (0, 0), (-1, -1), 0.5, colors.grey)]))
            els.append(t)
        doc.build(els); buf.seek(0)
        return StreamingResponse(buf, media_type="application/pdf",
                                 headers={"Content-Disposition": f"attachment; filename={filename_base}.pdf"})
    raise HTTPException(status_code=400, detail={"code": "BAD_FORMAT", "message": "format must be csv, xlsx or pdf"})

@router.get("/reports/students/export")
def export_students(format: str = "csv", course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        rows = _student_report_rows(conn, course_id)
        for r in rows:
            r.pop("id", None)
    return _export_response(rows, format, "student-report")

@router.get("/reports/courses/export")
def export_courses(format: str = "csv", course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        rows = _course_report_rows(conn, course_id)
        for r in rows:
            r.pop("most_watched_episodes", None); r.pop("least_completed_chapters", None); r.pop("id", None)
    return _export_response(rows, format, "course-report")

# ---------------- Settings & audit ----------------
@router.get("/settings")
def get_settings(user=Depends(require_admin)):
    with get_conn() as conn:
        rows = {r["key"]: r["value"] for r in conn.execute("SELECT key, value FROM platform_settings").fetchall()}
    return {"success": True, "data": rows}

@router.put("/settings")
def put_settings(body: dict, user=Depends(require_super_admin)):
    with conn_ctx() as conn:
        for k, v in body.items():
            conn.execute(
                "INSERT INTO platform_settings (key, value) VALUES (%s,%s) "
                "ON CONFLICT (key) DO UPDATE SET value=EXCLUDED.value, updated_at=now()", (k, str(v)))
    return {"success": True, "data": {"message": "Settings saved"}}

@router.get("/audit-logs")
def list_audit_logs(page: int = 1, per_page: int = 20, user=Depends(require_super_admin)):
    page, per_page, off = paginate(page, per_page)
    with get_conn() as conn:
        rows = [dict(r) for r in conn.execute(
            "SELECT a.*, u.full_name AS actor_name FROM audit_logs a LEFT JOIN users u ON u.id=a.actor_id "
            "ORDER BY a.created_at DESC LIMIT %s OFFSET %s", (per_page, off)).fetchall()]
    return {"success": True, "data": rows}

@router.get("/search")
def global_search(q: str, user=Depends(require_admin)):
    like = f"%{q}%"
    with get_conn() as conn:
        return {"success": True, "data": {
            "courses": [dict(r) for r in conn.execute("SELECT id, title, status FROM courses WHERE title ILIKE %s LIMIT 10", (like,)).fetchall()],
            "chapters": [dict(r) for r in conn.execute("SELECT id, title, course_id FROM course_chapters WHERE title ILIKE %s LIMIT 10", (like,)).fetchall()],
            "episodes": [dict(r) for r in conn.execute("SELECT id, title, course_id FROM course_episodes WHERE title ILIKE %s LIMIT 10", (like,)).fetchall()],
            "students": [dict(r) for r in conn.execute("SELECT id, full_name, email FROM users WHERE full_name ILIKE %s OR email ILIKE %s LIMIT 10", (like, like)).fetchall()],
        }}
