# Video Playback & Resume - Orynez Learn

How lesson videos play, how "continue where you stopped" works, and the
one-time Google setup the owner must do for private streaming.

## How playback works now

Playback is **stream-only**. Students never see a Drive link: no Drive
preview/embed URL, no download URL and no Drive file id appears in any
student-facing API response, page or error message. There is no
"Anyone with the link" fallback anymore.

The episode response carries a `stream` object:

```json
"stream": {
  "available": true,
  "url": "/api/drive/stream/<episode_id>?token=<signed-token>",
  "expires_at": "2026-12-19T02:10:00Z"
}
```

- `available: true` when the backend can proxy the video bytes (the
  service-account credential below is configured, or the episode is a
  local `MEDIA_DIR` file that exists). The player plays `stream.url`
  in the Orynez Learn HTML5 player (play/pause, seek, speed,
  fullscreen, prev/next, chapter playlist, bookmarks).
- `available: false` (url/expires_at null) when streaming is not
  configured or no video is linked yet. The player shows a
  "video not available yet" state instead of any Drive embed - finish
  the owner setup below to make lessons playable.

Stream mode requests `GET /api/drive/stream/{episode_id}`. It accepts
either the student's Bearer JWT or the `?token=` signed token from
`stream.url` (a `<video>` element cannot send headers). The token is
an HMAC-SHA256 signature over (user, episode, expiry) using the server
secret, valid for **~10 minutes** and only for that one episode and
that one student; expired, tampered or wrong-episode tokens get
`403`, and the player re-fetches the episode for a fresh token.
Enrollment is re-checked on every stream request (admins always
allowed), then the backend proxies byte ranges from Google Drive with
the service account, answering `206 Partial Content` so seeking
works. The Drive file itself stays **Restricted**.

### Download protection - what it does and does not do

Responses are served `Content-Disposition: inline` with
`Cache-Control: private, no-store`, there is no direct file URL, and
the signed stream URL stops working after ~10 minutes and only ever
worked for the enrolled student it was issued to. That stops casual
downloading, link sharing and "open in Drive" copying - the realistic
leaks for a course like this.

Honest limit: this is access control, not DRM. **Screen recording
cannot be prevented by any web player** - a determined viewer can
record what plays on their screen, and no website (YouTube included,
without a full DRM stack) can stop that. Do not promise students or
partners stronger protection than this.

### Bookmarks

Students can bookmark a named position inside the player (e.g.
"Important formula" at 12:34). Bookmarks are persisted per student
(`video_bookmarks` table, migration `008_video_bookmarks.sql` - also
in the one-file sync SQL) and returned with the episode payload, so
they are there on return and on other devices. API:
`GET/POST /api/student/bookmarks`, `PATCH/DELETE
/api/student/bookmarks/{id}` - always only the signed-in student's
own bookmarks. If migration 008 has not run yet, reads return an
empty list and writes return `503` with setup instructions instead of
erroring.

### Resume behaviour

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
  (migration `006_video_progress_resume.sql` - run it on the live
  database before/with this release).

## Owner setup for private Drive streaming (one time, ~10 minutes)

Until this is done, lessons simply show as not available
(`stream.available: false`) - students are never sent to Drive.
With streaming configured, files can stay private. The setup itself
is unchanged from before: service account + folder share.

1. Go to <https://console.cloud.google.com>, sign in with the Orynez
   Google account, and create/select a project (e.g. `orynez-learn`).
2. **APIs & Services → Library** → enable **Google Drive API**.
3. **IAM & Admin → Service Accounts → Create Service Account**
   (name e.g. `orynez-learn-drive`). No project role is needed.
4. Open the service account → **Keys → Add Key → Create new key → JSON**.
   A key file downloads. Keep it private - never commit it, never put
   it in the frontend.
5. Copy the service-account email (looks like
   `orynez-learn-drive@orynez-learn.iam.gserviceaccount.com`).
6. In Google Drive, right-click the folder containing the course videos
   → **Share** → add that email as **Viewer** (untick "Notify people").
   New files added to the folder inherit access. Files outside a shared
   folder must be shared individually the same way.
   - The Python course videos live in a folder owned by another Google
     account - that account must share the folder (or each file) with
     the service-account email. "Anyone with the link" alone is **not**
     enough for streaming; the service account needs explicit access.
7. Give the backend the credential - set **one** of these in the backend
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

| Symptom                                                    | Cause / fix                                                                                                                     |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Lesson shows "video not available yet"                     | Credential env var missing/invalid, or backend not restarted. Check the var name and that the JSON is complete.                 |
| Player error "This video is not available right now"       | The file/folder is not shared with the service-account email (step 6), or the episode's Drive link points at a different file.  |
| "Google rejected the service-account credential"           | Wrong/rotated key, or Drive API not enabled in that Google Cloud project (step 2). Create a fresh JSON key.                     |
| Video stops / "link has expired" after pausing a long time | The signed stream token lasts ~10 minutes; reopening or reloading the lesson issues a fresh one automatically.                  |
| Video buffers a lot                                        | Large original file. Re-export at 720p H.264 MP4; streaming serves the original bytes (Drive does not transcode for downloads). |

## Sharing settings on Drive

Keep every course file/folder **Restricted** and shared only with the
service-account email as Viewer. Do **not** set "Anyone with the
link": students never receive a Drive link, and link-sharing would
only weaken the protection above. (Files shared that way earlier can
be set back to Restricted once streaming works.)

## Local videos (development / testing)

An episode whose `drive_file_id` is `local:<filename>` streams from the
backend's `MEDIA_DIR` folder (default `backend/media/`, override with
the `MEDIA_DIR` env var) - no Google account needed. This is how
playback is verified locally. Set it directly in the database, e.g.:

```sql
UPDATE course_episodes SET drive_file_id = 'local:sample.mp4' WHERE id = '<episode-id>';
```

with `sample.mp4` placed in `MEDIA_DIR`. The admin UI intentionally
only accepts Drive links, so `local:` episodes are a dev/testing tool,
not a production hosting method.

## Environment variables (backend)

| Variable                                         | Purpose                                                  |
| ------------------------------------------------ | -------------------------------------------------------- |
| `GOOGLE_SERVICE_ACCOUNT_JSON`                    | Service-account JSON content (single line)               |
| `GOOGLE_SERVICE_ACCOUNT_JSON_PATH`               | …or path to the JSON key file                            |
| `GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON` / `..._PATH` | Accepted aliases                                         |
| `MEDIA_DIR`                                      | Folder for `local:` dev videos (default `backend/media`) |

No frontend env changes are needed; the player uses the existing
`NEXT_PUBLIC_API_URL`.
