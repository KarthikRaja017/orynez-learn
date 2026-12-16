from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel
from typing import Optional
from ..db import conn_ctx, get_conn
from ..deps import get_current_user, require_student, require_enrollment, progress_math
from ..drive import preview_url, download_url, stream_private_video_design
from .admin import _course_progress, _notify, issue_certificate_for

router = APIRouter(prefix="/api/student", tags=["student"])

def _not_found(msg="Not found"):
    raise HTTPException(status_code=404, detail={"code": "NOT_FOUND", "message": msg})

def _enrolled_course_ids(conn, student_id):
    return {str(r["course_id"]) for r in conn.execute(
        "SELECT course_id FROM course_enrollments WHERE student_id=%s AND status IN ('active','completed')", (student_id,)).fetchall()}

@router.get("/dashboard")
def student_dashboard(user=Depends(require_student)):
    with get_conn() as conn:
        enr = conn.execute(
            "SELECT e.*, c.title, c.subtitle, c.thumbnail_url, c.banner_url, c.instructor_name, c.difficulty, "
            "(SELECT COUNT(*) FROM course_chapters WHERE course_id=c.id) AS chapter_count, "
            "(SELECT COUNT(*) FROM course_episodes WHERE course_id=c.id AND is_published=TRUE) AS episode_count "
            "FROM course_enrollments e JOIN courses c ON c.id=e.course_id "
            "WHERE e.student_id=%s AND e.status IN ('active','completed') ORDER BY e.enrolled_at DESC", (user["id"],)).fetchall()
        courses = []
        total_done = 0
        for e in enr:
            d = dict(e)
            pct, done, total = _course_progress(conn, str(e["course_id"]), str(user["id"]))
            d["progress_percent"] = pct; d["completed_episodes"] = done; d["total_episodes"] = total
            total_done += done
            # last watched episode
            last = conn.execute(
                "SELECT episode_id FROM episode_progress WHERE student_id=%s AND course_id=%s ORDER BY last_accessed_at DESC LIMIT 1",
                (user["id"], e["course_id"])).fetchone()
            d["last_episode_id"] = str(last["episode_id"]) if last else None
            courses.append(d)
        completed_courses = sum(1 for c in courses if c["progress_percent"] >= 100 and c["total_episodes"] > 0)
        activity = [dict(r) for r in conn.execute(
            "SELECT * FROM learning_activity WHERE student_id=%s ORDER BY created_at DESC LIMIT 10", (user["id"],)).fetchall()]
        notifs = conn.execute("SELECT COUNT(*) c FROM notifications WHERE user_id=%s AND is_read=FALSE", (user["id"],)).fetchone()["c"]
        announcements = [dict(r) for r in conn.execute(
            "SELECT * FROM announcements WHERE is_active=TRUE AND (scope='platform' OR course_id IN "
            "(SELECT course_id FROM course_enrollments WHERE student_id=%s AND status IN ('active','completed'))) ORDER BY created_at DESC LIMIT 5",
            (user["id"],)).fetchall()]
        recommended = []
        enrolled_ids = {str(e["course_id"]) for e in enr}
        for c in conn.execute(
            "SELECT c.*, (SELECT COUNT(*) FROM course_episodes WHERE course_id=c.id AND is_published=TRUE) AS episode_count "
            "FROM courses c WHERE c.status='Published' AND c.visibility='public' ORDER BY c.created_at DESC LIMIT 6").fetchall():
            if str(c["id"]) not in enrolled_ids:
                recommended.append(dict(c))
    return {"success": True, "data": {
        "user": {"full_name": user["full_name"], "email": user["email"]},
        "total_courses": len(courses), "completed_courses": completed_courses,
        "in_progress_courses": len(courses) - completed_courses,
        "completed_episodes": total_done,
        "overall_progress": progress_math(sum(c["completed_episodes"] for c in courses),
                                         sum(c["total_episodes"] for c in courses)),
        "courses": courses, "recent_activity": activity,
        "unread_notifications": notifs, "announcements": announcements,
        "recommended_courses": recommended}}

