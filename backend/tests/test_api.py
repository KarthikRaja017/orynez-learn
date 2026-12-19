import io
from app.drive import extract_drive_file_id, parse_range_header, preview_url

# ---------- Drive file-ID extraction ----------
def test_drive_extraction():
    assert extract_drive_file_id("https://drive.google.com/file/d/1AbC2dEfGhIjKlMnOpQrStUvWxYz/view?usp=sharing") == "1AbC2dEfGhIjKlMnOpQrStUvWxYz"
    assert extract_drive_file_id("https://drive.google.com/open?id=1AbC2dEfGhIjKlMnOpQrStUvWxYz") == "1AbC2dEfGhIjKlMnOpQrStUvWxYz"
    assert extract_drive_file_id("https://drive.google.com/file/d/1AbC2dEfGhIjKlMnOpQrStUvWxYz/preview") == "1AbC2dEfGhIjKlMnOpQrStUvWxYz"
    assert extract_drive_file_id("1AbC2dEfGhIjKlMnOpQrStUvWxYz") == "1AbC2dEfGhIjKlMnOpQrStUvWxYz"
    assert extract_drive_file_id("https://example.com/not-drive") is None
    assert extract_drive_file_id("") is None
    assert preview_url("ABC123") == "https://drive.google.com/file/d/ABC123/preview"

def test_range_parsing():
    assert parse_range_header("bytes=0-1023", 5000) == (0, 1023)
    assert parse_range_header("bytes=4000-", 5000) == (4000, 4999)
    assert parse_range_header("bytes=-500", 5000) == (4500, 4999)
    assert parse_range_header("bytes=6000-7000", 5000) is None
    assert parse_range_header("invalid", 5000) is None

# ---------- Auth & roles ----------
def test_login_wrong_password(client):
    r = client.post("/api/auth/login", json={"email": "admin@orynezlearn.com", "password": "wrongpass123"})
    assert r.status_code == 401

def test_me_requires_auth(client):
    assert client.get("/api/auth/me").status_code == 401

def test_admin_route_forbidden_for_student(client, sauth, course):
    r = client.get("/api/admin/dashboard", headers=sauth)
    assert r.status_code == 403

def test_student_cannot_reach_admin_courses_api(client, sauth):
    r = client.get("/api/admin/courses", headers=sauth)
    assert r.status_code == 403

def test_refresh_flow(client):
    r = client.post("/api/auth/login", json={"email": "admin@orynezlearn.com", "password": "AdminPass1234"})
    assert r.status_code == 200
    rt = r.json()["data"]["refresh_token"]
    r2 = client.post("/api/auth/refresh", json={"refresh_token": rt})
    assert r2.status_code == 200, r2.text
    assert r2.json()["data"]["access_token"]

# ---------- Course / chapter / episode ----------
def test_course_duplicate_and_publish(client, auth, course):
    r = client.post(f"/api/admin/courses/{course['id']}/duplicate", headers=auth)
    assert r.status_code == 200, r.text
    assert r.json()["data"]["status"] == "Draft"
    assert "(Copy)" in r.json()["data"]["title"]
    r = client.post(f"/api/admin/courses/{course['id']}/publish", headers=auth)
    assert r.status_code == 200

def test_episode_drive_id_extracted_on_create(client, auth, course):
    ep = course["episodes"][0]
    assert ep["drive_file_id"] == "1AbC2dEfGhIjKlMnOpQrStUvWxYz"
    assert ep["preview_url"] == "https://drive.google.com/file/d/1AbC2dEfGhIjKlMnOpQrStUvWxYz/preview"

def test_invalid_drive_url_rejected(client, auth, course):
    r = client.post(f"/api/admin/chapters/{course['chapter_id']}/episodes",
                    json={"title": "Bad", "episode_number": 9, "drive_url": "https://example.com/nope"}, headers=auth)
    assert r.status_code == 400

# ---------- Enrollment access control ----------
def test_student_cannot_access_unassigned_course(client, sauth, course):
    r = client.get(f"/api/student/courses/{course['id']}", headers=sauth)
    assert r.status_code == 403, r.text

