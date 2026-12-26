# Deployment - Orynez Learn

## Recommended topology

| Piece    | Service                                           | Notes                                                             |
| -------- | ------------------------------------------------- | ----------------------------------------------------------------- |
| Frontend | Vercel                                            | Next.js App Router. Set `NEXT_PUBLIC_API_URL` to the backend URL. |
| Backend  | VPS (Ubuntu 22.04+) or Render/Fly.io              | FastAPI + Uvicorn behind Nginx/Caddy, systemd service.            |
| Database | Supabase Postgres or managed Postgres             | Run `migrations/001–004` once; then `python -m app.seed`.         |
| Storage  | Supabase Storage bucket `orynez-learn` (optional) | Thumbnails/banners/profile images; Drive hosts videos.            |

## Backend (Render — recommended)

The repo includes [`render.yaml`](render.yaml), [`backend/Procfile`](backend/Procfile), and [`backend/runtime.txt`](backend/runtime.txt).

- **Option A (Blueprint):** In Render Dashboard → **New** → **Blueprint** → select this repo.
- **Option B (Manual Web Service):**
  - Root Directory: `backend`
  - Runtime: `Python 3` (`3.12.7`)
  - Region: `Singapore` (same region as your Supabase DB for lowest latency!)
  - Build Command: `pip install --upgrade pip && pip install -r requirements.txt`
  - Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT --proxy-headers --forwarded-allow-ips='*'`
  - Health Check Path: `/api/health`
- **Required Env Vars on Render:** `ENVIRONMENT=production`, `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `FRONTEND_URL` (supports comma-separated origins, e.g. `https://orynez.com,https://www.orynez.com`), `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `STORAGE_BUCKET=orynez-learn`, `GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON`, `GOOGLE_DRIVE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_DRIVE_FOLDER_ID`.
- **Frontend (Vercel):** Set `NEXT_PUBLIC_API_URL` to your Render URL (e.g. `https://orynez-learn-api.onrender.com`) and redeploy.

## Backend (systemd, example)

```ini
[Unit]
Description=Orynez Learn API
After=network.target

[Service]
User=orynez
WorkingDirectory=/opt/orynez-learn/backend
EnvironmentFile=/opt/orynez-learn/backend/.env
ExecStart=/opt/orynez-learn/backend/.venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000 --workers 2
Restart=always

[Install]
WantedBy=multi-user.target
```

Nginx reverse-proxy `https://api.yourdomain` → `127.0.0.1:8000`, with HTTPS
via certbot. Set `FRONTEND_URL` to the Vercel URL so CORS allows it.

## Environment

Copy `backend/.env.example` → `.env` on the server. Required in production:

- `DATABASE_URL` - Supabase Postgres (pooler) connection string.
- `JWT_SECRET`, `JWT_REFRESH_SECRET` - long random strings, different from each other.
- `SEED_ADMIN_PASSWORD` - only for the first `python -m app.seed` run; remove afterwards.
- `GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON` / `GOOGLE_DRIVE_SERVICE_ACCOUNT_EMAIL` - when private streaming is enabled (see `docs/google-drive-setup.md`).
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `STORAGE_BUCKET` - when using Supabase storage.

## Frontend (Vercel)

- Root directory: `frontend`.
- Build command: `npm run build`. Output: default Next.js.
- Env: `NEXT_PUBLIC_API_URL=https://api.yourdomain`.

## Migrations on deploy

```bash
python -m app.migrate   # idempotent; tracks applied files in schema_migrations
```

Never edit an applied migration in place - add a new numbered file.

## Backups

- Postgres: nightly `pg_dump` (Supabase has point-in-time recovery on paid plans).
- Uploads: the `backend/uploads/` directory, if used, should be backed up or moved to Supabase Storage.
