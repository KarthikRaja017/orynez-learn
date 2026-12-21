# Orynez - Website + Orynez Learn (one project)

**Tagline:** Learn. Grow. Achieve. · **Powered by Orynez**

One Next.js project serves both the **Orynez company website** (original
orynez.com design, preserved) and the **Orynez Learn LMS**. Students learn
through Google Drive-hosted video episodes organised into chapters and
courses; admins manage content, students, enrollments, assessments,
certificates, announcements and reports.

## Route map

**Website** (original design; `frontend/src/app/(site)/`, components in
`frontend/src/site/components/`, scoped CSS in `frontend/src/site/styles/`,
images in `frontend/public/site/`):

| Route                                                                                                     | Page                                                                 |
| --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| `/`                                                                                                       | Website home                                                         |
| `/products`, `/products/[slug]`                                                                           | Products (NahiQ, Orynez Learn, Trivon, Rivaa, Orynez Daily, Unifloq) |
| `/services`, `/services/website-development`, `/services/web-applications`, `/services/digital-marketing` | Services (`/services/orynez-learn` redirects to `/learn`)            |
| `/industries`, `/industries/[slug]`                                                                       | Industries                                                           |
| `/learn`                                                                                                  | Orynez Learn marketing page (Python course, Login to access)         |
| `/learn/workshops/astra-ai-swift`                                                                         | Past workshop (11 Oct 2026)                                          |
| `/about`, `/careers`, `/contact`                                                                          | Company                                                              |
| `/privacy`, `/terms`, `/security`                                                                         | Legal / security                                                     |

**Learn app** (unchanged core UI; outside the `(site)` route group):

| Route                                                                  | Page                                                        |
| ---------------------------------------------------------------------- | ----------------------------------------------------------- |
| `/login`                                                               | Student / admin login (all website Login CTAs point here)   |
| `/dashboard`, `/my-courses`, `/learn/[courseId]`, `/watch/[episodeId]` | Student learning                                            |
| `/quiz/[assessmentId]`, `/certificates`, `/notes`, `/notifications`    | Student tools                                               |
| `/verify`, `/verify/[certId]`                                          | Public certificate verification                             |
| `/admin/**`                                                            | Admin portal (auth-guarded; there is no website admin page) |

Website CSS is scoped under `.orynez-site` with `--site-*` variables and is
imported only by the `(site)` layout, so it cannot leak into Learn pages.
Fonts: Inter + Space Grotesk (website), Sora + Figtree (Learn), all loaded
in the root layout as CSS variables.

## Monorepo

```
orynez-learn/
├── frontend/     Next.js 16 App Router, React 19, TypeScript.
│                 Website: original vanilla CSS (scoped), Inter + Space Grotesk.
│                 Learn: Tailwind CSS 4, Sora + Figtree, Framer Motion,
│                 Lucide icons, Recharts. Light student portal + admin.
├── backend/      Python FastAPI, Pydantic, raw SQL via psycopg (NO ORM),
│                 bcrypt, JWT access + refresh, slowapi rate limiting.
├── migrations/   PostgreSQL 001–007 (UUID primary keys, FKs, indexes, uniques,
│                 RLS hardening in 005, video resume in 006, certificate
│                 templates in 007).
└── docs/         go-live.md, google-drive-setup.md (separate, complete).
```

## Quick start - Windows (PowerShell)

> The backend was developed and verified on real PostgreSQL 16. For Windows,
> install PostgreSQL 16 from postgresql.org, then:

```powershell
# 1. Database
psql -U postgres -c "CREATE USER orynez_learn PASSWORD 'CHANGE_ME';"
psql -U postgres -c "CREATE DATABASE orynez_learn OWNER orynez_learn;"

# 2. Backend
cd backend
python -m venv .venv; .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env        # fill DATABASE_URL, JWT secrets, SEED_ADMIN_PASSWORD
python -m app.migrate         # applies migrations 001-007
python -m app.seed            # roles, permissions, categories, super admin
python -m app.seed_python_course  # Python Programming course (10 chapters,
                              # 69 lessons, 11 exercise/quiz resources;
                              # idempotent - see docs/python-course.md)
uvicorn app.main:app --reload --port 8000

# 3. Frontend
cd ..\frontend
npm install
copy .env.example .env.local  # NEXT_PUBLIC_API_URL=http://localhost:8000
                              # Optional overrides (see .env.example):
                              # NEXT_PUBLIC_LEARN_APP_URL (website Login CTAs,
                              #   default internal /login)
                              # NEXT_PUBLIC_ORYNEZ_WEBSITE_URL ("by Orynez"
                              #   links, default internal /)
                              # NEXT_PUBLIC_SITE_URL (sitemap/robots base)
npm run dev                   # http://localhost:3000  (website home;
                              # Learn login at http://localhost:3000/login)
```

