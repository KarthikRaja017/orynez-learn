import os

from fastapi import APIRouter, Depends, HTTPException, Query, Request
from fastapi.responses import StreamingResponse
from fastapi.security import HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import Optional
from ..db import conn_ctx, get_conn, has_column, has_table
from ..deps import get_current_user, require_student, require_enrollment, progress_math
from ..drive import (
    MAX_CHUNK_BYTES, DriveStreamError, cap_range_header, content_type_for,
    download_url, is_local_source, iter_file_range, iter_response_body,
    make_playback_token, open_drive_media, parse_range_header, playback_mode,
    preview_url, resolve_local_path, verify_playback_token,
)
from .admin import _course_progress, _notify, issue_certificate_for

router = APIRouter(prefix="/api/student", tags=["student"])
# Mounted at the root in main.py so the player URL is /api/drive/stream/...
drive_router = APIRouter(tags=["drive"])

AUTO_COMPLETE_PERCENT = 90.0
RESUME_MIN_SECONDS = 5


def _progress_payload(prog, episode_duration=0):
    """Normalised progress for the player / dashboard.

    ``resume_seconds`` is where playback should restart: 0 for a finished
    or barely-started lesson, otherwise the saved position."""
    if not prog:
        return {"is_completed": False, "progress_seconds": 0,
                "last_position_seconds": 0,
                "duration_seconds": int(episode_duration or 0),
                "percent": 0.0, "resume_seconds": 0}
    p = dict(prog)
    position = max(int(p.get("progress_seconds") or 0),
                   int(p.get("last_position_seconds") or 0))
    duration = int(p.get("duration_seconds") or 0) or int(episode_duration or 0)
    completed = bool(p.get("is_completed"))
    percent = round(min(100.0, position / duration * 100), 2) if duration > 0 else 0.0
    resume = 0
    if not completed and position >= RESUME_MIN_SECONDS:
        resume = position if duration <= 0 or position < duration - 2 else 0
    return {"is_completed": completed, "progress_seconds": position,
            "last_position_seconds": position, "duration_seconds": duration,
            "percent": percent, "resume_seconds": resume,
            "last_accessed_at": p.get("last_accessed_at")}


def _load_user(user_id):
    """User row + roles by id (for playback-token requests, which have no
    Authorization header). Mirrors deps.get_current_user's shape."""
    with get_conn() as conn:
        u = conn.execute("SELECT * FROM users WHERE id=%s AND is_active=TRUE",
                         (user_id,)).fetchone()
        if not u:
            return None
        u = dict(u)
        u["roles"] = [r["name"] for r in conn.execute(
            "SELECT r.name FROM roles r JOIN user_roles ur ON ur.role_id=r.id "
            "WHERE ur.user_id=%s", (u["id"],))]
    return u


def _playback_fields(user, ep):
    """Player wiring for an episode row: stream URL (with playback token)
    when the backend can proxy bytes, Drive preview embed otherwise."""
    fid = ep.get("drive_file_id")
    mode = playback_mode(fid)
    token = make_playback_token(user["id"], ep["id"]) if mode else None
    return {
        "playback_mode": mode,
        "stream_url": (f"/api/drive/stream/{ep['id']}?token={token}"
                       if mode == "stream" else None),
        "playback_token": token,
        "preview_url": (preview_url(fid)
                        if fid and not is_local_source(fid) else None),
        "download_url": (download_url(fid)
                         if fid and not is_local_source(fid) else None),
    }

def _not_found(msg="Not found"):
    raise HTTPException(status_code=404, detail={"code": "NOT_FOUND", "message": msg})