@router.get("/courses")
def my_courses(q: Optional[str] = None, user=Depends(require_student)):
    with get_conn() as conn:
        rows = conn.execute(
            "SELECT e.*, c.title, c.subtitle, c.thumbnail_url, c.banner_url, c.instructor_name, c.difficulty, c.description, "
            "(SELECT COUNT(*) FROM course_chapters WHERE course_id=c.id) AS chapter_count, "
            "(SELECT COUNT(*) FROM course_episodes WHERE course_id=c.id AND is_published=TRUE) AS episode_count "
            "FROM course_enrollments e JOIN courses c ON c.id=e.course_id WHERE e.student_id=%s AND e.status IN ('active','completed') "
            "ORDER BY e.enrolled_at DESC", (user["id"],)).fetchall()
        out = []
        for e in rows:
            d = dict(e)
            if q and q.lower() not in d["title"].lower():
                continue
            pct, done, total = _course_progress(conn, str(e["course_id"]), str(user["id"]))
            d["progress_percent"] = pct; d["completed_episodes"] = done; d["total_episodes"] = total
            out.append(d)
    return {"success": True, "data": out}

@router.get("/courses/{course_id}")
def learning_page(course_id: str, user=Depends(require_student)):
    require_enrollment(user, course_id)
    with get_conn() as conn:
        course = conn.execute(
            "SELECT c.*, cc.name AS category_name FROM courses c LEFT JOIN course_categories cc ON cc.id=c.category_id WHERE c.id=%s",
            (course_id,)).fetchone()
        if not course:
            _not_found("Course not found")
        data = dict(course)
        pct, done, total = _course_progress(conn, course_id, str(user["id"]))
        data["progress_percent"] = pct; data["completed_episodes"] = done; data["total_episodes"] = total
        chapters = []
        for ch in conn.execute("SELECT * FROM course_chapters WHERE course_id=%s AND is_published=TRUE ORDER BY chapter_number", (course_id,)).fetchall():
            cd = dict(ch)
            eps = []
            for ep in conn.execute("SELECT * FROM course_episodes WHERE chapter_id=%s AND is_published=TRUE ORDER BY episode_number", (ch["id"],)).fetchall():
                ed = dict(ep)
                ed["preview_url"] = preview_url(ed["drive_file_id"]) if ed.get("drive_file_id") else None
                prog = conn.execute("SELECT * FROM episode_progress WHERE student_id=%s AND episode_id=%s",
                                    (user["id"], ep["id"])).fetchone()
                ed["is_completed"] = bool(prog and prog["is_completed"])
                ed["last_position_seconds"] = prog["last_position_seconds"] if prog else 0
                eps.append(ed)
            cd["episodes"] = eps
            cd["completed_episodes"] = sum(1 for e in eps if e["is_completed"])
            chapters.append(cd)
        data["chapters"] = chapters
        data["assessments"] = [dict(r) for r in conn.execute(
            "SELECT id, title, description, passing_percent, time_limit_minutes, max_attempts FROM assessments "
            "WHERE course_id=%s AND is_published=TRUE ORDER BY created_at", (course_id,)).fetchall()]
    return {"success": True, "data": data}

