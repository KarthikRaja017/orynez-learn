-- 007: certificate templates + issue/revoke management.
-- Admin uploads a certificate template (image/PDF) under
-- Admin -> Certificates -> Templates, then issues certificates to a
-- student for a course (optionally with a chosen template). Certificates
-- can be revoked; the public verify page then reports them as revoked.
-- Idempotent: safe to re-run.
CREATE TABLE IF NOT EXISTS certificate_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  description TEXT,
  file_url TEXT NOT NULL,
  file_name VARCHAR(300),
  content_type VARCHAR(100),
  placeholders JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_default BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_cert_templates_default
  ON certificate_templates(is_default, created_at DESC);

ALTER TABLE certificates
  ADD COLUMN IF NOT EXISTS template_id UUID REFERENCES certificate_templates(id) ON DELETE SET NULL;
ALTER TABLE certificates
  ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'issued';
ALTER TABLE certificates
  ADD COLUMN IF NOT EXISTS issued_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE certificates
  ADD COLUMN IF NOT EXISTS revoked_at TIMESTAMPTZ;
CREATE INDEX IF NOT EXISTS idx_cert_status ON certificates(status);

-- RLS: same policy as 005 (backend connects as owner, public API locked).
ALTER TABLE certificate_templates ENABLE ROW LEVEL SECURITY;