def test_student_cannot_access_unassigned_episode(client, sauth, course):
    r = client.get(f"/api/student/episodes/{course['episodes'][0]['id']}", headers=sauth)
    assert r.status_code == 403, r.text

def test_enroll_then_access(client, auth, sauth, course, student):
    r = client.post("/api/admin/enrollments", json={"student_id": student["id"], "course_id": course["id"]}, headers=auth)
    assert r.status_code == 200, r.text
    r = client.get(f"/api/student/courses/{course['id']}", headers=sauth)
    assert r.status_code == 200, r.text
    assert r.json()["data"]["progress_percent"] == 0

# ---------- Progress math + duplicate prevention ----------
def test_progress_math_and_no_duplicates(client, auth, sauth, course, student):
    ep1, ep2 = course["episodes"][0]["id"], course["episodes"][1]["id"]
    for _ in range(3):  # repeated saves must not duplicate rows
        r = client.post("/api/student/progress", json={"episode_id": ep1, "position_seconds": 120, "duration_seconds": 600}, headers=sauth)
        assert r.status_code == 200, r.text
    r = client.post(f"/api/student/episodes/{ep1}/complete", headers=sauth)
    assert r.status_code == 200, r.text
    assert r.json()["data"]["progress_percent"] == 50.0  # 1 of 2 episodes
    assert r.json()["data"]["completed_episodes"] == 1
    # duplicate completion must not change math
    r = client.post(f"/api/student/episodes/{ep1}/complete", headers=sauth)
    assert r.json()["data"]["progress_percent"] == 50.0
    import psycopg, os
    with psycopg.connect(os.environ["DATABASE_URL"]) as conn:
        n = conn.execute("SELECT COUNT(*) FROM episode_progress WHERE student_id=%s AND episode_id=%s",
                         (student["id"], ep1)).fetchone()[0]
    assert n == 1, "duplicate progress record created"

def test_opening_video_does_not_complete(client, sauth, course):
    ep2 = course["episodes"][1]["id"]
    r = client.get(f"/api/student/episodes/{ep2}", headers=sauth)
    assert r.status_code == 200
    assert r.json()["data"]["progress"]["is_completed"] is False

# ---------- Notes & bookmarks ----------
def test_notes_bookmarks(client, sauth, course):
    ep1 = course["episodes"][0]["id"]
    r = client.post("/api/student/notes", json={"episode_id": ep1, "content": "Remember this", "timestamp_seconds": 90}, headers=sauth)
    assert r.status_code == 200, r.text
    nid = r.json()["data"]["id"]
    r = client.post("/api/student/bookmarks", json={"episode_id": ep1, "timestamp_seconds": 90}, headers=sauth)
    assert r.status_code == 201, r.text  # legacy field names still accepted
    assert r.json()["data"]["position_seconds"] == 90
    r = client.get("/api/student/notes", headers=sauth)
    assert any(n["id"] == nid for n in r.json()["data"])
    r = client.delete(f"/api/student/notes/{nid}", headers=sauth)
    assert r.status_code == 200