@router.get("/episodes/{episode_id}")
def episode_detail(episode_id: str, user=Depends(require_student)):
    with get_conn() as conn:
        ep = conn.execute("SELECT * FROM course_episodes WHERE id=%s", (episode_id,)).fetchone()
        if not ep:
            _not_found("Episode not found")
        course_id = str(ep["course_id"])
        if not ep["is_preview"]:
            require_enrollment(user, course_id)
        data = dict(ep)
        data["preview_url"] = preview_url(ep["drive_file_id"]) if ep.get("drive_file_id") else None
        data["download_url"] = download_url(ep["drive_file_id"]) if ep.get("drive_file_id") else None
        prog = conn.execute("SELECT * FROM episode_progress WHERE student_id=%s AND episode_id=%s",
                            (user["id"], episode_id)).fetchone()
        data["progress"] = dict(prog) if prog else {"is_completed": False, "last_position_seconds": 0}
        # curriculum sidebar: prev/next + all episodes in order
        all_eps = conn.execute(
            "SELECT e.id, e.title, e.episode_number, e.chapter_id, ch.chapter_number FROM course_episodes e "
            "JOIN course_chapters ch ON ch.id=e.chapter_id WHERE e.course_id=%s AND e.is_published=TRUE "
            "ORDER BY ch.chapter_number, e.episode_number", (course_id,)).fetchall()
        ids = [str(r["id"]) for r in all_eps]
        idx = ids.index(episode_id) if episode_id in ids else -1
        data["prev_episode_id"] = ids[idx - 1] if idx > 0 else None
        data["next_episode_id"] = ids[idx + 1] if 0 <= idx < len(ids) - 1 else None
        data["curriculum"] = [dict(r) for r in all_eps]
        data["notes"] = [dict(r) for r in conn.execute(
            "SELECT * FROM episode_notes WHERE student_id=%s AND episode_id=%s ORDER BY created_at DESC", (user["id"], episode_id)).fetchall()]
        data["bookmarks"] = [dict(r) for r in conn.execute(
            "SELECT * FROM episode_bookmarks WHERE student_id=%s AND episode_id=%s ORDER BY timestamp_seconds", (user["id"], episode_id)).fetchall()]
    return {"success": True, "data": data}

class ProgressIn(BaseModel):
    episode_id: str
    position_seconds: int = 0
    duration_seconds: int = 0

@router.post("/progress")
def save_progress(body: ProgressIn, user=Depends(require_student)):
    """Upsert progress — UNIQUE (student_id, episode_id) guarantees no duplicate records."""
    with conn_ctx() as conn:
        ep = conn.execute("SELECT course_id FROM course_episodes WHERE id=%s", (body.episode_id,)).fetchone()
        if not ep:
            _not_found("Episode not found")
        require_enrollment(user, str(ep["course_id"]))
        conn.execute(
            "INSERT INTO episode_progress (student_id, episode_id, course_id, last_position_seconds, duration_seconds, last_accessed_at) "
            "VALUES (%s,%s,%s,%s,%s,now()) ON CONFLICT (student_id, episode_id) DO UPDATE SET "
            "last_position_seconds=EXCLUDED.last_position_seconds, duration_seconds=EXCLUDED.duration_seconds, "
            "last_accessed_at=now(), updated_at=now()",
            (user["id"], body.episode_id, ep["course_id"], body.position_seconds, body.duration_seconds))
        conn.execute(
            "INSERT INTO learning_activity (student_id, course_id, episode_id, activity_type, description) "
            "VALUES (%s,%s,%s,'watch','Resumed watching')", (user["id"], ep["course_id"], body.episode_id))
    return {"success": True, "data": {"message": "Progress saved"}}

@router.post("/episodes/{episode_id}/complete")
def mark_complete(episode_id: str, user=Depends(require_student)):
    """Explicit manual completion — opening a video never marks it complete."""
    with conn_ctx() as conn:
        ep = conn.execute("SELECT course_id, title FROM course_episodes WHERE id=%s", (episode_id,)).fetchone()
        if not ep:
            _not_found("Episode not found")
        require_enrollment(user, str(ep["course_id"]))
        conn.execute(
            "INSERT INTO episode_progress (student_id, episode_id, course_id, is_completed, completed_at, last_accessed_at) "
            "VALUES (%s,%s,%s,TRUE,now(),now()) ON CONFLICT (student_id, episode_id) DO UPDATE SET "
            "is_completed=TRUE, completed_at=now(), last_accessed_at=now(), updated_at=now()",
            (user["id"], episode_id, ep["course_id"]))
        conn.execute(
            "INSERT INTO learning_activity (student_id, course_id, episode_id, activity_type, description) "
            "VALUES (%s,%s,%s,'complete',%s)", (user["id"], ep["course_id"], episode_id, f"Completed '{ep['title']}'"))
        pct, done, total = _course_progress(conn, str(ep["course_id"]), str(user["id"]))
        cert = None
        if total > 0 and done == total:
            conn.execute("UPDATE course_enrollments SET status='completed', completed_at=now() WHERE student_id=%s AND course_id=%s",
                         (user["id"], ep["course_id"]))
            _notify(conn, user["id"], "course_completion", "Course completed",
                    "You have completed the course.", course_id=str(ep["course_id"]))
            cert = issue_certificate_for(conn, str(user["id"]), str(ep["course_id"]))
    return {"success": True, "data": {"progress_percent": pct, "completed_episodes": done,
                                       "total_episodes": total, "certificate": cert}}

