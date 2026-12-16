import os, sys
from pathlib import Path
import psycopg
from .config import settings

BASE = Path(__file__).resolve().parent.parent
MIGRATIONS = BASE.parent / "migrations"

def run(db_url=None):
    url = db_url or os.environ.get("DATABASE_URL") or settings.DATABASE_URL
    files = sorted(MIGRATIONS.glob("*.sql"))
    with psycopg.connect(url, autocommit=True, prepare_threshold=None) as conn:
        conn.execute("CREATE TABLE IF NOT EXISTS schema_migrations (filename TEXT PRIMARY KEY, applied_at TIMESTAMPTZ NOT NULL DEFAULT now())")
        applied = {r[0] for r in conn.execute("SELECT filename FROM schema_migrations").fetchall()}
        for f in files:
            if f.name in applied:
                print(f"skip {f.name}")
                continue
            print(f"apply {f.name}")
            conn.execute(f.read_text())
            conn.execute("INSERT INTO schema_migrations (filename) VALUES (%s)", (f.name,))
    print("migrations done")

if __name__ == "__main__":
    run(sys.argv[1] if len(sys.argv) > 1 else None)