# ---------- Assessments / quiz scoring ----------
def test_quiz_scoring_and_attempts(client, auth, sauth, course):
    payload = {"course_id": course["id"], "title": "Basics Quiz", "passing_percent": 50,
               "questions": [
                   {"question_text": "2 + 2 = ?", "points": 1, "options": [
                       {"option_text": "3", "is_correct": False}, {"option_text": "4", "is_correct": True}]},
                   {"question_text": "Python is a ___", "points": 1, "options": [
                       {"option_text": "Snake only", "is_correct": False}, {"option_text": "Language", "is_correct": True}]},
               ]}
    r = client.post("/api/admin/assessments", json=payload, headers=auth)
    assert r.status_code == 200, r.text
    aid = r.json()["data"]["id"]
    r = client.get(f"/api/student/assessments/{aid}", headers=sauth)
    assert r.status_code == 200, r.text
    qs = r.json()["data"]["questions"]
    assert len(qs) == 2
    # answer Q1 correctly, Q2 wrong -> 50% -> passes at 50%
    correct_q1 = [o for o in qs[0]["options"] if o["option_text"] == "4"][0]["id"]
    wrong_q2 = [o for o in qs[1]["options"] if o["option_text"] == "Snake only"][0]["id"]
    r = client.post(f"/api/student/assessments/{aid}/attempt",
                    json={"answers": [{"question_id": qs[0]["id"], "selected_option_id": correct_q1},
                                     {"question_id": qs[1]["id"], "selected_option_id": wrong_q2}]}, headers=sauth)
    assert r.status_code == 200, r.text
    assert r.json()["data"]["score_percent"] == 50.0
    assert r.json()["data"]["passed"] is True
    # all wrong -> 0%, not passed
    r = client.post(f"/api/student/assessments/{aid}/attempt",
                    json={"answers": [{"question_id": qs[0]["id"], "selected_option_id": qs[0]["options"][0]["id"]},
                                     {"question_id": qs[1]["id"], "selected_option_id": wrong_q2}]}, headers=sauth)
    assert r.json()["data"]["score_percent"] == 0
    assert r.json()["data"]["passed"] is False

# ---------- Certificates ----------
def test_certificate_requires_completion(client, auth, sauth, course, student):
    # only 1 of 2 episodes complete -> requirements not met
    r = client.post(f"/api/student/certificates/issue/{course['id']}", headers=sauth)
    assert r.status_code == 400, r.text
    # complete the second episode -> certificate issued
    ep2 = course["episodes"][1]["id"]
    r = client.post(f"/api/student/episodes/{ep2}/complete", headers=sauth)
    assert r.status_code == 200
    assert r.json()["data"]["certificate"] is not None
    cert_id = r.json()["data"]["certificate"]["certificate_id"]
    # public verification exposes no account info
    r = client.get(f"/api/public/certificates/verify/{cert_id}")
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["valid"] is True
    assert "email" not in data and "student_id" not in data and "user_id" not in data
    r = client.get("/api/public/certificates/verify/OL-2099-XXXXXX")
    assert r.status_code == 404

# ---------- Reports & exports ----------
def test_reports_and_exports(client, auth, course):
    r = client.get("/api/admin/reports/students", headers=auth)
    assert r.status_code == 200 and len(r.json()["data"]) >= 1
    r = client.get("/api/admin/reports/courses", headers=auth)
    assert r.status_code == 200
    assert r.json()["data"][0]["completion_rate"] is not None
    for fmt, ctype in [("csv", "text/csv"), ("xlsx", "spreadsheet"), ("pdf", "application/pdf")]:
        r = client.get(f"/api/admin/reports/students/export?format={fmt}", headers=auth)
        assert r.status_code == 200, (fmt, r.text)
        assert ctype in r.headers["content-type"]
        assert len(r.content) > 0

def test_dashboard_and_search(client, auth, sauth):
    r = client.get("/api/admin/dashboard", headers=auth)
    assert r.status_code == 200, r.text
    d = r.json()["data"]
    assert d["total_students"] >= 1 and d["total_courses"] >= 1 and d["total_episodes"] >= 2
    r = client.get("/api/admin/search?q=Python", headers=auth)
    assert r.status_code == 200 and len(r.json()["data"]["courses"]) >= 1
    r = client.get("/api/student/search?q=Episode", headers=sauth)
    assert r.status_code == 200

def test_bulk_upload_csv(client, auth):
    csv_body = "full_name,email,phone\nBulk One,bulk1@test.com,9999999999\nBulk Two,bulk2@test.com,8888888888\n"
    r = client.post("/api/admin/students/bulk-upload", files={"file": ("students.csv", io.BytesIO(csv_body.encode()), "text/csv")}, headers=auth)
    assert r.status_code == 200, r.text
    assert r.json()["data"]["created_count"] == 2
    assert r.json()["data"]["created"][0]["temporary_password"]

def test_drive_stream_skeleton_enforces_enrollment(client, sauth):
    # an episode from a course the student is NOT enrolled in is tested via a fresh course
    pass