# ---------------- Notes & bookmarks ----------------
class NoteIn(BaseModel):
    episode_id: str; content: str; timestamp_seconds: Optional[int] = None

@router.get("/notes")
def list_notes(user=Depends(require_student)):
    with get_conn() as conn:
        rows = [dict(r) for r in conn.execute(
            "SELECT n.*, e.title AS episode_title, c.title AS course_title FROM episode_notes n "
            "JOIN course_episodes e ON e.id=n.episode_id JOIN courses c ON c.id=n.course_id "
            "WHERE n.student_id=%s ORDER BY n.created_at DESC", (user["id"],)).fetchall()]
    return {"success": True, "data": rows}

@router.post("/notes")
def add_note(body: NoteIn, user=Depends(require_student)):
    with conn_ctx() as conn:
        ep = conn.execute("SELECT course_id FROM course_episodes WHERE id=%s", (body.episode_id,)).fetchone()
        if not ep:
            _not_found("Episode not found")
        require_enrollment(user, str(ep["course_id"]))
        row = conn.execute(
            "INSERT INTO episode_notes (student_id, episode_id, course_id, content, timestamp_seconds) VALUES (%s,%s,%s,%s,%s) RETURNING *",
            (user["id"], body.episode_id, ep["course_id"], body.content, body.timestamp_seconds)).fetchone()
    return {"success": True, "data": dict(row)}

@router.put("/notes/{note_id}")
def edit_note(note_id: str, body: NoteIn, user=Depends(require_student)):
    with conn_ctx() as conn:
        row = conn.execute("UPDATE episode_notes SET content=%s, timestamp_seconds=%s, updated_at=now() WHERE id=%s AND student_id=%s RETURNING *",
                           (body.content, body.timestamp_seconds, note_id, user["id"])).fetchone()
        if not row:
            _not_found("Note not found")
    return {"success": True, "data": dict(row)}

@router.delete("/notes/{note_id}")
def delete_note(note_id: str, user=Depends(require_student)):
    with conn_ctx() as conn:
        conn.execute("DELETE FROM episode_notes WHERE id=%s AND student_id=%s", (note_id, user["id"]))
    return {"success": True, "data": {"message": "Note deleted"}}

class BookmarkIn(BaseModel):
    episode_id: str; timestamp_seconds: Optional[int] = 0; note: Optional[str] = None

@router.get("/bookmarks")
def list_bookmarks(user=Depends(require_student)):
    with get_conn() as conn:
        rows = [dict(r) for r in conn.execute(
            "SELECT b.*, e.title AS episode_title, c.title AS course_title FROM episode_bookmarks b "
            "JOIN course_episodes e ON e.id=b.episode_id JOIN courses c ON c.id=b.course_id "
            "WHERE b.student_id=%s ORDER BY b.created_at DESC", (user["id"],)).fetchall()]
    return {"success": True, "data": rows}

@router.post("/bookmarks")
def add_bookmark(body: BookmarkIn, user=Depends(require_student)):
    with conn_ctx() as conn:
        ep = conn.execute("SELECT course_id FROM course_episodes WHERE id=%s", (body.episode_id,)).fetchone()
        if not ep:
            _not_found("Episode not found")
        require_enrollment(user, str(ep["course_id"]))
        row = conn.execute(
            "INSERT INTO episode_bookmarks (student_id, episode_id, course_id, timestamp_seconds, note) VALUES (%s,%s,%s,%s,%s) "
            "ON CONFLICT (student_id, episode_id, timestamp_seconds) DO NOTHING RETURNING *",
            (user["id"], body.episode_id, ep["course_id"], body.timestamp_seconds, body.note)).fetchone()
    return {"success": True, "data": dict(row) if row else {"message": "Bookmark already exists"}}

