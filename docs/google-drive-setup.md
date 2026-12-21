# Google Drive Setup Guide - Orynez Learn

This guide covers everything needed to host course videos on Google Drive
for Orynez Learn, what is and is not protected, and how private-video
streaming works. **For the current playback/resume behaviour and the
owner setup checklist, see `docs/video-playback.md`** - it supersedes
the v1 notes below where they differ.

## 1. What playback does

- An admin pastes a standard Google Drive **share link** into an episode.
- The backend extracts the **file ID** automatically and builds:
  - **Preview URL** (embedded player): `https://drive.google.com/file/d/{FILE_ID}/preview`
  - **Download URL**: `https://drive.google.com/uc?export=download&id={FILE_ID}`
- With a service-account credential configured, the watch page plays the
  video in the Orynez Learn HTML5 player, streamed through the backend
  (`GET /api/drive/stream/{episode_id}`, Range/206) with resume support.
  Without credentials it falls back to embedding the Drive preview
  player in an `<iframe>` (no resume inside Google's player).
- **No Drive credentials are stored in the frontend.** File IDs and URLs are
  data, not secrets; the service-account credential (when used) lives only in
  the backend `.env`.

## 2. Create a Google Cloud project

1. Go to https://console.cloud.google.com and sign in with the Orynez Google account.
2. Create a new project, e.g. `orynez-learn`.
3. In **APIs & Services → Library**, enable **Google Drive API**.
4. Enable **Google Drive API**
   quotas review - the default quota is enough for a small LMS.

## 3. Create a service account (for private streaming)

1. **IAM & Admin → Service Accounts → Create Service Account**.
   Name it e.g. `orynez-learn-drive`.
2. No role is needed at project level; access is granted per file/folder by sharing.
3. **Keys → Add Key → JSON**. Download the JSON key file.
4. Store it **server-side only**:
   - Either set `GOOGLE_DRIVE_SERVICE_ACCOUNT_JSON` in the backend `.env` to
     the JSON content (single line), or place the file on the server outside
     the repo and point to it.
   - Copy the service-account email (looks like
     `orynez-learn-drive@orynez-learn.iam.gserviceaccount.com`) into
     `GOOGLE_DRIVE_SERVICE_ACCOUNT_EMAIL`.
5. **Never commit the JSON key, never put it in frontend code or env files
   shipped to the browser.**

## 4. Share Drive folders/files with the service account

1. In Google Drive, create a folder per course, e.g. `Orynez Learn / Python Foundations`.
2. Upload the video files (MP4 recommended; Drive transcodes for the preview player).
3. Right-click the folder → **Share** → add the **service-account email** as
   **Viewer**. Tick "Notify people" off (service accounts don't read mail).
4. Files uploaded later into a shared folder inherit the folder sharing.
   For files uploaded elsewhere, share each file the same way.

## 5. Set sharing permissions per video (v1)

The v1 embedded player needs the video to be viewable by the person watching
it in their browser. Two options:

| Option                                   | How                                                                 | Who can watch                                                                                               |
| ---------------------------------------- | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| **A. Anyone with the link (v1 default)** | File → Share → General access → "Anyone with the link", role Viewer | Anyone who has the link (including a student who shares it). Simple, works today.                           |
| **B. Restricted (with streaming)**       | File shared only with the service account (see §7)                  | Only via the authenticated backend stream, enrolled students only. **Live** - see `docs/video-playback.md`. |

**Recommended v1 setup:** use option A for launch, keep the course itself
gated by enrollment in Orynez Learn (students only see episodes for courses
they are enrolled in), and move high-value content to option B when the
streaming endpoint is implemented.

## 6. How file-ID extraction works

`backend/app/drive.py::extract_drive_file_id` accepts:

- `https://drive.google.com/file/d/{ID}/view?usp=sharing` → `{ID}`
- `https://drive.google.com/file/d/{ID}/preview` → `{ID}`
- `https://drive.google.com/open?id={ID}` → `{ID}`
- A bare file ID (`{ID}`) pasted directly.

Anything else is rejected with `INVALID_DRIVE_URL` when saving the episode.
Extraction is unit-tested (`backend/tests/test_api.py::test_drive_extraction`).

## 7. Private-video streaming (Range requests) - live

Implemented at `GET /api/drive/stream/{episode_id}` (alias:
`/api/student/drive/stream/{episode_id}`). It enforces enrollment before
revealing anything, proxies ranges from Drive with the service account,
and returns 503 `STREAMING_NOT_CONFIGURED` when no credential is set so
the player falls back to the preview embed. Setup steps:
`docs/video-playback.md`.

Planned flow:

```
Browser (JWT) → GET /api/student/drive/stream/{episode_id}  [Range: bytes=0-…]
  → backend checks enrollment (403 if not enrolled)
  → backend uses the service-account credential to call Drive API
      files.get(fileId, alt="media") with the same Range header
  → backend streams bytes back with 206 Partial Content + Content-Range
```

Implementation notes:

- No extra dependency: the service-account OAuth flow (RS256 JWT ->
  access token -> Drive `files.get?alt=media`) is implemented with the
  standard library in `backend/app/drive.py`.
- `drive.py::parse_range_header` parses `bytes=start-end`, `bytes=start-`
  and suffix ranges (`bytes=-N`); range streaming, resume and
  auto-completion are covered by `backend/tests/test_video_playback.py`.
- The player would then use the backend URL as its `<video src>`, so the
  Drive file itself can stay **Restricted** and the raw Drive link is never
  exposed to the browser.
- This is **not DRM**: a determined viewer can still record the screen or
  save the streamed bytes. Do not market it as download prevention.

## 8. Common errors and fixes

| Symptom                                           | Cause                                                                      | Fix                                                                                       |
| ------------------------------------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Player shows "You need access" / "Request access" | File is Restricted and the viewer's Google account lacks access            | Use option A sharing, or share the file with the student's Google account                 |
| Player shows a blank/grey box                     | File still processing (large upload) or unsupported format                 | Wait for Drive processing; use MP4 (H.264)                                                |
| `INVALID_DRIVE_URL` when saving an episode        | Link is not a standard Drive file link (e.g. a folder link or a Docs link) | Open the video in Drive → Share → Copy link; use the `/file/d/…` link                     |
| "Download quota exceeded"                         | Too many downloads of the same file in 24 h                                | Avoid the `uc?export=download` URL for playback; use the preview embed only               |
| 403 from Drive API (streaming)                    | Service account not shared on the file/folder                              | Share the folder with the service-account email (§4)                                      |
| Video plays but no speed control                  | Drive preview player limits controls                                       | Expected in v1; the native player with the streaming endpoint (§7) restores full controls |

## 9. What is NOT protected in v1

- **No DRM and no download prevention.** With "Anyone with the link"
  sharing, anyone with the URL can open or download the video.
- **Links can be shared** by a student outside the platform.
- **The Drive preview player** (fallback mode) does not report playback
  position to Orynez Learn, so exact second-level resume needs the
  streaming player (§7) - configure the service account to get it.
- Completion is manual ("Mark as completed") **or automatic at 90%
  watched** in stream mode.

## 10. Checklist before publishing a course

- [ ] Drive API enabled in the Google Cloud project
- [ ] Videos uploaded as MP4, processing finished in Drive
- [ ] Each video shared with the service-account email as Viewer (streaming), or "Anyone with the link" (preview fallback only)
- [ ] Episode saved in Orynez Learn and the file ID extracted (shown in the admin episode list)
- [ ] Preview the course as a test student and play each episode
