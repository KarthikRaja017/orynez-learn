# Video Playback & Resume — Orynez Learn

How lesson videos play, how "continue where you stopped" works, and the
one-time Google setup the owner must do for private streaming.

## How playback works now

Every episode with a video linked plays in one of two modes, chosen
automatically by the backend (`playback_mode` in the episode response):

| Mode | When | Player | Resume position |
|---|---|---|---|
| **Stream** (preferred) | Service-account credential configured (below), or a local file | Orynez Learn HTML5 player (play/pause, seek, speed, fullscreen, prev/next, chapter playlist) | **Yes** — saved as you watch, restored on return |
| **Preview** (fallback) | No streaming credential configured | Google Drive preview embed (`drive.google.com/file/d/<id>/preview`) | No — Google's player does not expose the position |

Stream mode requests `GET /api/drive/stream/{episode_id}`. The backend
checks the student is enrolled (admins always allowed), then proxies
byte ranges from Google Drive with the service account, answering
`206 Partial Content` so seeking works. The Drive file itself can stay
**Restricted** — students never see the Drive link, and only enrolled
students can stream. (This is access control, not DRM: a determined
viewer can still record their screen.)

### Resume behaviour (stream mode)

- Position saves every 5 seconds while playing, on pause, on seek, and
  via `sendBeacon` when the tab closes.
- Reopening the lesson seeks back to the saved position and shows
  "Continue from mm:ss" with a **Start over** option.
- Watching **90%** of a lesson marks it complete automatically (the
  manual "Mark as completed" button still works anytime).
- The student dashboard shows a **Continue watching** row: unfinished
  lessons with a progress bar and "Resume at mm:ss"; clicking opens the
  lesson at the saved position.
- Storage: `episode_progress.progress_seconds` / `duration_seconds`
  (migration `006_video_progress_resume.sql` — run it on the live
  database before/with this release).

## Owner setup for private Drive streaming (one time, ~10 minutes)

Until this is done, lessons use the Preview fallback, which only plays
if each file is shared **"Anyone with the link"** (see §Fallback).
With streaming configured, files can stay private.

1. Go to <https://console.cloud.google.com>, sign in with the Orynez
   Google account, and create/select a project (e.g. `orynez-learn`).
2. **APIs & Services → Library** → enable **Google Drive API**.
3. **IAM & Admin → Service Accounts → Create Service Account**
   (name e.g. `orynez-learn-drive`). No project role is needed.
4. Open the service account → **Keys → Add Key → Create new key → JSON**.
   A key file downloads. Keep it private — never commit it, never put
   it in the frontend.
5. Copy the service-account email (looks like
   `orynez-learn-drive@orynez-learn.iam.gserviceaccount.com`).
6. In Google Drive, right-click the folder containing the course videos
   → **Share** → add that email as **Viewer** (untick "Notify people").
   New files added to the folder inherit access. Files outside a shared
   folder must be shared individually the same way.
   - The Python course videos live in a folder owned by another Google
     account — that account must share the folder (or each file) with
     the service-account email. "Anyone with the link" alone is **not**
     enough for streaming; the service account needs explicit access.
7. Give the backend the credential — set **one** of these in the backend
   environment (`.env` locally, host env vars in production), then
   restart the backend:
   - `GOOGLE_SERVICE_ACCOUNT_JSON` = the whole JSON key file content as
     a single line, **or**
   - `GOOGLE_SERVICE_ACCOUNT_JSON_PATH` = path to the key file stored
     on the server outside the repo.
   (`GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON` / `..._PATH` are accepted too.)
8. Open any lesson as an enrolled student: it should now play in the
   Orynez Learn player with speed control, and reopening it should show
   "Continue from mm:ss".

### Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Lesson still shows the Drive preview player | Credential env var missing/invalid, or backend not restarted. Check the var name and that the JSON is complete. |
| Player error "Google Drive refused access … (403/404)" | The file/folder is not shared with the service-account email (step 6), or the episode's Drive link points at a different file. |
| "Google rejected the service-account credential" | Wrong/rotated key, or Drive API not enabled in that Google Cloud project (step 2). Create a fresh JSON key. |
| Preview player shows "You need access" | Fallback mode and the file is Restricted. Either share "Anyone with the link", or finish the streaming setup above. |
| Video buffers a lot | Large original file. Re-export at 720p H.264 MP4; streaming serves the original bytes (Drive does not transcode for downloads). |

## Fallback: preview mode sharing

With no credential configured, each video file must be shared so the
student's browser can play the embed: Drive → file → **Share** →
General access → **"Anyone with the link"**, role **Viewer**. Anyone
who obtains the link can then watch/download outside Orynez Learn, and
resume position is not tracked inside Google's player (completion,
notes and bookmarks still save). Prefer streaming for paid content.

## Local videos (development / testing)

An episode whose `drive_file_id` is `local:<filename>` streams from the
backend's `MEDIA_DIR` folder (default `backend/media/`, override with
the `MEDIA_DIR` env var) — no Google account needed. This is how
playback is verified locally. Set it directly in the database, e.g.:

```sql
UPDATE course_episodes SET drive_file_id = 'local:sample.mp4' WHERE id = '<episode-id>';
```

with `sample.mp4` placed in `MEDIA_DIR`. The admin UI intentionally
only accepts Drive links, so `local:` episodes are a dev/testing tool,
not a production hosting method.

## Environment variables (backend)

| Variable | Purpose |
|---|---|
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Service-account JSON content (single line) |
| `GOOGLE_SERVICE_ACCOUNT_JSON_PATH` | …or path to the JSON key file |
| `GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON` / `..._PATH` | Accepted aliases |
| `MEDIA_DIR` | Folder for `local:` dev videos (default `backend/media`) |

No frontend env changes are needed; the player uses the existing
`NEXT_PUBLIC_API_URL`.