@router.delete("/bookmarks/{bookmark_id}")
def delete_bookmark(bookmark_id: str, user=Depends(require_student)):
    with conn_ctx() as conn:
        conn.execute("DELETE FROM episode_bookmarks WHERE id=%s AND student_id=%s", (bookmark_id, user["id"]))
    return {"success": True, "data": {"message": "Bookmark deleted"}}

# ---------------- Assessments (student) ----------------
@router.get("/assessments/{assessment_id}")
def get_assessment_for_student(assessment_id: str, user=Depends(require_student)):
    with get_conn() as conn:
        a = conn.execute("SELECT * FROM assessments WHERE id=%s AND is_published=TRUE", (assessment_id,)).fetchone()
        if not a:
            _not_found("Assessment not found")
        if a["course_id"]:
            require_enrollment(user, str(a["course_id"]))
        data = {k: v for k, v in dict(a).items()}
        data["questions"] = []
        for q in conn.execute("SELECT id, question_text, question_order, points FROM assessment_questions WHERE assessment_id=%s ORDER BY question_order", (assessment_id,)).fetchall():
            qd = dict(q)
            qd["options"] = [dict(o) for o in conn.execute(
                "SELECT id, option_text, option_order FROM assessment_options WHERE question_id=%s ORDER BY option_order", (q["id"],)).fetchall()]
            data["questions"].append(qd)
        data["attempts"] = [dict(r) for r in conn.execute(
            "SELECT * FROM assessment_attempts WHERE assessment_id=%s AND student_id=%s ORDER BY attempt_number DESC",
            (assessment_id, user["id"])).fetchall()]
    return {"success": True, "data": data}

class AttemptIn(BaseModel):
    answers: list  # [{question_id, selected_option_id}]

@router.post("/assessments/{assessment_id}/attempt")
def submit_attempt(assessment_id: str, body: AttemptIn, user=Depends(require_student)):
    with conn_ctx() as conn:
        a = conn.execute("SELECT * FROM assessments WHERE id=%s AND is_published=TRUE", (assessment_id,)).fetchone()
        if not a:
            _not_found("Assessment not found")
        if a["course_id"]:
            require_enrollment(user, str(a["course_id"]))
        prev = conn.execute("SELECT COUNT(*) c FROM assessment_attempts WHERE assessment_id=%s AND student_id=%s",
                            (assessment_id, user["id"])).fetchone()["c"]
        if a["max_attempts"] and prev >= a["max_attempts"]:
            raise HTTPException(status_code=400, detail={"code": "MAX_ATTEMPTS", "message": "Maximum attempts reached"})
        questions = conn.execute("SELECT * FROM assessment_questions WHERE assessment_id=%s", (assessment_id,)).fetchall()
        total_points = sum(q["points"] for q in questions)
        earned = 0
        attempt = conn.execute(
            "INSERT INTO assessment_attempts (assessment_id, student_id, attempt_number, total_points) VALUES (%s,%s,%s,%s) RETURNING id",
            (assessment_id, user["id"], prev + 1, total_points)).fetchone()
        for ans in body.answers:
            opt = conn.execute("SELECT is_correct, question_id FROM assessment_options WHERE id=%s", (ans.get("selected_option_id"),)).fetchone()
            correct = bool(opt and opt["is_correct"])
            q = next((x for x in questions if str(x["id"]) == str(ans.get("question_id"))), None)
            if q and correct:
                earned += q["points"]
            conn.execute(
                "INSERT INTO assessment_answers (attempt_id, question_id, selected_option_id, is_correct) VALUES (%s,%s,%s,%s)",
                (attempt["id"], ans.get("question_id"), ans.get("selected_option_id"), correct))
        score = round(earned / total_points * 100, 2) if total_points else 0
        passed = score >= a["passing_percent"]
        conn.execute(
            "UPDATE assessment_attempts SET score_percent=%s, earned_points=%s, passed=%s, completed_at=now() WHERE id=%s",
            (score, earned, passed, attempt["id"]))
        conn.execute(
            "INSERT INTO learning_activity (student_id, course_id, activity_type, description) VALUES (%s,%s,'assessment',%s)",
            (user["id"], a["course_id"], f"Attempted '{a['title']}': {score}% ({'Passed' if passed else 'Not passed'})"))
    return {"success": True, "data": {"score_percent": score, "earned_points": earned, "total_points": total_points,
                                       "passed": passed, "attempt_number": prev + 1}}

