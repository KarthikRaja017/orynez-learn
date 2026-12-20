# Certificates - where to create, upload and issue

Everything lives in **Admin → Certificates** (left sidebar, "People" section).

## 1. Upload a certificate template (your design)

Admin → Certificates → **Certificate templates** card (right side):

1. **Template name** - e.g. "Orynez Learn - Completion Certificate".
2. **Design file** - upload your certificate design as PNG, JPEG, WebP or
   PDF (up to 10 MB). The real file type is verified from the file
   contents, not the name.
3. Optionally tick **Use as default template** - new certificates then use
   this design automatically.
4. Click **Upload template**. Uploaded templates are listed under the form;
   you can **Make default** or delete any of them.

Placeholders you can print on the design: `{{student_name}}`,
`{{course_title}}`, `{{issued_at}}`, `{{certificate_id}}`,
`{{completion_percent}}`. (The uploaded file is stored as-is and given to
the student as the downloadable certificate; keep the student's name area
in the design if you generate per-student files externally.)

Storage: Supabase Storage when `SUPABASE_URL` +
`SUPABASE_SERVICE_ROLE_KEY` are set (bucket `STORAGE_BUCKET`, path
`certificates/<file>`); otherwise `backend/uploads/certificates/`, served
by the backend. Same pattern as avatars (`docs/avatar-storage.md`).

## 2. Issue a certificate to a student

Admin → Certificates → **Issue a certificate** card (left side):

1. Select the **Student**, the **Course**, and optionally a **Template**
   (default is used when none is chosen).
2. Click **Issue certificate**. The student is notified and the
   certificate appears in their **Certificates** page with a
   **Download certificate** button (when a template file is attached)
   and a public verification link.

Certificates also issue **automatically** when a student reaches the
course's certificate completion requirement (set per course in
Admin → Courses). Manual issue is an admin override and records the
student's actual completion percent.

## 3. Revoke

In the issued-certificates table, click **Revoke**. The certificate stays
listed with a Revoked badge, the student sees it as revoked, and the
public verify page (`/verify/<certificate_id>`) reports it as no longer
valid. Issuing again to the same student + course reactivates it.

## Database

Templates/revoke need migration `007_certificate_templates.sql`. If your
database is behind (any "column does not exist" error), run the one-file
sync instead - see README "Database out of date?" - it includes 007 and
is safe to re-run.
