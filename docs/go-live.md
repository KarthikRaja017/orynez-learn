# Go-Live Checklist - Orynez Learn

## Before launch

- [ ] PostgreSQL provisioned (Supabase or managed Postgres); migrations 001–004 applied; `python -m app.seed` run once.
- [ ] Strong `JWT_SECRET` / `JWT_REFRESH_SECRET` set; dev defaults removed.
- [ ] Super admin created via `SEED_ADMIN_PASSWORD`, then the variable removed from the server env.
- [ ] `FRONTEND_URL` set to the real frontend origin; CORS checked.
- [ ] Google Drive setup followed: see `docs/google-drive-setup.md` - videos uploaded, shared "Anyone with the link", file IDs extracting, preview playback tested as a student.
- [ ] At least one published course with chapters/episodes; test student enrolled and able to complete the full flow (watch → complete → quiz → certificate).
- [ ] Certificate verification page tested (`/verify/{certificate_id}`).
- [ ] Report exports tested (CSV / Excel / PDF).
- [ ] Backend tests green: `python -m pytest tests/ -q`.
- [ ] Frontend build green: `npm run build`, `npx tsc --noEmit`.
- [ ] No secrets in the repo: `grep -r "SEED_ADMIN_PASSWORD=" --include="*.env" .` should show nothing committed; check `.env` files are git-ignored.

## Sample admin creation procedure

```bash
# On the server, with a strong password in the environment only:
SEED_ADMIN_EMAIL=admin@orynezlearn.com SEED_ADMIN_PASSWORD='<strong-password>' python -m app.seed
# Log in at /login, then change the password via Profile → Change password (API: POST /api/auth/change-password).
# Create further admins in the database with the ADMIN role (admin user management UI is a planned extension).
```

## Known limitations at launch (v1)

- No DRM / download prevention for Drive videos (see `docs/google-drive-setup.md` §9).
- Playback-position resume is limited by the Drive preview player.
- Completion is manual ("Mark as Completed"); watch-% auto-completion is designed, not implemented.
- Multi-org / multi-instructor / paid courses are designed for, not implemented.
- Email sending is not wired (notifications are in-app only in v1).
- Admin user management (creating other admins) is via seed/DB in v1.
