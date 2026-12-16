import os, sys
os.environ["DATABASE_URL"] = "postgresql://orynez_learn:learn_dev_only@localhost:5432/orynez_learn"
os.environ["ENVIRONMENT"] = "development"
os.environ["JWT_SECRET"] = "test-jwt-secret-1234567890abcdef"
os.environ["JWT_REFRESH_SECRET"] = "test-refresh-secret-1234567890abcdef"
os.environ["SEED_ADMIN_EMAIL"] = "admin@orynezlearn.com"
os.environ["SEED_ADMIN_PASSWORD"] = "AdminPass1234"
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import pytest, psycopg
from fastapi.testclient import TestClient

TEST_URL = os.environ["DATABASE_URL"]

@pytest.fixture(scope="session", autouse=True)
def _db():
    with psycopg.connect(TEST_URL, autocommit=True) as conn:
        conn.execute("DROP SCHEMA public CASCADE; CREATE SCHEMA public; CREATE EXTENSION IF NOT EXISTS pgcrypto;")
    from app.migrate import run
    run(TEST_URL)
    from app.seed import seed
    seed(TEST_URL)
    yield

@pytest.fixture(scope="session")
def client():
    from app.main import app
    with TestClient(app) as c:
        yield c

@pytest.fixture(scope="session")
def admin_token(client):
    r = client.post("/api/auth/login", json={"email": "admin@orynezlearn.com", "password": "AdminPass1234"})
    assert r.status_code == 200, r.text
    return r.json()["data"]["access_token"]

@pytest.fixture(scope="session")
def auth(client, admin_token):
    return {"Authorization": f"Bearer {admin_token}"}

@pytest.fixture(scope="session")
def course(client, auth):
    r = client.post("/api/admin/courses", json={"title": "Python Foundations", "description": "Learn Python",
        "instructor_name": "Orynez Faculty", "status": "Published"}, headers=auth)
    assert r.status_code == 200, r.text
    cid = r.json()["data"]["id"]
    r = client.post(f"/api/admin/courses/{cid}/chapters", json={"title": "Basics", "chapter_number": 1}, headers=auth)
    assert r.status_code == 200, r.text
    ch = r.json()["data"]["id"]
    eps = []
    for i in (1, 2):
        r = client.post(f"/api/admin/chapters/{ch}/episodes",
                        json={"title": f"Episode {i}", "episode_number": i,
                              "drive_url": "https://drive.google.com/file/d/1AbC2dEfGhIjKlMnOpQrStUvWxYz/view?usp=sharing",
                              "duration_seconds": 600}, headers=auth)
        assert r.status_code == 200, r.text
        eps.append(r.json()["data"])
    return {"id": cid, "chapter_id": ch, "episodes": eps}

@pytest.fixture(scope="session")
def student(client, auth):
    r = client.post("/api/admin/students", json={"full_name": "Test Student", "email": "student@test.com",
                                                 "password": "StudentPass123"}, headers=auth)
    assert r.status_code == 200, r.text
    return r.json()["data"]

@pytest.fixture(scope="session")
def student_token(client, student):
    r = client.post("/api/auth/login", json={"email": "student@test.com", "password": "StudentPass123"})
    assert r.status_code == 200, r.text
    return r.json()["data"]["access_token"]

@pytest.fixture(scope="session")
def sauth(client, student_token):
    return {"Authorization": f"Bearer {student_token}"}
