"""Certificate management (templates/issue/revoke/verify), role visibility,
and missing-column (pre-006 database) fallback tests."""
import io
import os

import psycopg
import pytest

TEST_URL = os.environ["DATABASE_URL"]
PNG_1PX = bytes.fromhex(
    "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489"
    "0000000a49444154789c6360000000020001e221bc330000000049454e44ae426082")


def _enroll(client, auth, student, course):
    r = client.post("/api/admin/enrollments",
                    json={"student_id": student["id"], "course_id": course["id"]},
                    headers=auth)
    assert r.status_code in (200, 400), r.text  # 400 = already enrolled


def test_template_upload_issue_revoke_verify(client, auth, sauth, student, course, tmp_path, monkeypatch):
    monkeypatch.setenv("UPLOAD_DIR", str(tmp_path))
    _enroll(client, auth, student, course)

    # Admin uploads a certificate template design.
    r = client.post(
        "/api/admin/certificates/templates",
        data={"name": "Completion Certificate", "description": "Default design",
              "placeholders": "{{student_name}}, {{course_title}}",
              "is_default": "true"},
        files={"file": ("cert.png", io.BytesIO(PNG_1PX), "image/png")},
        headers=auth)
    assert r.status_code == 200, r.text
    tpl = r.json()["data"]
    assert tpl["is_default"] is True
    assert tpl["file_url"].endswith(".png")

    r = client.get("/api/admin/certificates/templates", headers=auth)
    assert r.status_code == 200 and any(t["id"] == tpl["id"] for t in r.json()["data"])

    # Bad file type rejected by magic-byte sniffing.
    r = client.post(
        "/api/admin/certificates/templates",
        data={"name": "Bad"},
        files={"file": ("x.png", io.BytesIO(b"not an image"), "image/png")},
        headers=auth)
    assert r.status_code == 400, r.text

    # Admin manually issues to the selected student + course + template.
    r = client.post("/api/admin/certificates/issue",
                    json={"student_id": student["id"], "course_id": course["id"],
                          "template_id": tpl["id"]},
                    headers=auth)
    assert r.status_code == 200, r.text
    cert = r.json()["data"]
    assert cert["status"] == "issued"
    assert str(cert["template_id"]) == str(tpl["id"])

    # Student sees it with a downloadable template file.
    r = client.get("/api/student/certificates", headers=sauth)
    assert r.status_code == 200, r.text
    mine = [c for c in r.json()["data"] if c["certificate_id"] == cert["certificate_id"]]
    assert mine and mine[0]["template_file_url"] == tpl["file_url"]
    assert mine[0]["status"] == "issued"

    # Public verification passes.
    r = client.get(f"/api/public/certificates/verify/{cert['certificate_id']}")
    assert r.status_code == 200 and r.json()["data"]["valid"] is True

    # Revoke -> verification fails, student sees revoked status.
    r = client.post(f"/api/admin/certificates/{cert['id']}/revoke", headers=auth)
    assert r.status_code == 200 and r.json()["data"]["status"] == "revoked"
    r = client.get(f"/api/public/certificates/verify/{cert['certificate_id']}")
    assert r.status_code == 200 and r.json()["data"]["valid"] is False
    assert r.json()["data"]["status"] == "revoked"
    r = client.get("/api/student/certificates", headers=sauth)
    mine = [c for c in r.json()["data"] if c["certificate_id"] == cert["certificate_id"]]
    assert mine[0]["status"] == "revoked"

    # Re-issue reactivates.
    r = client.post("/api/admin/certificates/issue",
                    json={"student_id": student["id"], "course_id": course["id"]},
                    headers=auth)
    assert r.status_code == 200 and r.json()["data"]["status"] == "issued"


def test_student_cannot_use_admin_certificate_or_episode_apis(client, sauth, student, course):
    """Role visibility at the API: Drive-episode creation and certificate
    management are admin-only; students get 403."""
    assert client.get("/api/admin/certificates/templates", headers=sauth).status_code == 403
    assert client.post("/api/admin/certificates/issue",
                       json={"student_id": student["id"], "course_id": course["id"]},
                       headers=sauth).status_code == 403
    assert client.post(f"/api/admin/chapters/{course['chapter_id']}/episodes",
                       json={"title": "Nope", "episode_number": 99,
                             "drive_url": "https://drive.google.com/file/d/1AbC2dEfGhIjKlMnOpQrStUvWxYz/view"},
                       headers=sauth).status_code == 403


def test_viewer_flag_admin_preview_vs_student(client, auth, sauth, student, course):
    _enroll(client, auth, student, course)
    ep_id = course["episodes"][0]["id"]
    r = client.get(f"/api/student/episodes/{ep_id}", headers=sauth)
    assert r.status_code == 200, r.text
    assert r.json()["data"]["viewer"]["admin_preview"] is False
    r = client.get(f"/api/student/episodes/{ep_id}", headers=auth)
    assert r.status_code == 200, r.text
    assert r.json()["data"]["viewer"]["admin_preview"] is True
    assert r.json()["data"]["viewer"]["is_admin"] is True


def test_missing_progress_seconds_column_does_not_500(client, auth, sauth, student, course):
    """Owner's pre-006 database: episode detail, dashboard and progress
    save must work without episode_progress.progress_seconds."""
    _enroll(client, auth, student, course)
    ep_id = course["episodes"][0]["id"]
    # Seed a progress row first so the fallback paths have data.
    r = client.post("/api/student/progress",
                    json={"episode_id": ep_id, "position_seconds": 120,
                          "duration_seconds": 600}, headers=sauth)
    assert r.status_code == 200, r.text
    with psycopg.connect(TEST_URL, autocommit=True) as conn:
        # Earlier suites may have auto-completed this episode; reset it so
        # resume/continue-watching assertions are meaningful.
        conn.execute("UPDATE episode_progress SET is_completed=FALSE, completed_at=NULL, "
                     "last_position_seconds=120, progress_seconds=120, duration_seconds=600 "
                     "WHERE episode_id=%s", (ep_id,))
        conn.execute("ALTER TABLE episode_progress DROP COLUMN progress_seconds")
    try:
        from app.db import clear_schema_cache
        clear_schema_cache()
        r = client.get(f"/api/student/episodes/{ep_id}", headers=sauth)
        assert r.status_code == 200, r.text
        assert r.json()["data"]["resume_seconds"] == 120
        r = client.get("/api/student/dashboard", headers=sauth)
        assert r.status_code == 200, r.text
        cw = r.json()["data"]["continue_watching"]
        assert any(str(x["episode_id"]) == str(ep_id) for x in cw)
        r = client.post("/api/student/progress",
                        json={"episode_id": ep_id, "position_seconds": 200,
                              "duration_seconds": 600}, headers=sauth)
        assert r.status_code == 200, r.text
        assert r.json()["data"]["progress_seconds"] == 200
    finally:
        with psycopg.connect(TEST_URL, autocommit=True) as conn:
            conn.execute("ALTER TABLE episode_progress "
                         "ADD COLUMN IF NOT EXISTS progress_seconds INT NOT NULL DEFAULT 0")
            conn.execute("UPDATE episode_progress SET progress_seconds=last_position_seconds")
        from app.db import clear_schema_cache
        clear_schema_cache()
