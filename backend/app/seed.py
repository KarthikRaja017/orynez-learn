"""Seed roles, permissions and the super admin.

Credentials come from env (SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD).
No real password is committed: if SEED_ADMIN_PASSWORD is empty, seeding
refuses to create the admin and prints instructions instead.
"""
import os, sys
from .config import settings
from .security import hash_password
import psycopg

PERMISSIONS = [
    "courses.manage", "chapters.manage", "episodes.manage", "students.manage",
    "enrollments.manage", "assessments.manage", "certificates.manage",
    "announcements.manage", "reports.view", "settings.manage", "admins.manage",
]

def seed(db_url=None):
    url = db_url or settings.DATABASE_URL
    email = os.environ.get("SEED_ADMIN_EMAIL", settings.SEED_ADMIN_EMAIL)
    password = os.environ.get("SEED_ADMIN_PASSWORD", settings.SEED_ADMIN_PASSWORD)
    with psycopg.connect(url, autocommit=True, prepare_threshold=None) as conn:
        for role in ("SUPER_ADMIN", "ADMIN", "STUDENT"):
            conn.execute("INSERT INTO roles (name) VALUES (%s) ON CONFLICT (name) DO NOTHING", (role,))
        for p in PERMISSIONS:
            conn.execute("INSERT INTO permissions (name) VALUES (%s) ON CONFLICT (name) DO NOTHING", (p,))
        # SUPER_ADMIN gets every permission; ADMIN gets all except admins/settings manage
        conn.execute(
            "INSERT INTO role_permissions (role_id, permission_id) "
            "SELECT r.id, p.id FROM roles r CROSS JOIN permissions p WHERE r.name='SUPER_ADMIN' "
            "ON CONFLICT DO NOTHING")
        conn.execute(
            "INSERT INTO role_permissions (role_id, permission_id) "
            "SELECT r.id, p.id FROM roles r JOIN permissions p ON p.name NOT IN ('admins.manage','settings.manage') "
            "WHERE r.name='ADMIN' ON CONFLICT DO NOTHING")
        for name, desc in [
            ("Programming", "Coding, software and development courses"),
            ("Design", "UI/UX, graphic and product design"),
            ("Business", "Management, marketing and entrepreneurship"),
            ("Data Science", "Data, analytics and AI"),
            ("Language", "Spoken and written language courses"),
        ]:
            slug = name.lower().replace(" ", "-")
            conn.execute("INSERT INTO course_categories (name, slug, description) VALUES (%s,%s,%s) ON CONFLICT (name) DO NOTHING",
                         (name, slug, desc))
        conn.execute(
            "INSERT INTO platform_settings (key, value, description) VALUES "
            "('platform_name','Orynez Learn','Display name'),"
            "('tagline','Learn. Grow. Achieve.','Platform tagline'),"
            "('support_email','support@orynez.com','Support contact') ON CONFLICT (key) DO NOTHING")
        if not password:
            print("SEED_ADMIN_PASSWORD not set - super admin NOT created. Set it in .env and re-run seed.")
            return
        row = conn.execute("SELECT id FROM users WHERE email=%s", (email,)).fetchone()
        if row:
            print(f"admin already exists: {email}")
            return
        u = conn.execute(
            "INSERT INTO users (full_name, username, email, password_hash) VALUES (%s,%s,%s,%s) RETURNING id",
            ("Orynez Learn Admin", "admin", email, hash_password(password))).fetchone()
        role = conn.execute("SELECT id FROM roles WHERE name='SUPER_ADMIN'").fetchone()
        conn.execute("INSERT INTO user_roles (user_id, role_id) VALUES (%s,%s)", (u[0], role[0]))
        print(f"seeded super admin: {email}")

if __name__ == "__main__":
    seed(sys.argv[1] if len(sys.argv) > 1 else None)