def _viewer(user):
    """Who is looking: admins browsing student screens are in preview mode
    (student-only actions hidden in the UI, no Drive-upload controls)."""
    roles = user.get("roles") or []
    admin = bool({"SUPER_ADMIN", "ADMIN"} & set(roles))
    return {"roles": roles, "is_admin": admin, "admin_preview": admin}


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
        # Continue Watching: started-but-unfinished episodes, latest first.
        continue_watching = []
        # Pre-006 databases have no progress_seconds column: fall back to
        # last_position_seconds instead of 500ing (run the sync SQL to fix).
        pos_expr = ("GREATEST(p.progress_seconds, p.last_position_seconds)"
                    if has_column(conn, "episode_progress", "progress_seconds")
                    else "p.last_position_seconds")
        for r in conn.execute(
            "SELECT p.episode_id, p.course_id, " + pos_expr + " AS progress_seconds, "
            "p.last_position_seconds, p.duration_seconds AS progress_duration, "
            "p.last_accessed_at, e.title AS episode_title, "
            "e.duration_seconds AS episode_duration, e.thumbnail_url, "
            "c.title AS course_title, c.thumbnail_url AS course_thumbnail_url "
            "FROM episode_progress p "
            "JOIN course_episodes e ON e.id=p.episode_id AND e.is_published=TRUE "
            "JOIN courses c ON c.id=p.course_id "
            "JOIN course_enrollments en ON en.course_id=p.course_id "
            "AND en.student_id=p.student_id AND en.status IN ('active','completed') "
            "WHERE p.student_id=%s AND p.is_completed=FALSE "
            "AND " + pos_expr + " >= %s "
            "ORDER BY p.last_accessed_at DESC LIMIT 8",
            (user["id"], RESUME_MIN_SECONDS)).fetchall():
            d = dict(r)
            position = max(int(d.pop("progress_seconds") or 0),
                           int(d.pop("last_position_seconds") or 0))
            duration = int(d.pop("progress_duration") or 0) or int(d.pop("episode_duration") or 0)
            d["progress_seconds"] = position
            d["resume_seconds"] = position
            d["duration_seconds"] = duration
            d["percent"] = round(min(100.0, position / duration * 100), 2) if duration > 0 else 0.0
            d["thumbnail_url"] = d.get("thumbnail_url") or d.pop("course_thumbnail_url", None)
            continue_watching.append(d)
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
        "courses": courses, "continue_watching": continue_watching,
        "recent_activity": activity,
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
                ed.update(_playback_fields(user, ed))
                prog = conn.execute("SELECT * FROM episode_progress WHERE student_id=%s AND episode_id=%s",
                                    (user["id"], ep["id"])).fetchone()
                payload = _progress_payload(prog, ed.get("duration_seconds"))
                ed["is_completed"] = payload["is_completed"]
                ed["last_position_seconds"] = payload["progress_seconds"]
                ed["progress_seconds"] = payload["progress_seconds"]
                ed["progress_percent"] = payload["percent"]
                ed["resume_seconds"] = payload["resume_seconds"]
                eps.append(ed)
            cd["episodes"] = eps
            cd["completed_episodes"] = sum(1 for e in eps if e["is_completed"])
            chapters.append(cd)
        data["chapters"] = chapters
        data["viewer"] = _viewer(user)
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
        data.update(_playback_fields(user, data))
        prog = conn.execute("SELECT * FROM episode_progress WHERE student_id=%s AND episode_id=%s",
                            (user["id"], episode_id)).fetchone()
        data["progress"] = _progress_payload(prog, ep.get("duration_seconds"))
        data["resume_seconds"] = data["progress"]["resume_seconds"]
        # curriculum sidebar: prev/next + all episodes in order, with the
        # student's per-episode progress for the playlist
        pos_expr = ("GREATEST(COALESCE(p.progress_seconds,0), COALESCE(p.last_position_seconds,0))"
                    if has_column(conn, "episode_progress", "progress_seconds")
                    else "COALESCE(p.last_position_seconds,0)")
        all_eps = conn.execute(
            "SELECT e.id, e.title, e.episode_number, e.chapter_id, "
            "e.duration_seconds, ch.chapter_number, ch.title AS chapter_title, "
            "COALESCE(p.is_completed, FALSE) AS is_completed, "
            + pos_expr + " AS progress_seconds, "
            "COALESCE(p.duration_seconds, 0) AS progress_duration "
            "FROM course_episodes e "
            "JOIN course_chapters ch ON ch.id=e.chapter_id "
            "LEFT JOIN episode_progress p ON p.episode_id=e.id AND p.student_id=%s "
            "WHERE e.course_id=%s AND e.is_published=TRUE "
            "ORDER BY ch.chapter_number, e.episode_number",
            (user["id"], course_id)).fetchall()
        ids = [str(r["id"]) for r in all_eps]
        idx = ids.index(episode_id) if episode_id in ids else -1
        data["prev_episode_id"] = ids[idx - 1] if idx > 0 else None
        data["next_episode_id"] = ids[idx + 1] if 0 <= idx < len(ids) - 1 else None
        curriculum = []
        for r in all_eps:
            item = dict(r)
            duration = int(item.pop("progress_duration") or 0) or int(item.get("duration_seconds") or 0)
            position = int(item.get("progress_seconds") or 0)
            item["percent"] = round(min(100.0, position / duration * 100), 2) if duration > 0 else 0.0
            item["resume_seconds"] = (position if not item["is_completed"]
                                      and position >= RESUME_MIN_SECONDS else 0)
            curriculum.append(item)
        data["curriculum"] = curriculum
        data["viewer"] = _viewer(user)
        data["notes"] = [dict(r) for r in conn.execute(
            "SELECT * FROM episode_notes WHERE student_id=%s AND episode_id=%s ORDER BY created_at DESC", (user["id"], episode_id)).fetchall()]
        data["bookmarks"] = [dict(r) for r in conn.execute(
            "SELECT * FROM episode_bookmarks WHERE student_id=%s AND episode_id=%s ORDER BY timestamp_seconds", (user["id"], episode_id)).fetchall()]
    return {"success": True, "data": data}

