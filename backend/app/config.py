import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

def env(name, default=""):
    return os.environ.get(name, default)

class Settings:
    DATABASE_URL = env("DATABASE_URL", "postgresql://orynez_learn:learn_dev_only@localhost:5432/orynez_learn")
    JWT_SECRET = env("JWT_SECRET", "dev-only-jwt-secret-change-in-production-orynez-learn")
    JWT_REFRESH_SECRET = env("JWT_REFRESH_SECRET", "dev-only-refresh-secret-change-in-production")
    ENVIRONMENT = env("ENVIRONMENT", "development")
    FRONTEND_URL = env("FRONTEND_URL", "http://localhost:3000")
    SEED_ADMIN_EMAIL = env("SEED_ADMIN_EMAIL", "admin@orynezlearn.com")
    SEED_ADMIN_PASSWORD = env("SEED_ADMIN_PASSWORD", "")
    SUPABASE_URL = env("SUPABASE_URL", "")
    SUPABASE_SERVICE_ROLE_KEY = env("SUPABASE_SERVICE_ROLE_KEY", "")
    STORAGE_BUCKET = env("STORAGE_BUCKET", "orynez-learn")
    GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON = env("GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON", "")
    GOOGLE_DRIVE_SERVICE_ACCOUNT_EMAIL = env("GOOGLE_DRIVE_SERVICE_ACCOUNT_EMAIL", "")
    GOOGLE_DRIVE_FOLDER_ID = env("GOOGLE_DRIVE_FOLDER_ID", "")
    # Video streaming (see docs/video-playback.md). Either name works; the
    # value is the service-account JSON content itself (single line) ...
    GOOGLE_SERVICE_ACCOUNT_JSON = env("GOOGLE_SERVICE_ACCOUNT_JSON", "")
    # ... or a path to the downloaded JSON key file kept outside the repo.
    GOOGLE_SERVICE_ACCOUNT_JSON_PATH = env("GOOGLE_SERVICE_ACCOUNT_JSON_PATH", "")
    GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON_PATH = env("GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON_PATH", "")
    # Local media source for dev/testing: episodes whose drive_file_id is
    # "local:<filename>" are streamed from this directory.
    MEDIA_DIR = env("MEDIA_DIR", str(BASE_DIR / "media"))
    UPLOAD_DIR = BASE_DIR / "uploads"

settings = Settings()
