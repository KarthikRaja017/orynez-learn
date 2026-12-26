from contextlib import asynccontextmanager
import threading
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from .config import settings
from .db import warm_pool
from .routers import auth, admin, student, public


@asynccontextmanager
async def lifespan(_app: FastAPI):
    # Pre-warm a pooled DB connection + schema cache off the event loop so
    # the very first page load doesn't pay the ~1.4s remote TLS handshake.
    threading.Thread(target=warm_pool, daemon=True).start()
    yield


app = FastAPI(title="Orynez Learn API", version="1.0.0",
              description="Learning Management System API - Orynez Learn. Learn. Grow. Achieve.",
              lifespan=lifespan)
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter

@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(status_code=429, content={"success": False, "detail": {"code": "RATE_LIMITED", "message": "Too many requests"}})

def _cors_origins() -> list[str]:
    raw = (settings.FRONTEND_URL or "").strip()
    origins = [o.strip().rstrip("/") for o in raw.split(",") if o.strip()]
    if settings.ENVIRONMENT.lower() != "production":
        for dev in ("http://localhost:3000", "http://localhost:3001"):
            if dev not in origins:
                origins.append(dev)
    return origins or ["http://localhost:3000"]

app.add_middleware(GZipMiddleware, minimum_size=500)
app.add_middleware(CORSMiddleware, allow_origins=_cors_origins(),
                   allow_credentials=True, allow_methods=["*"], allow_headers=["*"], max_age=86400)

app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(student.router)
app.include_router(student.drive_router)  # /api/drive/stream/{episode_id}
app.include_router(public.router)

@app.get("/api/health")
def health():
    return {"success": True, "data": {"status": "ok", "service": "orynez-learn", "version": "1.0.0"}}
