import csv, io, json as _json, os, re, secrets, string, uuid
from pathlib import Path
from datetime import date, datetime, timezone
from fastapi import APIRouter, Depends, Form, HTTPException, Query, UploadFile, File, Request
from fastapi.responses import FileResponse, StreamingResponse
from pydantic import BaseModel, EmailStr
from typing import Optional
from ..db import conn_ctx, get_conn, has_column, has_table, public_user, audit, paginate
from ..config import settings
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
        counts = conn.execute(
            "SELECT "
            "(SELECT COUNT(*) FROM users u JOIN user_roles ur ON ur.user_id=u.id JOIN roles r ON r.id=ur.role_id WHERE r.name='STUDENT') AS total_students, "
            "(SELECT COUNT(*) FROM users u JOIN user_roles ur ON ur.user_id=u.id JOIN roles r ON r.id=ur.role_id WHERE r.name='STUDENT' AND u.status='active') AS active_students, "
            "(SELECT COUNT(*) FROM courses) AS total_courses, "
            "(SELECT COUNT(*) FROM courses WHERE status='Published') AS published_courses, "
            "(SELECT COUNT(*) FROM course_chapters) AS total_chapters, "
            "(SELECT COUNT(*) FROM course_episodes) AS total_episodes, "
            "(SELECT COUNT(*) FROM course_enrollments WHERE status='active') AS total_enrollments, "
            "(SELECT COUNT(*) FROM course_enrollments WHERE status='completed') AS completed_enrollments, "
            "(SELECT COUNT(*) FROM episode_progress WHERE is_completed=TRUE) AS total_completed_episodes, "
            "(SELECT COUNT(*) FROM episode_progress) AS total_progress_rows"
        ).fetchone()
        d = {
            "total_students": counts["total_students"],
            "active_students": counts["active_students"],
            "total_courses": counts["total_courses"],
            "published_courses": counts["published_courses"],
            "total_chapters": counts["total_chapters"],
            "total_episodes": counts["total_episodes"],
            "total_enrollments": counts["total_enrollments"],
            "completed_enrollments": counts["completed_enrollments"],
            "total_completed_episodes": counts["total_completed_episodes"],
            "overall_completion_percent": progress_math(counts["total_completed_episodes"], counts["total_progress_rows"]),
        }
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
        if conn.execute("SELECT id FROM course_categories WHERE slug=%s", (slug,)).fetchone():
            raise HTTPException(status_code=400, detail={"code": "DUPLICATE", "message": "Category already exists"})
        row = conn.execute("INSERT INTO course_categories (name, slug, description, icon) VALUES (%s,%s,%s,%s) RETURNING *",
                           (body.name.strip(), slug, body.description, body.icon)).fetchone()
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
            (body.title, body.subtitle, body.description, body.thumbnail_url, body.banner_url, body.category_id or None,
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
            (body.title, body.subtitle, body.description, body.thumbnail_url, body.banner_url, body.category_id or None,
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
    username = (body.username or "").strip() or body.email.split("@")[0]
    with conn_ctx() as conn:
        if conn.execute("SELECT id FROM users WHERE email=%s", (body.email.lower(),)).fetchone():
            raise HTTPException(status_code=400, detail={"code": "DUPLICATE", "message": "Email already exists"})
        if conn.execute("SELECT id FROM users WHERE username=%s", (username,)).fetchone():
            if body.username and body.username.strip():
                raise HTTPException(status_code=400, detail={"code": "DUPLICATE", "message": "Username already exists"})
            username = f"{username}-{secrets.token_hex(2)}"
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
    filename = (file.filename or "").lower()
    rows = []
    if filename.endswith((".xlsx", ".xls")):
        import openpyxl
        wb = openpyxl.load_workbook(io.BytesIO(content), read_only=True, data_only=True)
        ws = wb.active
        vals = list(ws.iter_rows(values_only=True)) if ws else []
        if not vals:
            return {"success": True, "data": {"created": [], "errors": [{"row": 1, "error": "Uploaded file is empty"}], "created_count": 0}}
        headers = [str(h).strip().lower() if h is not None else "" for h in vals[0]]
        for v in vals[1:]:
            rows.append(dict(zip(headers, [str(c).strip() if c is not None else "" for c in v])))
    elif filename.endswith(".csv"):
        text = content.decode("utf-8-sig")
        rows = list(csv.DictReader(io.StringIO(text)))
    else:
        raise HTTPException(status_code=400, detail={"code": "BAD_FILE", "message": "Only .csv, .xlsx or .xls files are supported"})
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
            raw_username = (r.get("username") or "").strip()
            username = raw_username or email.split("@")[0]
            if conn.execute("SELECT id FROM users WHERE username=%s", (username,)).fetchone():
                if raw_username:
                    errors.append({"row": i, "error": f"Username '{username}' already exists"}); continue
                username = f"{username}-{secrets.token_hex(2)}"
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
            (body.student_id, body.course_id, body.start_date or None, body.end_date or None, user["id"])).fetchone()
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
            (body.course_id or None, body.chapter_id or None, body.title, body.description, body.passing_percent,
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
# Where certificates are managed (Admin -> Certificates):
#   * Templates: upload a certificate design (image/PDF) with a name and
#     placeholders ({{student_name}}, {{course_title}}, {{issued_at}},
#     {{certificate_id}}). One template can be the default.
#   * Issue: pick a student + course (+ optional template) and issue.
#     Automatic issue on course completion still works unchanged.
#   * Revoke: revoked certificates fail public verification.
# All endpoints degrade gracefully on a pre-007 database (no templates
# table / status column): lists come back empty/basic instead of 500ing.
CERT_TEMPLATE_MAX_BYTES = 10 * 1024 * 1024
_CERT_TEMPLATE_TYPES = {  # sniffed magic bytes -> (extension, content type)
    "png": ("png", "image/png"),
    "jpeg": ("jpg", "image/jpeg"),
    "webp": ("webp", "image/webp"),
    "pdf": ("pdf", "application/pdf"),
}
_CERT_FILE_RE = re.compile(r"^[0-9a-f]{32}\.(png|jpg|webp|pdf)$")
CERT_PLACEHOLDERS = ["{{student_name}}", "{{course_title}}",
                     "{{issued_at}}", "{{certificate_id}}",
                     "{{completion_percent}}"]


def _sniff_template(data: bytes):
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "png"
    if data.startswith(b"\xff\xd8\xff"):
        return "jpeg"
    if len(data) >= 12 and data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "webp"
    if data.startswith(b"%PDF-"):
        return "pdf"
    return None


def _cert_template_dir() -> Path:
    return Path(os.environ.get("UPLOAD_DIR") or settings.UPLOAD_DIR) / "certificates"


def _store_template_file(filename: str, data: bytes, content_type: str) -> str:
    """Supabase Storage when configured, else local uploads dir (same
    pattern as avatars; see docs/certificates.md)."""
    if settings.SUPABASE_URL and settings.SUPABASE_SERVICE_ROLE_KEY:
        import httpx
        base = settings.SUPABASE_URL.rstrip("/")
        try:
            r = httpx.put(
                f"{base}/storage/v1/object/{settings.STORAGE_BUCKET}/certificates/{filename}",
                content=data,
                headers={"Authorization": f"Bearer {settings.SUPABASE_SERVICE_ROLE_KEY}",
                         "Content-Type": content_type, "x-upsert": "true"},
                timeout=30)
            r.raise_for_status()
        except httpx.HTTPError:
            raise HTTPException(status_code=502, detail={
                "code": "TEMPLATE_STORAGE_FAILED",
                "message": "Could not store the template file. Please try again."})
        return f"{base}/storage/v1/object/public/{settings.STORAGE_BUCKET}/certificates/{filename}"
    folder = _cert_template_dir()
    folder.mkdir(parents=True, exist_ok=True)
    (folder / filename).write_bytes(data)
    return f"/api/admin/certificates/templates/files/{filename}"


@router.get("/certificates/templates/files/{filename}")
def serve_template_file(filename: str):
    """Serve a locally stored template file (students download it from
    their certificate; the filename is an unguessable UUID)."""
    if not _CERT_FILE_RE.match(filename):
        _not_found("Template file not found")
    path = _cert_template_dir() / filename
    if not path.is_file():
        _not_found("Template file not found")
    media = {"png": "image/png", "jpg": "image/jpeg", "webp": "image/webp",
             "pdf": "application/pdf"}[filename.rsplit(".", 1)[-1]]
    return FileResponse(path, media_type=media,
                        headers={"Cache-Control": "public, max-age=31536000, immutable"})


@router.get("/certificates/templates")
def list_certificate_templates(user=Depends(require_admin)):
    with get_conn() as conn:
        if not has_table(conn, "certificate_templates"):
            return {"success": True, "data": []}
        rows = [dict(r) for r in conn.execute(
            "SELECT t.*, (SELECT COUNT(*) FROM certificates c WHERE c.template_id=t.id) AS issued_count "
            "FROM certificate_templates t ORDER BY t.is_default DESC, t.created_at DESC").fetchall()]
    return {"success": True, "data": rows}


@router.post("/certificates/templates")
async def upload_certificate_template(
        name: str = Form(...), description: str = Form(""),
        placeholders: str = Form(""), is_default: bool = Form(False),
        file: UploadFile = File(...), user=Depends(require_admin)):
    """Create a certificate template: name + uploaded design file."""
    if not name.strip():
        raise HTTPException(status_code=400, detail={
            "code": "NAME_REQUIRED", "message": "Give the template a name."})
    data = await file.read(CERT_TEMPLATE_MAX_BYTES + 1)
    if not data:
        raise HTTPException(status_code=400, detail={
            "code": "TEMPLATE_EMPTY", "message": "The uploaded file is empty."})
    if len(data) > CERT_TEMPLATE_MAX_BYTES:
        raise HTTPException(status_code=413, detail={
            "code": "TEMPLATE_TOO_LARGE",
            "message": "Template file is too large. Please upload under 10 MB."})
    kind = _sniff_template(data)
    if kind is None:
        raise HTTPException(status_code=400, detail={
            "code": "TEMPLATE_INVALID_TYPE",
            "message": "Only PNG, JPEG, WebP or PDF certificate templates are supported."})
    ext, content_type = _CERT_TEMPLATE_TYPES[kind]
    filename = f"{uuid.uuid4().hex}.{ext}"
    url = _store_template_file(filename, data, content_type)
    ph = [p.strip() for p in placeholders.replace(",", "\n").splitlines() if p.strip()] \
        or CERT_PLACEHOLDERS
    with conn_ctx() as conn:
        if not has_table(conn, "certificate_templates"):
            raise HTTPException(status_code=503, detail={
                "code": "SCHEMA_OUTDATED",
                "message": "Certificate templates table is missing. Run backend/migrations/manual/2026-12-18-sync-schema.sql in the Supabase SQL Editor, then retry."})
        if is_default:
            conn.execute("UPDATE certificate_templates SET is_default=FALSE WHERE is_default=TRUE")
        row = conn.execute(
            "INSERT INTO certificate_templates (name, description, file_url, file_name, "
            "content_type, placeholders, is_default, created_by) VALUES (%s,%s,%s,%s,%s,%s,%s,%s) RETURNING *",
            (name.strip(), description.strip() or None, url, file.filename,
             content_type, _json.dumps(ph), is_default, user["id"])).fetchone()
        audit(conn, user["id"], "certificate_template_create", "certificate_template", row["id"])
    return {"success": True, "data": dict(row)}


@router.post("/certificates/templates/{template_id}/default")
def set_default_template(template_id: str, user=Depends(require_admin)):
    with conn_ctx() as conn:
        if not has_table(conn, "certificate_templates"):
            _not_found("Template not found")
        conn.execute("UPDATE certificate_templates SET is_default=FALSE WHERE is_default=TRUE")
        row = conn.execute(
            "UPDATE certificate_templates SET is_default=TRUE, updated_at=now() WHERE id=%s RETURNING *",
            (template_id,)).fetchone()
        if not row:
            _not_found("Template not found")
    return {"success": True, "data": dict(row)}


@router.delete("/certificates/templates/{template_id}")
def delete_certificate_template(template_id: str, user=Depends(require_admin)):
    with conn_ctx() as conn:
        if not has_table(conn, "certificate_templates"):
            _not_found("Template not found")
        row = conn.execute(
            "DELETE FROM certificate_templates WHERE id=%s RETURNING file_url",
            (template_id,)).fetchone()
        if not row:
            _not_found("Template not found")
        audit(conn, user["id"], "certificate_template_delete", "certificate_template", template_id)
    url = row["file_url"] or ""
    name = url.rsplit("/", 1)[-1]
    if "/certificates/templates/files/" in url and _CERT_FILE_RE.match(name):
        try:
            (_cert_template_dir() / name).unlink(missing_ok=True)
        except OSError:
            pass
    return {"success": True, "data": {"message": "Template deleted"}}


@router.get("/certificates")
def list_certificates(page: int = 1, per_page: int = 100, user=Depends(require_admin)):
    page, per_page, off = paginate(page, per_page)
    with get_conn() as conn:
        if not has_table(conn, "certificates"):
            return {"success": True, "data": []}
        if has_table(conn, "certificate_templates") and has_column(conn, "certificates", "template_id"):
            rows = [dict(r) for r in conn.execute(
                "SELECT c.*, u.profile_image_url AS student_avatar_url, "
                "t.name AS template_name, t.file_url AS template_file_url "
                "FROM certificates c LEFT JOIN users u ON u.id=c.student_id "
                "LEFT JOIN certificate_templates t ON t.id=c.template_id "
                "ORDER BY c.issued_at DESC LIMIT %s OFFSET %s",
                (per_page, off)).fetchall()]
        else:
            rows = [dict(r) for r in conn.execute(
                "SELECT * FROM certificates ORDER BY issued_at DESC LIMIT %s OFFSET %s",
                (per_page, off)).fetchall()]
        for r in rows:
            r.setdefault("status", "issued")
            r.setdefault("template_name", None)
            r.setdefault("student_avatar_url", None)
    return {"success": True, "data": rows}


def _default_template_id(conn):
    if has_table(conn, "certificate_templates"):
        row = conn.execute(
            "SELECT id FROM certificate_templates WHERE is_default=TRUE "
            "ORDER BY created_at DESC LIMIT 1").fetchone()
        if row:
            return row["id"]
    return None


def _passed_course_assessments(conn, student_id, course_id) -> bool:
    """True when the student has passed every published assessment for the course
    (returns True immediately if the course has no published assessments)."""
    if not has_table(conn, "assessments") or not has_table(conn, "assessment_attempts"):
        return True
    published = conn.execute(
        "SELECT id FROM assessments WHERE course_id=%s AND is_published=TRUE",
        (course_id,)).fetchall()
    if not published:
        return True
    for a in published:
        passed = conn.execute(
            "SELECT 1 FROM assessment_attempts "
            "WHERE assessment_id=%s AND student_id=%s AND passed=TRUE LIMIT 1",
            (a["id"], student_id)).fetchone()
        if not passed:
            return False
    return True


def issue_certificate_for(conn, student_id, course_id, template_id=None,
                          issued_by=None, manual=False):
    """Issue a certificate. Automatic path (manual=False) requires the
    course's completion requirement AND passing every published course
    assessment (when present); admin manual issue overrides both and
    records the student's actual completion percent. Returns cert or None."""
    if not has_table(conn, "certificates"):
        return None
    course = conn.execute("SELECT * FROM courses WHERE id=%s", (course_id,)).fetchone()
    if not course:
        return None
    if not manual and not course["certificate_enabled"]:
        return None
    pct, done, total = _course_progress(conn, str(course_id), str(student_id))
    if not manual and (total == 0 or pct < course["certificate_min_completion_percent"]):
        return None
    if not manual and not _passed_course_assessments(conn, str(student_id), str(course_id)):
        return None
    student = conn.execute("SELECT full_name FROM users WHERE id=%s", (student_id,)).fetchone()
    if not student:
        return None
    has_tpl = has_column(conn, "certificates", "template_id")
    if template_id is None and has_tpl:
        template_id = _default_template_id(conn)
    existing = conn.execute(
        "SELECT * FROM certificates WHERE student_id=%s AND course_id=%s",
        (student_id, course_id)).fetchone()
    if existing:
        # Re-issuing a revoked certificate reactivates it.
        if has_column(conn, "certificates", "status") and existing.get("status") == "revoked":
            sets = "status='issued', revoked_at=NULL, completion_percent=%s, issued_at=now()"
            params = [pct]
            if has_tpl and template_id:
                sets += ", template_id=%s"; params.append(template_id)
            row = conn.execute(
                f"UPDATE certificates SET {sets} WHERE id=%s RETURNING *",
                (*params, existing["id"])).fetchone()
            _notify(conn, student_id, "certificate", "Certificate issued",
                    f"Your certificate for '{course['title']}' is ready.", course_id=course_id)
            return dict(row)
        if manual and has_tpl and template_id and str(existing.get("template_id") or "") != str(template_id):
            row = conn.execute(
                "UPDATE certificates SET template_id=%s WHERE id=%s RETURNING *",
                (template_id, existing["id"])).fetchone()
            return dict(row)
        return dict(existing)
    cert_id = f"OL-{datetime.now().year}-{secrets.token_hex(3).upper()}"
    cols = ["certificate_id", "student_id", "course_id", "student_name",
            "course_title", "completion_percent"]
    vals = [cert_id, student_id, course_id, student["full_name"], course["title"], pct]
    if has_tpl:
        cols.append("template_id"); vals.append(template_id)
    if has_column(conn, "certificates", "issued_by"):
        cols.append("issued_by"); vals.append(issued_by)
    if has_column(conn, "certificates", "status"):
        cols.append("status"); vals.append("issued")
    row = conn.execute(
        f"INSERT INTO certificates ({', '.join(cols)}) "
        f"VALUES ({', '.join(['%s'] * len(cols))}) RETURNING *", vals).fetchone()
    _notify(conn, student_id, "certificate", "Certificate issued",
            f"Your certificate for '{course['title']}' is ready.", course_id=course_id)
    return dict(row)


class CertificateIssueIn(BaseModel):
    student_id: str
    course_id: str
    template_id: Optional[str] = None


@router.post("/certificates/issue")
def issue_certificate_manual(body: CertificateIssueIn, user=Depends(require_admin)):
    """Admin manual issue: select student + course (+ template)."""
    with conn_ctx() as conn:
        cert = issue_certificate_for(conn, body.student_id, body.course_id,
                                     template_id=body.template_id,
                                     issued_by=user["id"], manual=True)
        if not cert:
            raise HTTPException(status_code=400, detail={
                "code": "ISSUE_FAILED",
                "message": "Student or course not found, or certificates table is missing (run the sync SQL)."})
        audit(conn, user["id"], "certificate_issue", "certificate", cert["id"],
              new={"student_id": body.student_id, "course_id": body.course_id})
    return {"success": True, "data": cert}


@router.post("/certificates/issue/{student_id}/{course_id}")
def issue_certificate(student_id: str, course_id: str, user=Depends(require_admin)):
    with conn_ctx() as conn:
        cert = issue_certificate_for(conn, student_id, course_id, issued_by=user["id"])
        if not cert:
            raise HTTPException(status_code=400, detail={"code": "REQUIREMENTS_NOT_MET",
                                "message": "Completion requirements for a certificate have not been met yet"})
    return {"success": True, "data": cert}


@router.post("/certificates/{certificate_pk}/revoke")
def revoke_certificate(certificate_pk: str, user=Depends(require_admin)):
    with conn_ctx() as conn:
        if not has_table(conn, "certificates") or not has_column(conn, "certificates", "status"):
            raise HTTPException(status_code=503, detail={
                "code": "SCHEMA_OUTDATED",
                "message": "Run backend/migrations/manual/2026-12-18-sync-schema.sql first, then retry."})
        row = conn.execute(
            "UPDATE certificates SET status='revoked', revoked_at=now() WHERE id=%s RETURNING *",
            (certificate_pk,)).fetchone()
        if not row:
            _not_found("Certificate not found")
        audit(conn, user["id"], "certificate_revoke", "certificate", certificate_pk)
    return {"success": True, "data": dict(row)}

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
            (body.title, body.message, body.scope, body.course_id or None, user["id"])).fetchone()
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
def _progress_sec_expr(conn, alias="p"):
    if has_column(conn, "episode_progress", "progress_seconds"):
        return f"GREATEST(COALESCE({alias}.progress_seconds,0), COALESCE({alias}.last_position_seconds,0))"
    return f"COALESCE({alias}.last_position_seconds,0)"

def _cert_status_expr(conn, alias="c"):
    return f"COALESCE({alias}.status, 'issued')" if has_column(conn, "certificates", "status") else "'issued'"

def _fmt_dt(v):
    if v is None:
        return ""
    try:
        return v.strftime("%Y-%m-%d %H:%M")
    except Exception:
        return str(v)

def _student_report_rows(conn, course_id=None):
    where_c = " AND e.course_id=%s" if course_id else ""
    where_ep = " AND ep.course_id=%s" if course_id else ""
    where_p = " AND p.course_id=%s" if course_id else ""
    q = (
        "SELECT u.id, u.full_name, u.username, u.email, u.phone, u.status, "
        "u.created_at AS registered_at, u.last_login_at, "
        f"(SELECT COUNT(*) FROM course_enrollments e WHERE e.student_id=u.id AND e.status IN ('active','completed'){where_c}) AS enrolled_courses, "
        f"(SELECT COUNT(*) FROM course_episodes ep JOIN course_enrollments e ON e.course_id=ep.course_id AND e.student_id=u.id "
        f" WHERE e.status IN ('active','completed') AND ep.is_published=TRUE{where_ep}) AS total_episodes, "
        f"(SELECT COUNT(*) FROM episode_progress p WHERE p.student_id=u.id AND p.is_completed=TRUE{where_p}) AS completed_episodes, "
        "(SELECT COUNT(*) FROM assessment_attempts aa WHERE aa.student_id=u.id AND aa.passed=TRUE) AS assessments_passed, "
        "(SELECT COUNT(*) FROM certificates ct WHERE ct.student_id=u.id) AS certificates_earned "
        "FROM users u JOIN user_roles ur ON ur.user_id=u.id JOIN roles r ON r.id=ur.role_id "
        "WHERE r.name='STUDENT'"
    )
    params = []
    if course_id:
        params.extend([course_id, course_id, course_id])
        q += " AND EXISTS (SELECT 1 FROM course_enrollments e WHERE e.student_id=u.id AND e.course_id=%s)"
        params.append(course_id)
    rows = [dict(r) for r in conn.execute(q + " ORDER BY u.created_at DESC", params).fetchall()]
    for r in rows:
        r["progress_percent"] = progress_math(r["completed_episodes"], r["total_episodes"])
    return rows

def _course_report_rows(conn, course_id=None):
    q = ("SELECT c.id, c.title, c.status, c.instructor_name, "
         "(SELECT COUNT(*) FROM course_enrollments WHERE course_id=c.id AND status='active') AS enrolled, "
         "(SELECT COUNT(*) FROM course_enrollments WHERE course_id=c.id AND status='completed') AS completed_students, "
         "(SELECT COUNT(*) FROM course_episodes WHERE course_id=c.id AND is_published=TRUE) AS total_episodes, "
         "(SELECT COUNT(*) FROM episode_progress WHERE course_id=c.id AND is_completed=TRUE) AS completed_episodes, "
         "(SELECT COUNT(*) FROM episode_progress WHERE course_id=c.id) AS progress_records "
         "FROM courses c")
    params = []
    if course_id:
        q += " WHERE c.id=%s"; params.append(course_id)
    rows = [dict(r) for r in conn.execute(q + " ORDER BY c.title", params).fetchall()]
    for r in rows:
        denom = (r["enrolled"] + r["completed_students"]) * r["total_episodes"]
        r["completion_rate"] = progress_math(r["completed_episodes"], denom) if denom else progress_math(r["completed_episodes"], r["progress_records"])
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

def _enrollment_report_rows(conn, course_id=None):
    where = "WHERE e.course_id=%s" if course_id else ""
    params = [course_id] if course_id else []
    rows = [dict(r) for r in conn.execute(
        "SELECT e.id, u.id AS student_id, u.full_name AS student_name, u.username, u.email, "
        "c.id AS course_id, c.title AS course_title, e.status, e.enrolled_at, e.completed_at, "
        "(SELECT COUNT(*) FROM course_episodes ep WHERE ep.course_id=c.id AND ep.is_published=TRUE) AS total_episodes, "
        "(SELECT COUNT(*) FROM episode_progress p WHERE p.student_id=u.id AND p.course_id=c.id AND p.is_completed=TRUE) AS completed_episodes, "
        "(SELECT MAX(p.last_accessed_at) FROM episode_progress p WHERE p.student_id=u.id AND p.course_id=c.id) AS last_activity_at "
        "FROM course_enrollments e JOIN users u ON u.id=e.student_id JOIN courses c ON c.id=e.course_id "
        f"{where} ORDER BY e.enrolled_at DESC, u.full_name", params).fetchall()]
    for r in rows:
        r["progress_percent"] = progress_math(r["completed_episodes"], r["total_episodes"])
    return rows

def _assessment_report_rows(conn, course_id=None):
    where = "WHERE a.course_id=%s" if course_id else ""
    params = [course_id] if course_id else []
    return [dict(r) for r in conn.execute(
        "SELECT aa.id, u.id AS student_id, u.full_name AS student_name, u.username, u.email, "
        "c.title AS course_title, a.title AS assessment_title, aa.attempt_number, "
        "aa.earned_points, aa.total_points, ROUND(aa.score_percent::numeric, 1) AS score_percent, "
        "a.passing_percent, aa.passed, aa.completed_at AS submitted_at "
        "FROM assessment_attempts aa "
        "JOIN assessments a ON a.id=aa.assessment_id "
        "LEFT JOIN courses c ON c.id=a.course_id "
        "JOIN users u ON u.id=aa.student_id "
        f"{where} ORDER BY aa.created_at DESC", params).fetchall()]

def _certificate_report_rows(conn, course_id=None):
    if not has_table(conn, "certificates"):
        return []
    where = "WHERE ct.course_id=%s" if course_id else ""
    params = [course_id] if course_id else []
    status_sql = _cert_status_expr(conn, "ct")
    return [dict(r) for r in conn.execute(
        f"SELECT ct.id, ct.certificate_id, ct.student_id, ct.student_name, u.username, u.email, "
        f"ct.course_title, ROUND(ct.completion_percent::numeric, 1) AS completion_percent, "
        f"{status_sql} AS status, ct.issued_at "
        "FROM certificates ct LEFT JOIN users u ON u.id=ct.student_id "
        f"{where} ORDER BY ct.issued_at DESC", params).fetchall()]

def _inactive_report_rows(conn, course_id=None):
    all_students = _student_report_rows(conn, course_id)
    now = datetime.now(timezone.utc)
    out = []
    for s in all_students:
        reasons = []
        last_login = s.get("last_login_at")
        if last_login is None:
            reasons.append("Never logged in")
        elif (now - last_login).days >= 7:
            reasons.append(f"No login for {(now - last_login).days} days")
        if (s.get("enrolled_courses") or 0) > 0 and (s.get("completed_episodes") or 0) == 0:
            reasons.append("0 episodes completed")
        if reasons:
            out.append({
                "id": s["id"],
                "full_name": s["full_name"],
                "username": s["username"],
                "email": s["email"],
                "status": s["status"],
                "enrolled_courses": s["enrolled_courses"],
                "completed_episodes": s["completed_episodes"],
                "total_episodes": s["total_episodes"],
                "progress_percent": s["progress_percent"],
                "last_login_at": last_login,
                "reason": ", ".join(reasons),
            })
    return out

def _chapter_report_rows(conn, course_id=None):
    where = "WHERE ch.course_id=%s" if course_id else ""
    params = [course_id] if course_id else []
    rows = [dict(r) for r in conn.execute(
        "SELECT ch.id, c.id AS course_id, c.title AS course_title, ch.chapter_number, ch.title AS chapter_title, "
        "(SELECT COUNT(*) FROM course_episodes ep WHERE ep.chapter_id=ch.id AND ep.is_published=TRUE) AS total_episodes, "
        "(SELECT COUNT(*) FROM course_enrollments e WHERE e.course_id=c.id AND e.status IN ('active','completed')) AS enrolled_students, "
        "(SELECT COUNT(*) FROM episode_progress p JOIN course_episodes ep ON ep.id=p.episode_id "
        " WHERE ep.chapter_id=ch.id AND p.is_completed=TRUE) AS completed_hits "
        "FROM course_chapters ch JOIN courses c ON c.id=ch.course_id "
        f"{where} ORDER BY c.title, ch.chapter_number", params).fetchall()]
    for r in rows:
        expected = (r["enrolled_students"] or 0) * (r["total_episodes"] or 0)
        r["completion_rate"] = progress_math(r["completed_hits"], expected)
    return rows

def _student_detail_report(conn, student_id):
    s = conn.execute(
        "SELECT u.id, u.full_name, u.username, u.email, u.phone, u.status, "
        "u.created_at AS registered_at, u.last_login_at "
        "FROM users u WHERE u.id=%s", (student_id,)).fetchone()
    if not s:
        return None
    student = dict(s)
    sec_expr = _progress_sec_expr(conn, "p")

    # Enrollments + per-course & chapter breakdown
    enroll_rows = [dict(r) for r in conn.execute(
        "SELECT e.course_id, c.title AS course_title, c.instructor_name, c.status AS course_status, "
        "e.status AS enrollment_status, e.enrolled_at, e.completed_at "
        "FROM course_enrollments e JOIN courses c ON c.id=e.course_id "
        "WHERE e.student_id=%s ORDER BY e.enrolled_at DESC", (student_id,)).fetchall()]

    courses = []
    total_ep_all = 0
    done_ep_all = 0
    completed_courses = 0
    for en in enroll_rows:
        cid = str(en["course_id"])
        pct, done, total = _course_progress(conn, cid, student_id)
        total_ep_all += total
        done_ep_all += done
        if en["enrollment_status"] == "completed" or (total > 0 and done >= total):
            completed_courses += 1
        ch_rows = [dict(r) for r in conn.execute(
            "SELECT ch.id, ch.chapter_number, ch.title, "
            "(SELECT COUNT(*) FROM course_episodes ep WHERE ep.chapter_id=ch.id AND ep.is_published=TRUE) AS total_episodes, "
            "(SELECT COUNT(*) FROM episode_progress p JOIN course_episodes ep ON ep.id=p.episode_id "
            " WHERE ep.chapter_id=ch.id AND ep.is_published=TRUE AND p.student_id=%s AND p.is_completed=TRUE) AS completed_episodes "
            "FROM course_chapters ch WHERE ch.course_id=%s ORDER BY ch.chapter_number",
            (student_id, cid)).fetchall()]
        for ch in ch_rows:
            ch["progress_percent"] = progress_math(ch["completed_episodes"], ch["total_episodes"])
        en["total_episodes"] = total
        en["completed_episodes"] = done
        en["progress_percent"] = pct
        en["chapters"] = ch_rows
        courses.append(en)

    # Detailed episode progress across all enrolled courses
    episodes = [dict(r) for r in conn.execute(
        f"SELECT c.title AS course_title, ch.chapter_number, ch.title AS chapter_title, "
        f"ep.episode_number, ep.title AS episode_title, "
        f"COALESCE(p.is_completed, FALSE) AS is_completed, "
        f"{sec_expr} AS watched_seconds, "
        f"COALESCE(NULLIF(ep.duration_seconds,0), COALESCE(p.duration_seconds,0)) AS duration_seconds, "
        f"p.completed_at, p.last_accessed_at "
        "FROM course_enrollments e "
        "JOIN courses c ON c.id=e.course_id "
        "JOIN course_chapters ch ON ch.course_id=c.id "
        "JOIN course_episodes ep ON ep.chapter_id=ch.id AND ep.is_published=TRUE "
        "LEFT JOIN episode_progress p ON p.episode_id=ep.id AND p.student_id=%s "
        "WHERE e.student_id=%s ORDER BY c.title, ch.chapter_number, ep.episode_number",
        (student_id, student_id)).fetchall()]
    total_watch_seconds = 0
    for ep in episodes:
        dur = ep["duration_seconds"] or 0
        ws = ep["watched_seconds"] or 0
        total_watch_seconds += ws
        ep["watch_percent"] = 100 if ep["is_completed"] else (progress_math(ws, dur) if dur > 0 else 0)

    # Assessment attempts
    assessments = [dict(r) for r in conn.execute(
        "SELECT c.title AS course_title, a.title AS assessment_title, aa.attempt_number, "
        "aa.earned_points, aa.total_points, ROUND(aa.score_percent::numeric, 1) AS score_percent, "
        "a.passing_percent, aa.passed, aa.completed_at AS submitted_at "
        "FROM assessment_attempts aa JOIN assessments a ON a.id=aa.assessment_id "
        "LEFT JOIN courses c ON c.id=a.course_id "
        "WHERE aa.student_id=%s ORDER BY aa.created_at DESC", (student_id,)).fetchall()]
    passed_count = sum(1 for a in assessments if a["passed"])
    avg_score = round(sum(float(a["score_percent"] or 0) for a in assessments) / len(assessments), 1) if assessments else 0

    # Certificates
    certificates = []
    if has_table(conn, "certificates"):
        status_sql = _cert_status_expr(conn, "ct")
        certificates = [dict(r) for r in conn.execute(
            f"SELECT ct.certificate_id, ct.course_title, ROUND(ct.completion_percent::numeric, 1) AS completion_percent, "
            f"{status_sql} AS status, ct.issued_at "
            "FROM certificates ct WHERE ct.student_id=%s ORDER BY ct.issued_at DESC",
            (student_id,)).fetchall()]

    # Notes & bookmarks counts
    notes_count = conn.execute("SELECT COUNT(*) c FROM episode_notes WHERE student_id=%s", (student_id,)).fetchone()["c"] if has_table(conn, "episode_notes") else 0
    bookmarks_count = 0
    if has_table(conn, "video_bookmarks"):
        bookmarks_count += conn.execute("SELECT COUNT(*) c FROM video_bookmarks WHERE user_id=%s", (student_id,)).fetchone()["c"]
    elif has_table(conn, "episode_bookmarks"):
        bookmarks_count += conn.execute("SELECT COUNT(*) c FROM episode_bookmarks WHERE student_id=%s", (student_id,)).fetchone()["c"]

    recent_activity = [dict(r) for r in conn.execute(
        "SELECT activity_type, description, created_at FROM learning_activity "
        "WHERE student_id=%s ORDER BY created_at DESC LIMIT 20", (student_id,)).fetchall()]

    return {
        "student": student,
        "summary": {
            "enrolled_courses": len(courses),
            "completed_courses": completed_courses,
            "completed_episodes": done_ep_all,
            "total_episodes": total_ep_all,
            "overall_progress_percent": progress_math(done_ep_all, total_ep_all),
            "total_watch_seconds": int(total_watch_seconds),
            "assessments_attempted": len(assessments),
            "assessments_passed": passed_count,
            "avg_assessment_score": avg_score,
            "certificates_earned": len([c for c in certificates if c["status"] != "revoked"]),
            "notes_count": notes_count,
            "bookmarks_count": bookmarks_count,
        },
        "courses": courses,
        "episodes": episodes,
        "assessments": assessments,
        "certificates": certificates,
        "recent_activity": recent_activity,
    }

@router.get("/reports/students")
def report_students(course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        return {"success": True, "data": _student_report_rows(conn, course_id)}

@router.get("/reports/courses")
def report_courses(course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        return {"success": True, "data": _course_report_rows(conn, course_id)}

@router.get("/reports/enrollments")
def report_enrollments(course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        return {"success": True, "data": _enrollment_report_rows(conn, course_id)}

@router.get("/reports/assessments")
def report_assessments(course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        return {"success": True, "data": _assessment_report_rows(conn, course_id)}

@router.get("/reports/certificates")
def report_certificates(course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        return {"success": True, "data": _certificate_report_rows(conn, course_id)}

@router.get("/reports/inactive")
def report_inactive(course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        return {"success": True, "data": _inactive_report_rows(conn, course_id)}

@router.get("/reports/chapters")
def report_chapters(course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        return {"success": True, "data": _chapter_report_rows(conn, course_id)}

def _csv_safe(v):
    if v is None:
        return ""
    s = str(v)
    return f"'{s}" if s and s[0] in ("=", "+", "-", "@", "\t", "\r") else v

def _clean_export_row(r):
    out = {}
    for k, v in r.items():
        if k in ("id", "student_id", "course_id", "most_watched_episodes", "least_completed_chapters"):
            continue
        if isinstance(v, datetime):
            v = _fmt_dt(v)
        out[k] = v
    return out

def _export_response(rows, kind, filename_base, title="Orynez Learn - Report"):
    clean_rows = [_clean_export_row(r) for r in rows]
    if kind == "csv":
        buf = io.StringIO()
        if clean_rows:
            w = csv.DictWriter(buf, fieldnames=list(clean_rows[0].keys()))
            w.writeheader()
            for r in clean_rows:
                w.writerow({k: _csv_safe(v) for k, v in r.items()})
        else:
            buf.write("No records found for the selected filter.\n")
        return StreamingResponse(iter([buf.getvalue()]), media_type="text/csv",
                                 headers={"Content-Disposition": f"attachment; filename={filename_base}.csv"})
    if kind == "xlsx":
        import openpyxl
        from openpyxl.styles import Font, PatternFill
        wb = openpyxl.Workbook(); ws = wb.active
        ws.title = "Report"
        if clean_rows:
            headers = list(clean_rows[0].keys())
            ws.append([h.replace("_", " ").title() for h in headers])
            for cell in ws[1]:
                cell.font = Font(bold=True, color="FFFFFF")
                cell.fill = PatternFill(start_color="6D28D9", end_color="6D28D9", fill_type="solid")
            for r in clean_rows:
                ws.append([str(_csv_safe(v)) for v in r.values()])
        buf = io.BytesIO(); wb.save(buf); buf.seek(0)
        return StreamingResponse(buf, media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                                 headers={"Content-Disposition": f"attachment; filename={filename_base}.xlsx"})
    if kind == "pdf":
        from reportlab.lib.pagesizes import A4, landscape
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
        from reportlab.lib.styles import getSampleStyleSheet
        from reportlab.lib import colors
        buf = io.BytesIO()
        doc = SimpleDocTemplate(buf, pagesize=landscape(A4), leftMargin=24, rightMargin=24, topMargin=28, bottomMargin=28)
        styles = getSampleStyleSheet()
        els = [
            Paragraph(title, styles["Title"]),
            Paragraph(f"Generated: {datetime.now(timezone.utc).strftime('%Y-%m-%d %H:%M UTC')}  |  Rows: {len(clean_rows)}", styles["Normal"]),
            Spacer(1, 12),
        ]
        if clean_rows:
            header = list(clean_rows[0].keys())[:8]
            labels = [h.replace("_", " ").title() for h in header]
            data = [labels] + [[str(r.get(h, "") if r.get(h) is not None else "")[:36] for h in header] for r in clean_rows]
            t = Table(data, repeatRows=1)
            t.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#6d28d9")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 7.5),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f7f3ff")]),
                ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#d8cef5")),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]))
            els.append(t)
        else:
            els.append(Paragraph("No records found for the selected filter.", styles["Normal"]))
        doc.build(els); buf.seek(0)
        return StreamingResponse(buf, media_type="application/pdf",
                                 headers={"Content-Disposition": f"attachment; filename={filename_base}.pdf"})
    raise HTTPException(status_code=400, detail={"code": "BAD_FORMAT", "message": "format must be csv, xlsx or pdf"})

@router.get("/reports/students/export")
def export_students(format: str = "csv", course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        rows = _student_report_rows(conn, course_id)
    return _export_response(rows, format, "students-report", "Orynez Learn - Students Report")

@router.get("/reports/courses/export")
def export_courses(format: str = "csv", course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        rows = _course_report_rows(conn, course_id)
    return _export_response(rows, format, "courses-report", "Orynez Learn - Courses Report")

@router.get("/reports/enrollments/export")
def export_enrollments(format: str = "csv", course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        rows = _enrollment_report_rows(conn, course_id)
    return _export_response(rows, format, "enrollments-report", "Orynez Learn - Enrollments Report")

@router.get("/reports/assessments/export")
def export_assessments(format: str = "csv", course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        rows = _assessment_report_rows(conn, course_id)
    return _export_response(rows, format, "assessments-report", "Orynez Learn - Assessments Report")

@router.get("/reports/certificates/export")
def export_certificates(format: str = "csv", course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        rows = _certificate_report_rows(conn, course_id)
    return _export_response(rows, format, "certificates-report", "Orynez Learn - Certificates Report")

@router.get("/reports/inactive/export")
def export_inactive(format: str = "csv", course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        rows = _inactive_report_rows(conn, course_id)
    return _export_response(rows, format, "inactive-students-report", "Orynez Learn - Inactive & At-Risk Students")

@router.get("/reports/chapters/export")
def export_chapters(format: str = "csv", course_id: Optional[str] = None, user=Depends(require_admin)):
    with get_conn() as conn:
        rows = _chapter_report_rows(conn, course_id)
    return _export_response(rows, format, "chapters-report", "Orynez Learn - Chapter Completion Report")

@router.get("/reports/students/{student_id}")
def report_single_student(student_id: str, user=Depends(require_admin)):
    with get_conn() as conn:
        data = _student_detail_report(conn, student_id)
    if not data:
        _not_found("Student not found")
    return {"success": True, "data": data}

@router.get("/reports/students/{student_id}/export")
def export_single_student(student_id: str, format: str = "csv", user=Depends(require_admin)):
    with get_conn() as conn:
        data = _student_detail_report(conn, student_id)
    if not data:
        _not_found("Student not found")
    st = data["student"]
    sm = data["summary"]
    safe_slug = "".join(ch if ch.isalnum() or ch in ("-", "_") else "-" for ch in (st.get("username") or st.get("full_name") or "student").lower()).strip("-") or "student"
    filename_base = f"student-report-{safe_slug}"

    if format == "csv":
        buf = io.StringIO()
        w = csv.writer(buf)
        w.writerow(["Section", "Course", "Item", "Status / Result", "Progress / Score", "Date"])
        w.writerow(["Profile", st["full_name"], f"{st.get('username','')} | {st['email']}", st["status"], f"{sm['overall_progress_percent']}% ({sm['completed_episodes']}/{sm['total_episodes']} eps)", _fmt_dt(st.get("last_login_at")) or "Never"])
        for c in data["courses"]:
            w.writerow(["Course", c["course_title"], c["course_title"], c["enrollment_status"], f"{c['progress_percent']}% ({c['completed_episodes']}/{c['total_episodes']})", _fmt_dt(c.get("enrolled_at"))])
            for ch in c["chapters"]:
                w.writerow(["Chapter", c["course_title"], f"Ch {ch['chapter_number']}: {ch['title']}", "", f"{ch['progress_percent']}% ({ch['completed_episodes']}/{ch['total_episodes']})", ""])
        for ep in data["episodes"]:
            w.writerow(["Episode", ep["course_title"], f"Ch {ep['chapter_number']} Ep {ep['episode_number']}: {ep['episode_title']}", "Completed" if ep["is_completed"] else "Pending", f"{ep['watch_percent']}%", _fmt_dt(ep.get("completed_at") or ep.get("last_accessed_at"))])
        for a in data["assessments"]:
            w.writerow(["Assessment", a["course_title"] or "", a["assessment_title"], "Passed" if a["passed"] else "Failed", f"{a['score_percent']}% ({a['earned_points']}/{a['total_points']})", _fmt_dt(a.get("submitted_at"))])
        for ct in data["certificates"]:
            w.writerow(["Certificate", ct["course_title"], ct["certificate_id"], ct["status"], f"{ct['completion_percent']}%", _fmt_dt(ct.get("issued_at"))])
        return StreamingResponse(iter([buf.getvalue()]), media_type="text/csv",
                                 headers={"Content-Disposition": f"attachment; filename={filename_base}.csv"})

    if format == "xlsx":
        import openpyxl
        from openpyxl.styles import Font, PatternFill
        wb = openpyxl.Workbook()
        hdr_fill = PatternFill(start_color="6D28D9", end_color="6D28D9", fill_type="solid")
        hdr_font = Font(bold=True, color="FFFFFF")

        def add_sheet(ws, headers, rows):
            ws.append(headers)
            for cell in ws[1]:
                cell.font = hdr_font; cell.fill = hdr_fill
            for row in rows:
                ws.append([str(_csv_safe(v)) for v in row])

        ws0 = wb.active; ws0.title = "Summary"
        add_sheet(ws0, ["Metric", "Value"], [
            ["Student Name", st["full_name"]],
            ["Username", st.get("username", "")],
            ["Email", st["email"]],
            ["Phone", st.get("phone") or ""],
            ["Status", st["status"]],
            ["Registered", _fmt_dt(st.get("registered_at"))],
            ["Last Login", _fmt_dt(st.get("last_login_at")) or "Never"],
            ["Enrolled Courses", sm["enrolled_courses"]],
            ["Completed Courses", sm["completed_courses"]],
            ["Episodes Completed", f"{sm['completed_episodes']} / {sm['total_episodes']}"],
            ["Overall Progress", f"{sm['overall_progress_percent']}%"],
            ["Assessments Passed", f"{sm['assessments_passed']} / {sm['assessments_attempted']}"],
            ["Avg Assessment Score", f"{sm['avg_assessment_score']}%"],
            ["Certificates Earned", sm["certificates_earned"]],
            ["Notes / Bookmarks", f"{sm['notes_count']} / {sm['bookmarks_count']}"],
        ])
        ch_rows = []
        for c in data["courses"]:
            ch_rows.append([c["course_title"], "Course Total", c["enrollment_status"], f"{c['completed_episodes']}/{c['total_episodes']}", f"{c['progress_percent']}%", _fmt_dt(c.get("enrolled_at"))])
            for ch in c["chapters"]:
                ch_rows.append([c["course_title"], f"Ch {ch['chapter_number']}: {ch['title']}", "", f"{ch['completed_episodes']}/{ch['total_episodes']}", f"{ch['progress_percent']}%", ""])
        add_sheet(wb.create_sheet("Courses & Chapters"), ["Course", "Chapter", "Status", "Episodes", "Progress", "Enrolled"], ch_rows)
        add_sheet(wb.create_sheet("Episodes"), ["Course", "Chapter", "Episode", "Status", "Watch %", "Last Accessed"],
                  [[e["course_title"], f"Ch {e['chapter_number']}: {e['chapter_title']}", f"Ep {e['episode_number']}: {e['episode_title']}", "Completed" if e["is_completed"] else "Pending", f"{e['watch_percent']}%", _fmt_dt(e.get("completed_at") or e.get("last_accessed_at"))] for e in data["episodes"]])
        add_sheet(wb.create_sheet("Assessments"), ["Course", "Assessment", "Attempt", "Score %", "Points", "Result", "Submitted"],
                  [[a["course_title"] or "", a["assessment_title"], a["attempt_number"], f"{a['score_percent']}%", f"{a['earned_points']}/{a['total_points']}", "Passed" if a["passed"] else "Failed", _fmt_dt(a.get("submitted_at"))] for a in data["assessments"]])
        add_sheet(wb.create_sheet("Certificates"), ["Certificate ID", "Course", "Completion %", "Status", "Issued"],
                  [[ct["certificate_id"], ct["course_title"], f"{ct['completion_percent']}%", ct["status"], _fmt_dt(ct.get("issued_at"))] for ct in data["certificates"]])
        buf = io.BytesIO(); wb.save(buf); buf.seek(0)
        return StreamingResponse(buf, media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                                 headers={"Content-Disposition": f"attachment; filename={filename_base}.xlsx"})

    if format == "pdf":
        from reportlab.lib.pagesizes import A4, landscape
        from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
        from reportlab.lib.styles import getSampleStyleSheet
        from reportlab.lib import colors
        buf = io.BytesIO()
        doc = SimpleDocTemplate(buf, pagesize=landscape(A4), leftMargin=24, rightMargin=24, topMargin=28, bottomMargin=28)
        styles = getSampleStyleSheet()
        def styled_table(rows_data, bg="#6d28d9"):
            t = Table(rows_data, repeatRows=1)
            t.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor(bg)),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 7.5),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#f7f3ff")]),
                ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#d8cef5")),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]))
            return t

        els = [
            Paragraph(f"Student Progress Report — {st['full_name']}", styles["Title"]),
            Paragraph(f"Username: {st.get('username','-')}  |  Email: {st['email']}  |  Status: {st['status']}  |  Last Login: {_fmt_dt(st.get('last_login_at')) or 'Never'}", styles["Normal"]),
            Spacer(1, 10),
            styled_table([
                ["Enrolled Courses", "Completed Courses", "Episodes Done", "Overall Progress", "Quizzes Passed", "Avg Quiz Score", "Certificates"],
                [sm["enrolled_courses"], sm["completed_courses"], f"{sm['completed_episodes']}/{sm['total_episodes']}", f"{sm['overall_progress_percent']}%", f"{sm['assessments_passed']}/{sm['assessments_attempted']}", f"{sm['avg_assessment_score']}%", sm["certificates_earned"]],
            ]),
            Spacer(1, 14),
            Paragraph("Course Progress", styles["Heading2"]),
        ]
        if data["courses"]:
            els.append(styled_table(
                [["Course", "Status", "Episodes", "Progress", "Enrolled"]] +
                [[c["course_title"][:45], c["enrollment_status"], f"{c['completed_episodes']}/{c['total_episodes']}", f"{c['progress_percent']}%", _fmt_dt(c.get("enrolled_at"))] for c in data["courses"]]
            ))
        else:
            els.append(Paragraph("No enrolled courses.", styles["Normal"]))
        els.extend([Spacer(1, 12), Paragraph("Assessment Attempts", styles["Heading2"])])
        if data["assessments"]:
            els.append(styled_table(
                [["Course", "Assessment", "Attempt", "Score", "Result", "Submitted"]] +
                [[(a["course_title"] or "")[:30], a["assessment_title"][:35], a["attempt_number"], f"{a['score_percent']}%", "Passed" if a["passed"] else "Failed", _fmt_dt(a.get("submitted_at"))] for a in data["assessments"]]
            ))
        else:
            els.append(Paragraph("No assessment attempts yet.", styles["Normal"]))
        els.extend([Spacer(1, 12), Paragraph("Certificates", styles["Heading2"])])
        if data["certificates"]:
            els.append(styled_table(
                [["Certificate ID", "Course", "Completion", "Status", "Issued"]] +
                [[ct["certificate_id"], ct["course_title"][:40], f"{ct['completion_percent']}%", ct["status"], _fmt_dt(ct.get("issued_at"))] for ct in data["certificates"]]
            ))
        else:
            els.append(Paragraph("No certificates issued yet.", styles["Normal"]))
        doc.build(els); buf.seek(0)
        return StreamingResponse(buf, media_type="application/pdf",
                                 headers={"Content-Disposition": f"attachment; filename={filename_base}.pdf"})

    raise HTTPException(status_code=400, detail={"code": "BAD_FORMAT", "message": "format must be csv, xlsx or pdf"})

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