class ProgressIn(BaseModel):
    episode_id: str
    position_seconds: float = 0
    duration_seconds: float = 0
    # Playback token for the sendBeacon variant (no Authorization header).
    token: Optional[str] = None


def _finish_course_if_done(conn, user, course_id):
    """Course-completion side effects shared by manual + auto completion.
    Returns (progress_percent, completed, total, certificate)."""
    pct, done, total = _course_progress(conn, str(course_id), str(user["id"]))
    cert = None
    if total > 0 and done == total:
        conn.execute("UPDATE course_enrollments SET status='completed', completed_at=now() "
                     "WHERE student_id=%s AND course_id=%s", (user["id"], course_id))
        _notify(conn, user["id"], "course_completion", "Course completed",
                "You have completed the course.", course_id=str(course_id))
        cert = issue_certificate_for(conn, str(user["id"]), str(course_id))
    return pct, done, total, cert


def _save_progress(user, body: ProgressIn):
    """Upsert the resume position; auto-complete at >=90% watched.

    UNIQUE (student_id, episode_id) guarantees no duplicate records.
    A duration of 0 never wipes a previously known duration, and an
    already-completed episode is never un-completed by rewinding."""
    position = max(0, int(round(body.position_seconds or 0)))
    duration = max(0, int(round(body.duration_seconds or 0)))
    if duration > 0:
        position = min(position, duration)
    with conn_ctx() as conn:
        ep = conn.execute("SELECT course_id, title, duration_seconds FROM course_episodes WHERE id=%s",
                          (body.episode_id,)).fetchone()
        if not ep:
            _not_found("Episode not found")
        require_enrollment(user, str(ep["course_id"]))
        if duration <= 0:
            duration = int(ep["duration_seconds"] or 0)
        if has_column(conn, "episode_progress", "progress_seconds"):
            row = conn.execute(
                "INSERT INTO episode_progress (student_id, episode_id, course_id, "
                "progress_seconds, last_position_seconds, duration_seconds, last_accessed_at) "
                "VALUES (%s,%s,%s,%s,%s,%s,now()) ON CONFLICT (student_id, episode_id) DO UPDATE SET "
                "progress_seconds=EXCLUDED.progress_seconds, "
                "last_position_seconds=EXCLUDED.last_position_seconds, "
                "duration_seconds=GREATEST(episode_progress.duration_seconds, EXCLUDED.duration_seconds), "
                "last_accessed_at=now(), updated_at=now() RETURNING *",
                (user["id"], body.episode_id, ep["course_id"], position, position, duration)).fetchone()
        else:
            # Pre-006 database: keep resume working on last_position_seconds.
            row = conn.execute(
                "INSERT INTO episode_progress (student_id, episode_id, course_id, "
                "last_position_seconds, duration_seconds, last_accessed_at) "
                "VALUES (%s,%s,%s,%s,%s,now()) ON CONFLICT (student_id, episode_id) DO UPDATE SET "
                "last_position_seconds=EXCLUDED.last_position_seconds, "
                "duration_seconds=GREATEST(episode_progress.duration_seconds, EXCLUDED.duration_seconds), "
                "last_accessed_at=now(), updated_at=now() RETURNING *",
                (user["id"], body.episode_id, ep["course_id"], position, duration)).fetchone()
        payload = _progress_payload(row, ep["duration_seconds"])
        auto_completed = False
        cert = None
        if (not payload["is_completed"] and payload["duration_seconds"] > 0
                and payload["percent"] >= AUTO_COMPLETE_PERCENT):
            conn.execute(
                "UPDATE episode_progress SET is_completed=TRUE, completed_at=now(), updated_at=now() "
                "WHERE student_id=%s AND episode_id=%s", (user["id"], body.episode_id))
            conn.execute(
                "INSERT INTO learning_activity (student_id, course_id, episode_id, activity_type, description) "
                "VALUES (%s,%s,%s,'complete',%s)",
                (user["id"], ep["course_id"], body.episode_id, f"Completed '{ep['title']}'"))
            payload["is_completed"] = True
            payload["resume_seconds"] = 0
            auto_completed = True
            _, _, _, cert = _finish_course_if_done(conn, user, ep["course_id"])
    return {"success": True, "data": {
        "message": "Progress saved", "episode_id": body.episode_id,
        "progress_seconds": payload["progress_seconds"],
        "duration_seconds": payload["duration_seconds"],
        "percent": payload["percent"], "is_completed": payload["is_completed"],
        "auto_completed": auto_completed, "certificate": cert}}


