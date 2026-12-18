# Python Programming — Complete Beginner Course (seeded course)

The Python course is seeded into Orynez Learn itself — it is a normal
course in the catalogue (Programming category, Beginner, Published), not a
separate page. Students see it after an admin enrols them (it also appears
in dashboard recommendations because its visibility is `public`).

## Contents

- **10 chapters**: Course Introduction; Installing Python & Getting
  Started; Variables; Numbers in Python; Strings — Handling Text; Logic &
  Conditional Flow; Data Structures; Loops; Functions; Object-Oriented
  Programming.
- **69 video lessons** (Google Drive `.mp4`/`.m4v`), with clean titles
  derived from the source filenames.
- **11 Exercise/Quiz text files**, attached as downloadable **resources**
  to the final (Section Review) lesson of their chapter — students open
  them from that lesson's **Resources** tab on the watch page. The host
  lesson's description names the attached files.
- Course cover: `frontend/public/course_covers/python-programming.svg`
  (stored as the course thumbnail/banner URL).

The full structure, including every Drive file ID, is embedded in the repo
at `backend/app/data/python_course.json`; the importer is
`backend/app/seed_python_course.py`. Video access for this course was
confirmed by the owner with the content provider, so lessons link to the
Drive files directly (same `drive_url`/`drive_file_id` model as
admin-created episodes; the watch page embeds the Drive preview player).
As with all Drive lessons, the files must be shared "Anyone with the
link" (or the private-streaming setup in `docs/google-drive-setup.md`)
for playback to work for students.

## Run it (Windows PowerShell)

Prerequisites: migrations applied and the base seed run, with
`DATABASE_URL` set in `backend/.env` (see the README quick start).

```powershell
cd backend
.\.venv\Scripts\Activate.ps1
python -m app.migrate            # if not already applied
python -m app.seed               # roles, categories, super admin (if not already run)
python -m app.seed_python_course # create/update the Python course
```

Preview without writing anything:

```powershell
python -m app.seed_python_course --dry-run
```

Expected output:

```
Python course created: Python Programming — Complete Beginner Course (id …)
  chapters: 10 (10 created, 0 updated)
  lessons:  69 (69 created, 0 updated)
  exercise/quiz resources attached: 11
```

## Idempotency / re-running

Safe to re-run any time (e.g. after pulling updates). The course is
matched by exact title, chapters by chapter number and lessons by Drive
file ID; rows are updated in place, never duplicated. Enrollments and
student progress are untouched. Resources an admin added by hand to a
lesson are preserved; pre-existing extra episodes in a seeded chapter are
renumbered after the seeded lessons instead of being deleted.

After seeding, enrol students from **Admin → Enrollments** (or bulk
enrol) and they will see the course on their dashboard.
