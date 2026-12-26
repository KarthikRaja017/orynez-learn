import json
import queue
import threading
import time
from contextlib import contextmanager
import psycopg
from psycopg.rows import dict_row
from .config import settings

# --- Schema introspection (defensive queries) ------------------------------
# The owner's database may lag behind the code (e.g. migration 006 not run
# yet, so episode_progress.progress_seconds does not exist). Endpoints must
# degrade gracefully instead of 500ing: check for optional columns/tables
# and fall back to the pre-migration query shape. Results are cached for 10
# minutes so remote DB round-trips stay minimal.
_schema_cache: dict = {}
_SCHEMA_TTL_SECONDS = 600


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


def warm_pool():
    """Pre-open one pooled connection and populate schema cache."""
    try:
        with get_conn() as conn:
            rows = conn.execute(
                "SELECT table_name, column_name FROM information_schema.columns "
                "WHERE table_schema='public'"
            ).fetchall()
            now = time.monotonic()
            by_table: dict[str, set] = {}
            for r in rows:
                by_table.setdefault(r["table_name"], set()).add(r["column_name"])
            for t, cols in by_table.items():
                _schema_cache[t] = (now, cols)
    except Exception:
        pass


# --- Lightweight thread-safe connection pool -------------------------------
# Opening a fresh TLS+Postgres connection to remote Supabase takes ~1.4s per
# call. Reusing healthy pooled connections drops per-request overhead to <80ms.
_POOL_MAX_SIZE = 12
_POOL_IDLE_MAX_SECONDS = 180
_pools_lock = threading.Lock()
_pools: dict[str, queue.LifoQueue] = {}


def _get_pool(dsn: str) -> queue.LifoQueue:
    pool = _pools.get(dsn)
    if pool is not None:
        return pool
    with _pools_lock:
        pool = _pools.get(dsn)
        if pool is None:
            pool = queue.LifoQueue(maxsize=_POOL_MAX_SIZE)
            _pools[dsn] = pool
        return pool


def _new_conn(dsn: str):
    return psycopg.connect(dsn, row_factory=dict_row, prepare_threshold=None, connect_timeout=10)


def _acquire_conn(dsn: str):
    pool = _get_pool(dsn)
    now = time.monotonic()
    while True:
        try:
            conn, last_used = pool.get_nowait()
        except queue.Empty:
            return _new_conn(dsn)
        if conn.closed or conn.broken or (now - last_used > _POOL_IDLE_MAX_SECONDS):
            try:
                conn.close()
            except Exception:
                pass
            continue
        return conn


def _release_conn(dsn: str, conn, discard: bool = False):
    if discard or conn.closed or conn.broken:
        try:
            conn.close()
        except Exception:
            pass
        return
    pool = _get_pool(dsn)
    try:
        pool.put_nowait((conn, time.monotonic()))
    except queue.Full:
        try:
            conn.close()
        except Exception:
            pass


@contextmanager
def get_conn():
    dsn = settings.DATABASE_URL
    conn = _acquire_conn(dsn)
    discard = False
    try:
        yield conn
        if not conn.closed and not conn.broken and conn.info.transaction_status != psycopg.pq.TransactionStatus.IDLE:
            conn.commit()
    except Exception:
        discard = isinstance(conn, psycopg.Connection) and (conn.closed or conn.broken)
        if not discard:
            try:
                conn.rollback()
            except Exception:
                discard = True
        raise
    finally:
        _release_conn(dsn, conn, discard=discard)


@contextmanager
def conn_ctx():
    with get_conn() as conn:
        yield conn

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