@router.post("/progress")
def save_progress(body: ProgressIn, user=Depends(require_student)):
    return _save_progress(user, body)


@router.post("/progress/beacon")
def save_progress_beacon(body: ProgressIn):
    """sendBeacon-compatible save for pause / tab-close / unload.

    sendBeacon cannot set an Authorization header, so the body carries the
    episode-scoped playback token issued by the episode-detail response.
    Enrollment is still enforced inside _save_progress."""
    user_id = verify_playback_token(body.token or "", body.episode_id)
    if not user_id:
        raise HTTPException(status_code=401, detail={
            "code": "UNAUTHORIZED", "message": "Invalid or expired playback token"})
    user = _load_user(user_id)
    if not user:
        raise HTTPException(status_code=401, detail={
            "code": "UNAUTHORIZED", "message": "User not found or inactive"})
    return _save_progress(user, body)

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
        pct, done, total, cert = _finish_course_if_done(conn, user, ep["course_id"])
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
        if not has_table(conn, "certificates"):
            return {"success": True, "data": []}
        if has_table(conn, "certificate_templates") and has_column(conn, "certificates", "template_id"):
            rows = [dict(r) for r in conn.execute(
                "SELECT c.*, t.name AS template_name, t.file_url AS template_file_url, "
                "t.content_type AS template_content_type FROM certificates c "
                "LEFT JOIN certificate_templates t ON t.id=c.template_id "
                "WHERE c.student_id=%s ORDER BY c.issued_at DESC", (user["id"],)).fetchall()]
        else:
            rows = [dict(r) for r in conn.execute(
                "SELECT * FROM certificates WHERE student_id=%s ORDER BY issued_at DESC",
                (user["id"],)).fetchall()]
        for r in rows:
            r.setdefault("status", "issued")
            r.setdefault("template_file_url", None)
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

