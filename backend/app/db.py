import json
from contextlib import contextmanager
import psycopg
from psycopg.rows import dict_row
from .config import settings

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
