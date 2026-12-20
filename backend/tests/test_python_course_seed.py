"""Python course seed: structure, title cleaning and idempotency."""
import os

from app.seed_python_course import build_plan, clean_title, seed_python_course


def test_clean_title():
    assert clean_title("01-course-structure.mxf.mp4") == "Course Structure"
    assert clean_title("27-Section-Overview-1.Mp4-1.m4v") == "Section Overview"
    assert clean_title("06-What-Is-A-Variable-1-1.m4v") == "What Is a Variable?"
    assert clean_title("12-Project-1-Crafting-A-Health-Potion-Part-1-1-1.m4v") == \
        "Project 1: Crafting a Health Potion - Part 1"
    assert clean_title("58-Packing-Unpacking-Using-Args-And-Kwargs-1-1.m4v") == \
        "Packing & Unpacking Using *args and **kwargs"
    assert "IDE" in clean_title(
        "04-Meeting-Idle-Take-A-Tour-Of-The-Python-Interactive-Developer-Environment-Ide-1.m4v")


def test_plan_shape():
    plan = build_plan()
    assert [c["title"] for c in plan] == [
        "Course Introduction", "Installing Python & Getting Started", "Variables",
        "Numbers in Python", "Strings - Handling Text", "Logic & Conditional Flow",
        "Data Structures", "Loops", "Functions", "Object-Oriented Programming",
    ]
    assert sum(len(c["episodes"]) for c in plan) == 69
    resources = [r for c in plan for e in c["episodes"] for r in e["resources"]]
    assert len(resources) == 11
    assert all(r["url"].startswith("https://drive.google.com/file/d/") for r in resources)
    drive_ids = [e["drive_file_id"] for c in plan for e in c["episodes"]]
    assert len(set(drive_ids)) == 69


def test_seed_is_idempotent_and_visible(client, auth, student, sauth):
    url = os.environ["DATABASE_URL"]
    first = seed_python_course(url)
    second = seed_python_course(url)
    assert first["chapters"] == second["chapters"] == 10
    assert first["episodes"] == second["episodes"] == 69
    assert second["episodes_created"] == 0 and second["chapters_created"] == 0
    assert second["resources"] == 11
    course_id = second["course_id"]
    assert first["course_id"] == course_id

    # Admin sees the published course with all chapters/episodes.
    r = client.get(f"/api/admin/courses/{course_id}", headers=auth)
    assert r.status_code == 200, r.text
    data = r.json()["data"]
    assert data["title"] == "Python Programming - Complete Beginner Course"
    assert data["status"] == "Published" and data["difficulty"] == "Beginner"
    assert data["category_name"] == "Programming"
    assert len(data["chapters"]) == 10
    assert sum(len(c["episodes"]) for c in data["chapters"]) == 69
    assert sum(len(e["resources"]) for c in data["chapters"] for e in c["episodes"]) == 11

    # Enrol the demo student; they see the course and a stream object
    # (never a Drive link) on the watch endpoint.
    r = client.post("/api/admin/enrollments",
                    json={"student_id": student["id"], "course_id": course_id},
                    headers=auth)
    assert r.status_code == 200, r.text
    r = client.get(f"/api/student/courses/{course_id}", headers=sauth)
    assert r.status_code == 200, r.text
    chapters = r.json()["data"]["chapters"]
    assert len(chapters) == 10
    first_ep = chapters[0]["episodes"][0]
    assert first_ep["title"] == "Course Structure"
    r = client.get(f"/api/student/episodes/{first_ep['id']}", headers=sauth)
    assert r.status_code == 200, r.text
    assert "drive.google" not in r.text
    ep = r.json()["data"]
    assert "preview_url" not in ep and "drive_file_id" not in ep
    assert ep["stream"]["available"] in (True, False)
    assert ep["next_episode"]["title"]