Seeded super admin: the email in `SEED_ADMIN_EMAIL` (default
`admin@orynezlearn.com`) with the password from `SEED_ADMIN_PASSWORD`.
**Set a strong password in `.env` before seeding; it is never committed.**

## Database out of date? ("column ... does not exist" errors)

If the backend logs a 500 like
`psycopg.errors.UndefinedColumn: column p.progress_seconds does not exist`,
your database is behind the code (a migration was not run). Fix it in one
paste - **do not delete or recreate the database, your data stays**:

1. Open the Supabase dashboard → **SQL Editor**.
2. Paste the whole file
   [`backend/migrations/manual/2026-12-18-sync-schema.sql`](backend/migrations/manual/2026-12-18-sync-schema.sql)
   and click **Run**. It combines migrations 001–007: creates missing
   tables, adds missing columns (including `progress_seconds` and the
   certificate template fields), adds indexes and enables RLS.
3. Restart the backend.

The file is idempotent - safe to run repeatedly; it never drops tables,
columns or data. The app also degrades gracefully before you run it
(episode/dashboard/progress endpoints fall back instead of 500ing), but
run it so resume positions and certificate templates work fully.

## Roles

| Role        | Access                                                                                                    |
| ----------- | --------------------------------------------------------------------------------------------------------- |
| SUPER_ADMIN | Everything: admins, students, courses, reports, settings, permissions                                     |
| ADMIN       | Courses, chapters, episodes, students, enrollments, assessments, announcements, reports (per permissions) |
| STUDENT     | Only courses they are enrolled in - enforced on the backend, not just the UI                              |

## Key features

- **Courses / chapters / episodes** - CRUD, duplicate, publish/unpublish, reorder, preview.
- **Seeded Python course** - "Python Programming - Complete Beginner Course"
  (10 chapters, 69 Drive video lessons, 11 exercise/quiz resources) via
  `python -m app.seed_python_course`; see [docs/python-course.md](docs/python-course.md).
- **Google Drive video** - paste a share link; the file ID is extracted
  automatically and the Drive preview player is embedded. Full setup guide:
  [`docs/google-drive-setup.md`](docs/google-drive-setup.md). Private-video
  authenticated streaming is designed (Range-request endpoint skeleton at
  `GET /api/student/drive/stream/{episode_id}`) but **not** live in v1 - see the guide.
- **Progress engine** - per-episode upsert (no duplicate records), manual
  completion only (opening a video never completes it), chapter/course math
  (e.g. 25/50 episodes = 50%).
- **Assessments** - MCQ quizzes, passing %, time limits, max attempts, scored attempts.
- **Certificates** - Admin → Certificates: upload certificate templates
  (image/PDF), issue to a selected student + course, revoke; also issued
  automatically when the course completion requirement is met. Students
  download from their Certificates page; public verification at
  `/verify/{certificate_id}` exposes no account info and fails for revoked
  certificates. See [docs/certificates.md](docs/certificates.md).
- **Notifications & announcements** - platform-wide and course-specific, with
  an in-app notification centre.
- **Reports** - student and course reports with date/course filters, exported
  as CSV, Excel (.xlsx) and PDF.
- **Bulk students** - CSV/Excel upload; temporary passwords generated once,
  hashed with bcrypt, never stored in plain text.

## API docs

Run the backend and open http://localhost:8000/docs (Swagger) or
http://localhost:8000/redoc.

## Testing

```powershell
cd backend
python -m pytest tests/ -q        # 51 tests: auth/roles, enrollment access,
                                   # progress math + duplicates, Drive extraction,
                                   # quiz scoring, certificates, report exports
cd ..\frontend
npx tsc --noEmit
npm run build
```

## Docs

- [DEPLOYMENT.md](DEPLOYMENT.md) - production deployment (Vercel + VPS/Supabase).
- [docs/go-live.md](docs/go-live.md) - pre-launch checklist.
- [docs/google-drive-setup.md](docs/google-drive-setup.md) - Google Drive setup, sharing, streaming design, errors.
- [docs/python-course.md](docs/python-course.md) - seeded Python Programming course: contents, seed commands, idempotency.
- [docs/certificates.md](docs/certificates.md) - where to upload certificate templates, issue and revoke certificates.

## What still needs live keys

- **Google Cloud / Drive** - service-account credentials for private-video
  streaming (v1 works with "Anyone with the link" Drive sharing; see the guide).
- **Supabase** - optional; local Postgres works without it. Set
  `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` when moving to hosted Postgres/storage.
- No payment provider is wired in v1 (future multi-org/paid courses are
  designed for, not implemented).