# ---------------- Certificates / notifications (student) ----------------
@router.get("/certificates")
def my_certificates(user=Depends(require_student)):
    with get_conn() as conn:
        rows = [dict(r) for r in conn.execute("SELECT * FROM certificates WHERE student_id=%s ORDER BY issued_at DESC", (user["id"],)).fetchall()]
    return {"success": True, "data": rows}

@router.post("/certificates/issue/{course_id}")
def request_certificate(course_id: str, user=Depends(require_student)):
    require_enrollment(user, course_id)
    with conn_ctx() as conn:
        cert = issue_certificate_for(conn, str(user["id"]), course_id)
        if not cert:
            raise HTTPException(status_code=400, detail={"code": "REQUIREMENTS_NOT_MET",
                                "message": "Complete the required course progress first"})
    return {"success": True, "data": cert}

@router.get("/notifications")
def my_notifications(user=Depends(require_student)):
    with get_conn() as conn:
        rows = [dict(r) for r in conn.execute(
            "SELECT * FROM notifications WHERE user_id=%s ORDER BY created_at DESC LIMIT 50", (user["id"],)).fetchall()]
    return {"success": True, "data": rows}

@router.post("/notifications/{notification_id}/read")
def mark_notification_read(notification_id: str, user=Depends(require_student)):
    with conn_ctx() as conn:
        conn.execute("UPDATE notifications SET is_read=TRUE WHERE id=%s AND user_id=%s", (notification_id, user["id"]))
    return {"success": True, "data": {"message": "Marked as read"}}

@router.get("/search")
def student_search(q: str, user=Depends(require_student)):
    like = f"%{q}%"
    with get_conn() as conn:
        ids = _enrolled_course_ids(conn, str(user["id"]))
        rows = [dict(r) for r in conn.execute(
            "SELECT e.id, e.title, e.course_id FROM course_episodes e JOIN courses c ON c.id=e.course_id "
            "WHERE e.title ILIKE %s", (like,)).fetchall()]
        rows = [r for r in rows if str(r["course_id"]) in ids]
        courses = [dict(r) for r in conn.execute(
            "SELECT c.id, c.title FROM courses c JOIN course_enrollments en ON en.course_id=c.id "
            "WHERE en.student_id=%s AND en.status IN ('active','completed') AND c.title ILIKE %s", (user["id"], like)).fetchall()]
    return {"success": True, "data": {"courses": courses, "episodes": rows}}

# ---------------- Drive streaming skeleton ----------------
@router.get("/drive/stream/{episode_id}")
def drive_stream(episode_id: str, user=Depends(require_student)):
    """Authenticated streaming endpoint skeleton for private Drive videos.
    v1 returns 501 with the design — see docs/google-drive-setup.md §7.
    Enrollment is still enforced before revealing anything."""
    with get_conn() as conn:
        ep = conn.execute("SELECT course_id FROM course_episodes WHERE id=%s", (episode_id,)).fetchone()
        if not ep:
            _not_found("Episode not found")
    require_enrollment(user, str(ep["course_id"]))
    raise HTTPException(status_code=501, detail={"code": "NOT_IMPLEMENTED", **stream_private_video_design()})
