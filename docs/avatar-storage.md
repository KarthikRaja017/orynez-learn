# Profile photos (avatars) - storage & env

Every user (student or admin) can upload a profile photo at **My profile**
(`/profile`, from the header menu or the sidebar card). The photo is shown
wherever that user appears - header menu, sidebar, admin student list and
student detail - with coloured initials as the fallback when there is no
photo. No database migration is needed: the existing
`users.profile_image_url` column (migration 001) stores the avatar URL, and
it is included in the login / `GET /api/auth/me` payloads.

## How an upload flows

1. The browser validates the file (PNG / JPEG / WebP, ≤ 5 MB, ≥ 200×200),
   lets the user drag/zoom a square crop, and renders a 512×512 JPEG on a
   canvas - so uploads are small (~50–150 KB).
2. `POST /api/auth/me/avatar` (multipart, field `file`, bearer auth) checks
   the size (≤ 2 MB) and sniffs the real image type from the magic bytes -
   the filename and declared content type are never trusted, and SVG/GIF
   are rejected. The stored filename is a random UUID, never user input.
3. The returned user payload replaces the stored session user, so the
   header/sidebar update immediately without re-login.
4. `DELETE /api/auth/me/avatar` clears the photo (initials return).

## Where the bytes live

Two modes, chosen automatically from the backend environment:

| Mode                                              | When                                                       | Stored value in `profile_image_url`                                                                                     |
| ------------------------------------------------- | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| **Supabase Storage** (recommended for production) | `SUPABASE_URL` **and** `SUPABASE_SERVICE_ROLE_KEY` are set | Public URL: `{SUPABASE_URL}/storage/v1/object/public/{STORAGE_BUCKET}/avatars/<uuid>.<ext>`                             |
| **Local disk** (default / dev)                    | Either variable is empty                                   | Relative path `/api/auth/avatars/<uuid>.<ext>`, served by the backend from the uploads dir with immutable cache headers |

### Supabase setup

1. Create a **public** bucket named by `STORAGE_BUCKET` (default
   `orynez-learn`) in the Supabase dashboard → Storage. Public read is
   required because avatar `<img>` tags load without auth headers; writes
   only ever happen server-side with the service-role key.
2. Set in the backend `.env` (never commit real values):

   ```ini
   SUPABASE_URL=https://<project-ref>.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=<service role key - server only>
   STORAGE_BUCKET=orynez-learn
   ```

3. Restart the backend. New uploads go to `avatars/` in that bucket;
   replacing a photo uploads a new object (old objects are not deleted
   from Supabase - prune `avatars/` occasionally if it matters).

### Local-disk setup

Nothing to configure: files land in `backend/uploads/avatars/`
(`settings.UPLOAD_DIR`). Override the root with the `UPLOAD_DIR`
environment variable, e.g. a persistent volume in production:

```ini
UPLOAD_DIR=/data/orynez-learn-uploads
```

> ⚠️ On ephemeral hosts (containers without a volume, serverless) local
> avatars disappear on redeploy while the DB still points at them - the UI
> falls back to initials, but use Supabase Storage there instead.

## Notes

- The frontend resolves relative avatar paths against
  `NEXT_PUBLIC_API_URL`; absolute (Supabase) URLs are used as-is.
- Admins editing a student can still set `profile_image_url` directly via
  the student API; a student's own upload simply overwrites it.
- Validation is covered by `backend/tests/test_avatar.py`
  (type sniffing, SVG/GIF rejection, empty/oversize, auth, replace/remove,
  path-traversal-safe serving).
