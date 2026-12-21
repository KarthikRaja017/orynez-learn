from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from .config import settings
from .routers import auth, admin, student, public

app = FastAPI(title="Orynez Learn API", version="1.0.0",
              description="Learning Management System API - Orynez Learn. Learn. Grow. Achieve.")
limiter = Limiter(key_func=get_remote_address)
app.state.limiter = limiter

@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(status_code=429, content={"success": False, "detail": {"code": "RATE_LIMITED", "message": "Too many requests"}})

app.add_middleware(CORSMiddleware, allow_origins=[settings.FRONTEND_URL, "http://localhost:3000"],
                   allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

app.include_router(auth.router)
app.include_router(admin.router)
app.include_router(student.router)
app.include_router(student.drive_router)  # /api/drive/stream/{episode_id}
app.include_router(public.router)

@app.get("/api/health")
def health():
    return {"success": True, "data": {"status": "ok", "service": "orynez-learn", "version": "1.0.0"}}
