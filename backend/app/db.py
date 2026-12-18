import json
import time
from contextlib import contextmanager
import psycopg
from psycopg.rows import dict_row
from .config import settings

# --- Schema introspection (defensive queries) ------------------------------
# The owner's database may lag behind the code (e.g. migration 006 not run
# yet, so episode_progress.progress_seconds does not exist). Endpoints must
# degrade gracefully instead of 500ing: check for optional columns/tables
# and fall back to the pre-migration query shape. Results are cached for a
# minute so this stays cheap; after running the sync SQL the new shape is
# picked up automatically.
_schema_cache: dict = {}
_SCHEMA_TTL_SECONDS = 60


def table_columns(conn, table: str) -> set:
    """Column names of a public-schema table (empty set if it doesn't exist)."""
    now = time.monotonic()
    hit = _schema_cache.get(table)
    if hit and now - hit[0] < _SCHEMA_TTL_SECONDS:
        return hit[1]
    try:
        rows = conn.execute(
            "SELECT column_name FROM information_schema.columns "
            "WHERE table_schema='public' AND table_name=%s", (table,)).fetchall()
        cols = {r["column_name"] for r in rows}
    except Exception:
        cols = set()
    _schema_cache[table] = (now, cols)
    return cols


def has_column(conn, table: str, column: str) -> bool:
    return column in table_columns(conn, table)


def has_table(conn, table: str) -> bool:
    return bool(table_columns(conn, table))


def clear_schema_cache():
    _schema_cache.clear()

def get_conn():
    return psycopg.connect(settings.DATABASE_URL, row_factory=dict_row, prepare_threshold=None)

@contextmanager
def conn_ctx():
    conn = get_conn()
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

def audit(conn, actor_id, action, entity_type, entity_id, old=None, new=None, ip=None, ua=None):
    conn.execute(
        "INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, old_values, new_values, ip_address, user_agent) "
        "VALUES (%s,%s,%s,%s,%s,%s,%s,%s)",
        (actor_id, action, entity_type, str(entity_id) if entity_id else None,
         json.dumps(old, default=str) if old is not None else None,
         json.dumps(new, default=str) if new is not None else None, ip, ua),
    )

def paginate(page: int = 1, per_page: int = 20):
    page = max(1, page); per_page = min(100, max(1, per_page))
    return page, per_page, (page - 1) * per_page

def public_user(row):
    if not row:
        return None
    d = dict(row)
    d.pop("password_hash", None)
    d["id"] = str(d["id"])
    return d