# ---------------- Video streaming (range proxy) ----------------
def _stream_user(request: Request, episode_id: str, token: Optional[str]):
    """Authenticate a stream request: Bearer header when present, else the
    episode-scoped playback token from the query string (a <video> element
    cannot send headers). Returns the user row or raises 401."""
    auth = request.headers.get("authorization", "")
    if auth.lower().startswith("bearer "):
        creds = HTTPAuthorizationCredentials(
            scheme="Bearer", credentials=auth.split(" ", 1)[1].strip())
        return get_current_user(creds)
    user_id = verify_playback_token(token or "", episode_id)
    if user_id:
        user = _load_user(user_id)
        if user:
            return user
    raise HTTPException(status_code=401, detail={
        "code": "UNAUTHORIZED", "message": "Sign in to watch this lesson"})


def _stream_episode(request: Request, episode_id: str, token: Optional[str]):
    """Proxy video bytes with HTTP Range support (206 Partial Content).

    Source is a local file under MEDIA_DIR for ``local:`` episodes, else
    Google Drive via the service account. Enrolled students and admins
    only (preview episodes: any signed-in user). When no streaming
    credential is configured for a Drive file this returns 503 so the
    player can fall back to the Drive preview embed."""
    user = _stream_user(request, episode_id, token)
    with get_conn() as conn:
        ep = conn.execute(
            "SELECT id, course_id, drive_file_id, is_preview, title "
            "FROM course_episodes WHERE id=%s", (episode_id,)).fetchone()
    if not ep:
        _not_found("Episode not found")
    if not ep["is_preview"]:
        require_enrollment(user, str(ep["course_id"]))
    fid = ep["drive_file_id"]
    if not fid:
        raise HTTPException(status_code=404, detail={
            "code": "NO_VIDEO", "message": "No video is linked to this episode yet"})
    range_header = request.headers.get("range")

    if is_local_source(fid):
        path = resolve_local_path(fid)
        if path is None or not path.is_file():
            raise HTTPException(status_code=404, detail={
                "code": "LOCAL_MEDIA_NOT_FOUND",
                "message": "The local video file for this episode was not found on the server"})
        total = os.path.getsize(path)
        headers = {"Accept-Ranges": "bytes",
                   "Content-Type": content_type_for(path.name),
                   "Cache-Control": "private, no-store"}
        if range_header:
            parsed = parse_range_header(range_header, total)
            if parsed is None:
                return StreamingResponse(
                    iter([b""]), status_code=416,
                    headers={**headers, "Content-Range": f"bytes */{total}",
                             "Content-Length": "0"})
            start, end = parsed
            end = min(end, start + MAX_CHUNK_BYTES - 1)
            headers["Content-Range"] = f"bytes {start}-{end}/{total}"
            headers["Content-Length"] = str(end - start + 1)
            return StreamingResponse(iter_file_range(path, start, end),
                                     status_code=206, headers=headers)
        headers["Content-Length"] = str(total)
        return StreamingResponse(iter_file_range(path, 0, total - 1),
                                 status_code=200, headers=headers)

    # Google Drive source.
    try:
        status, upstream, resp = open_drive_media(fid, cap_range_header(range_header) if range_header else None)
    except DriveStreamError as exc:
        raise HTTPException(status_code=exc.status, detail={
            "code": exc.code, "message": exc.message})
    headers = {"Accept-Ranges": "bytes", "Cache-Control": "private, no-store",
               "Content-Type": upstream.get("content-type", "video/mp4")}
    for name in ("content-length", "content-range"):
        if upstream.get(name):
            headers[name.title()] = upstream[name]
    return StreamingResponse(iter_response_body(resp), status_code=status,
                             headers=headers)


@drive_router.get("/api/drive/stream/{episode_id}")
def drive_stream(request: Request, episode_id: str, token: Optional[str] = Query(default=None)):
    return _stream_episode(request, episode_id, token)


@router.get("/drive/stream/{episode_id}")
def drive_stream_alias(request: Request, episode_id: str, token: Optional[str] = Query(default=None)):
    """Same stream under the student prefix (older links / docs)."""
    return _stream_episode(request, episode_id, token)
