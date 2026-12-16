-- 005_enable_rls.sql
-- Production hardening: enable Row-Level Security on every table in the
-- public schema, with NO permissive policies.
--
-- Why: on Supabase, tables in `public` without RLS are readable/writable by
-- anyone holding the project URL + anon key through the auto-generated
-- PostgREST API (Supabase advisor: "rls_disabled_in_public", critical).
-- This includes users and refresh_tokens.
--
-- Why this does not break the app: the FastAPI backend connects directly
-- to Postgres via DATABASE_URL as the table owner (locally) / postgres role
-- (Supabase), both of which bypass RLS. The frontend never uses the
-- Supabase anon key. Enabling RLS with no policies therefore locks the
-- public API completely while the application keeps working unchanged.
--
-- Idempotent: safe to run more than once. New tables added by future
-- migrations must enable RLS in their own migration.

DO $$
DECLARE
  t record;
BEGIN
  FOR t IN
    SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
  END LOOP;
END $$;
