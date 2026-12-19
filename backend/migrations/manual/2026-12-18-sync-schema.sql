-- =====================================================================
-- ORYNEZ LEARN — ONE-FILE SCHEMA SYNC (migrations 001-008 combined)
-- Generated 2026-12-18. Fixes errors like:
--   psycopg.errors.UndefinedColumn: column p.progress_seconds does not exist
--
-- HOW TO RUN (Supabase): Dashboard -> SQL Editor -> paste this whole
-- file -> Run. Then restart the backend.
--
-- SAFE + IDEMPOTENT: creates missing tables, adds missing columns,
-- adds missing indexes, enables Row-Level Security. It never drops
-- tables or columns and never deletes data, so it is safe to run
-- repeatedly on the existing production database.
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ---------- Tables (created only if missing) ----------

CREATE TABLE IF NOT EXISTS roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(50) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
  PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name VARCHAR(200) NOT NULL,
  username VARCHAR(100) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(30),
  password_hash VARCHAR(255) NOT NULL,
  profile_image_url TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','suspended')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS user_roles (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, role_id)
);

CREATE TABLE IF NOT EXISTS refresh_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash VARCHAR(255) NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES users(id) ON DELETE SET NULL,
  actor_type VARCHAR(20) NOT NULL DEFAULT 'user',
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(100),
  entity_id VARCHAR(100),
  old_values JSONB,
  new_values JSONB,
  ip_address VARCHAR(64),
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS platform_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key VARCHAR(100) NOT NULL UNIQUE,
  value TEXT,
  description TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS course_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(150) NOT NULL UNIQUE,
  slug VARCHAR(150) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(50),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(300) NOT NULL,
  subtitle VARCHAR(500),
  description TEXT,
  thumbnail_url TEXT,
  banner_url TEXT,
  category_id UUID REFERENCES course_categories(id) ON DELETE SET NULL,
  instructor_name VARCHAR(200),
  instructor_bio TEXT,
  difficulty VARCHAR(20) NOT NULL DEFAULT 'Beginner' CHECK (difficulty IN ('Beginner','Intermediate','Advanced','All Levels')),
  estimated_duration_minutes INT NOT NULL DEFAULT 0,
  learning_objectives JSONB NOT NULL DEFAULT '[]'::jsonb,
  prerequisites JSONB NOT NULL DEFAULT '[]'::jsonb,
  what_you_will_learn JSONB NOT NULL DEFAULT '[]'::jsonb,
  status VARCHAR(20) NOT NULL DEFAULT 'Draft' CHECK (status IN ('Draft','Published','Archived')),
  visibility VARCHAR(20) NOT NULL DEFAULT 'enrolled' CHECK (visibility IN ('public','enrolled','hidden')),
  certificate_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  certificate_min_completion_percent INT NOT NULL DEFAULT 100 CHECK (certificate_min_completion_percent BETWEEN 0 AND 100),
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS course_chapters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title VARCHAR(300) NOT NULL,
  description TEXT,
  thumbnail_url TEXT,
  chapter_number INT NOT NULL DEFAULT 1,
  objectives JSONB NOT NULL DEFAULT '[]'::jsonb,
  duration_minutes INT NOT NULL DEFAULT 0,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (course_id, chapter_number)
);

CREATE TABLE IF NOT EXISTS course_episodes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id UUID NOT NULL REFERENCES course_chapters(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title VARCHAR(300) NOT NULL,
  description TEXT,
  episode_number INT NOT NULL DEFAULT 1,
  drive_url TEXT,
  drive_file_id VARCHAR(200),
  thumbnail_url TEXT,
  duration_seconds INT NOT NULL DEFAULT 0,
  objectives JSONB NOT NULL DEFAULT '[]'::jsonb,
  resources JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_preview BOOLEAN NOT NULL DEFAULT FALSE,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (chapter_id, episode_number)
);

CREATE TABLE IF NOT EXISTS course_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','inactive','completed')),
  start_date DATE,
  end_date DATE,
  enrolled_by UUID REFERENCES users(id) ON DELETE SET NULL,
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (student_id, course_id)
);

CREATE TABLE IF NOT EXISTS episode_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  episode_id UUID NOT NULL REFERENCES course_episodes(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  last_position_seconds INT NOT NULL DEFAULT 0,
  duration_seconds INT NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ,
  last_accessed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (student_id, episode_id)
);

CREATE TABLE IF NOT EXISTS learning_activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  episode_id UUID REFERENCES course_episodes(id) ON DELETE CASCADE,
  activity_type VARCHAR(50) NOT NULL,
  description TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS episode_notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  episode_id UUID NOT NULL REFERENCES course_episodes(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  timestamp_seconds INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS episode_bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  episode_id UUID NOT NULL REFERENCES course_episodes(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  timestamp_seconds INT,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (student_id, episode_id, timestamp_seconds)
);

CREATE TABLE IF NOT EXISTS assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  chapter_id UUID REFERENCES course_chapters(id) ON DELETE CASCADE,
  title VARCHAR(300) NOT NULL,
  description TEXT,
  passing_percent INT NOT NULL DEFAULT 60 CHECK (passing_percent BETWEEN 0 AND 100),
  time_limit_minutes INT,
  max_attempts INT,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS assessment_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  question_order INT NOT NULL DEFAULT 1,
  points INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS assessment_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES assessment_questions(id) ON DELETE CASCADE,
  option_text TEXT NOT NULL,
  option_order INT NOT NULL DEFAULT 1,
  is_correct BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS assessment_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  attempt_number INT NOT NULL DEFAULT 1,
  score_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
  total_points INT NOT NULL DEFAULT 0,
  earned_points INT NOT NULL DEFAULT 0,
  passed BOOLEAN NOT NULL DEFAULT FALSE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS assessment_answers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  attempt_id UUID NOT NULL REFERENCES assessment_attempts(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES assessment_questions(id) ON DELETE CASCADE,
  selected_option_id UUID REFERENCES assessment_options(id) ON DELETE SET NULL,
  is_correct BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE (attempt_id, question_id)
);

CREATE TABLE IF NOT EXISTS certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  certificate_id VARCHAR(50) NOT NULL UNIQUE,
  student_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id UUID NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  student_name VARCHAR(200) NOT NULL,
  course_title VARCHAR(300) NOT NULL,
  completion_percent NUMERIC(5,2) NOT NULL DEFAULT 0,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  verification_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (student_id, course_id)
);

CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(300) NOT NULL,
  message TEXT,
  related_course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  related_episode_id UUID REFERENCES course_episodes(id) ON DELETE CASCADE,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(300) NOT NULL,
  message TEXT NOT NULL,
  scope VARCHAR(20) NOT NULL DEFAULT 'platform' CHECK (scope IN ('platform','course')),
  course_id UUID REFERENCES courses(id) ON DELETE CASCADE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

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

-- ---------- Columns (added only if missing) ----------

-- roles
ALTER TABLE roles ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE roles ADD COLUMN IF NOT EXISTS name VARCHAR(50);
ALTER TABLE roles ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE roles ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE roles ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- permissions
ALTER TABLE permissions ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE permissions ADD COLUMN IF NOT EXISTS name VARCHAR(100);
ALTER TABLE permissions ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE permissions ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

-- role_permissions
ALTER TABLE role_permissions ADD COLUMN IF NOT EXISTS role_id UUID REFERENCES roles(id) ON DELETE CASCADE;
ALTER TABLE role_permissions ADD COLUMN IF NOT EXISTS permission_id UUID REFERENCES permissions(id) ON DELETE CASCADE;

-- users
ALTER TABLE users ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE users ADD COLUMN IF NOT EXISTS full_name VARCHAR(200);
ALTER TABLE users ADD COLUMN IF NOT EXISTS username VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS email VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone VARCHAR(30);
ALTER TABLE users ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_image_url TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active','inactive','suspended'));
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMPTZ;
ALTER TABLE users ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- user_roles
ALTER TABLE user_roles ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE user_roles ADD COLUMN IF NOT EXISTS role_id UUID REFERENCES roles(id) ON DELETE CASCADE;

-- refresh_tokens
ALTER TABLE refresh_tokens ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE refresh_tokens ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE refresh_tokens ADD COLUMN IF NOT EXISTS token_hash VARCHAR(255);
ALTER TABLE refresh_tokens ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;
ALTER TABLE refresh_tokens ADD COLUMN IF NOT EXISTS revoked BOOLEAN DEFAULT FALSE;
ALTER TABLE refresh_tokens ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

-- audit_logs
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS actor_id UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS actor_type VARCHAR(20) DEFAULT 'user';
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS action VARCHAR(100);
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS entity_type VARCHAR(100);
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS entity_id VARCHAR(100);
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS old_values JSONB;
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS new_values JSONB;
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS ip_address VARCHAR(64);
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS user_agent TEXT;
ALTER TABLE audit_logs ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

-- platform_settings
ALTER TABLE platform_settings ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE platform_settings ADD COLUMN IF NOT EXISTS key VARCHAR(100);
ALTER TABLE platform_settings ADD COLUMN IF NOT EXISTS value TEXT;
ALTER TABLE platform_settings ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE platform_settings ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- course_categories
ALTER TABLE course_categories ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE course_categories ADD COLUMN IF NOT EXISTS name VARCHAR(150);
ALTER TABLE course_categories ADD COLUMN IF NOT EXISTS slug VARCHAR(150);
ALTER TABLE course_categories ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE course_categories ADD COLUMN IF NOT EXISTS icon VARCHAR(50);
ALTER TABLE course_categories ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;
ALTER TABLE course_categories ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE course_categories ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- courses
ALTER TABLE courses ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE courses ADD COLUMN IF NOT EXISTS title VARCHAR(300);
ALTER TABLE courses ADD COLUMN IF NOT EXISTS subtitle VARCHAR(500);
ALTER TABLE courses ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS thumbnail_url TEXT;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS banner_url TEXT;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS category_id UUID REFERENCES course_categories(id) ON DELETE SET NULL;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS instructor_name VARCHAR(200);
ALTER TABLE courses ADD COLUMN IF NOT EXISTS instructor_bio TEXT;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS difficulty VARCHAR(20) DEFAULT 'Beginner' CHECK (difficulty IN ('Beginner','Intermediate','Advanced','All Levels'));
ALTER TABLE courses ADD COLUMN IF NOT EXISTS estimated_duration_minutes INT DEFAULT 0;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS learning_objectives JSONB DEFAULT '[]'::jsonb;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS prerequisites JSONB DEFAULT '[]'::jsonb;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS what_you_will_learn JSONB DEFAULT '[]'::jsonb;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'Draft' CHECK (status IN ('Draft','Published','Archived'));
ALTER TABLE courses ADD COLUMN IF NOT EXISTS visibility VARCHAR(20) DEFAULT 'enrolled' CHECK (visibility IN ('public','enrolled','hidden'));
ALTER TABLE courses ADD COLUMN IF NOT EXISTS certificate_enabled BOOLEAN DEFAULT TRUE;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS certificate_min_completion_percent INT DEFAULT 100 CHECK (certificate_min_completion_percent BETWEEN 0 AND 100);
ALTER TABLE courses ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE courses ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE courses ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- course_chapters
ALTER TABLE course_chapters ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE course_chapters ADD COLUMN IF NOT EXISTS course_id UUID REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE course_chapters ADD COLUMN IF NOT EXISTS title VARCHAR(300);
ALTER TABLE course_chapters ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE course_chapters ADD COLUMN IF NOT EXISTS thumbnail_url TEXT;
ALTER TABLE course_chapters ADD COLUMN IF NOT EXISTS chapter_number INT DEFAULT 1;
ALTER TABLE course_chapters ADD COLUMN IF NOT EXISTS objectives JSONB DEFAULT '[]'::jsonb;
ALTER TABLE course_chapters ADD COLUMN IF NOT EXISTS duration_minutes INT DEFAULT 0;
ALTER TABLE course_chapters ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT TRUE;
ALTER TABLE course_chapters ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE course_chapters ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- course_episodes
ALTER TABLE course_episodes ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE course_episodes ADD COLUMN IF NOT EXISTS chapter_id UUID REFERENCES course_chapters(id) ON DELETE CASCADE;
ALTER TABLE course_episodes ADD COLUMN IF NOT EXISTS course_id UUID REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE course_episodes ADD COLUMN IF NOT EXISTS title VARCHAR(300);
ALTER TABLE course_episodes ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE course_episodes ADD COLUMN IF NOT EXISTS episode_number INT DEFAULT 1;
ALTER TABLE course_episodes ADD COLUMN IF NOT EXISTS drive_url TEXT;
ALTER TABLE course_episodes ADD COLUMN IF NOT EXISTS drive_file_id VARCHAR(200);
ALTER TABLE course_episodes ADD COLUMN IF NOT EXISTS thumbnail_url TEXT;
ALTER TABLE course_episodes ADD COLUMN IF NOT EXISTS duration_seconds INT DEFAULT 0;
ALTER TABLE course_episodes ADD COLUMN IF NOT EXISTS objectives JSONB DEFAULT '[]'::jsonb;
ALTER TABLE course_episodes ADD COLUMN IF NOT EXISTS resources JSONB DEFAULT '[]'::jsonb;
ALTER TABLE course_episodes ADD COLUMN IF NOT EXISTS is_preview BOOLEAN DEFAULT FALSE;
ALTER TABLE course_episodes ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT TRUE;
ALTER TABLE course_episodes ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE course_episodes ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- course_enrollments
ALTER TABLE course_enrollments ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE course_enrollments ADD COLUMN IF NOT EXISTS student_id UUID REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE course_enrollments ADD COLUMN IF NOT EXISTS course_id UUID REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE course_enrollments ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active','inactive','completed'));
ALTER TABLE course_enrollments ADD COLUMN IF NOT EXISTS start_date DATE;
ALTER TABLE course_enrollments ADD COLUMN IF NOT EXISTS end_date DATE;
ALTER TABLE course_enrollments ADD COLUMN IF NOT EXISTS enrolled_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE course_enrollments ADD COLUMN IF NOT EXISTS enrolled_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE course_enrollments ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;
ALTER TABLE course_enrollments ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE course_enrollments ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- episode_progress
ALTER TABLE episode_progress ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE episode_progress ADD COLUMN IF NOT EXISTS student_id UUID REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE episode_progress ADD COLUMN IF NOT EXISTS episode_id UUID REFERENCES course_episodes(id) ON DELETE CASCADE;
ALTER TABLE episode_progress ADD COLUMN IF NOT EXISTS course_id UUID REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE episode_progress ADD COLUMN IF NOT EXISTS is_completed BOOLEAN DEFAULT FALSE;
ALTER TABLE episode_progress ADD COLUMN IF NOT EXISTS last_position_seconds INT DEFAULT 0;
ALTER TABLE episode_progress ADD COLUMN IF NOT EXISTS duration_seconds INT DEFAULT 0;
ALTER TABLE episode_progress ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;
ALTER TABLE episode_progress ADD COLUMN IF NOT EXISTS last_accessed_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE episode_progress ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE episode_progress ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- learning_activity
ALTER TABLE learning_activity ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE learning_activity ADD COLUMN IF NOT EXISTS student_id UUID REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE learning_activity ADD COLUMN IF NOT EXISTS course_id UUID REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE learning_activity ADD COLUMN IF NOT EXISTS episode_id UUID REFERENCES course_episodes(id) ON DELETE CASCADE;
ALTER TABLE learning_activity ADD COLUMN IF NOT EXISTS activity_type VARCHAR(50);
ALTER TABLE learning_activity ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE learning_activity ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;
ALTER TABLE learning_activity ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

-- episode_notes
ALTER TABLE episode_notes ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE episode_notes ADD COLUMN IF NOT EXISTS student_id UUID REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE episode_notes ADD COLUMN IF NOT EXISTS episode_id UUID REFERENCES course_episodes(id) ON DELETE CASCADE;
ALTER TABLE episode_notes ADD COLUMN IF NOT EXISTS course_id UUID REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE episode_notes ADD COLUMN IF NOT EXISTS content TEXT;
ALTER TABLE episode_notes ADD COLUMN IF NOT EXISTS timestamp_seconds INT;
ALTER TABLE episode_notes ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE episode_notes ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- episode_bookmarks
ALTER TABLE episode_bookmarks ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE episode_bookmarks ADD COLUMN IF NOT EXISTS student_id UUID REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE episode_bookmarks ADD COLUMN IF NOT EXISTS episode_id UUID REFERENCES course_episodes(id) ON DELETE CASCADE;
ALTER TABLE episode_bookmarks ADD COLUMN IF NOT EXISTS course_id UUID REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE episode_bookmarks ADD COLUMN IF NOT EXISTS timestamp_seconds INT;
ALTER TABLE episode_bookmarks ADD COLUMN IF NOT EXISTS note TEXT;
ALTER TABLE episode_bookmarks ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

-- assessments
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS course_id UUID REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS chapter_id UUID REFERENCES course_chapters(id) ON DELETE CASCADE;
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS title VARCHAR(300);
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS passing_percent INT DEFAULT 60 CHECK (passing_percent BETWEEN 0 AND 100);
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS time_limit_minutes INT;
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS max_attempts INT;
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS is_published BOOLEAN DEFAULT TRUE;
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE assessments ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- assessment_questions
ALTER TABLE assessment_questions ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE assessment_questions ADD COLUMN IF NOT EXISTS assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE;
ALTER TABLE assessment_questions ADD COLUMN IF NOT EXISTS question_text TEXT;
ALTER TABLE assessment_questions ADD COLUMN IF NOT EXISTS question_order INT DEFAULT 1;
ALTER TABLE assessment_questions ADD COLUMN IF NOT EXISTS points INT DEFAULT 1;
ALTER TABLE assessment_questions ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

-- assessment_options
ALTER TABLE assessment_options ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE assessment_options ADD COLUMN IF NOT EXISTS question_id UUID REFERENCES assessment_questions(id) ON DELETE CASCADE;
ALTER TABLE assessment_options ADD COLUMN IF NOT EXISTS option_text TEXT;
ALTER TABLE assessment_options ADD COLUMN IF NOT EXISTS option_order INT DEFAULT 1;
ALTER TABLE assessment_options ADD COLUMN IF NOT EXISTS is_correct BOOLEAN DEFAULT FALSE;
ALTER TABLE assessment_options ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

-- assessment_attempts
ALTER TABLE assessment_attempts ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE assessment_attempts ADD COLUMN IF NOT EXISTS assessment_id UUID REFERENCES assessments(id) ON DELETE CASCADE;
ALTER TABLE assessment_attempts ADD COLUMN IF NOT EXISTS student_id UUID REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE assessment_attempts ADD COLUMN IF NOT EXISTS attempt_number INT DEFAULT 1;
ALTER TABLE assessment_attempts ADD COLUMN IF NOT EXISTS score_percent NUMERIC(5,2) DEFAULT 0;
ALTER TABLE assessment_attempts ADD COLUMN IF NOT EXISTS total_points INT DEFAULT 0;
ALTER TABLE assessment_attempts ADD COLUMN IF NOT EXISTS earned_points INT DEFAULT 0;
ALTER TABLE assessment_attempts ADD COLUMN IF NOT EXISTS passed BOOLEAN DEFAULT FALSE;
ALTER TABLE assessment_attempts ADD COLUMN IF NOT EXISTS started_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE assessment_attempts ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;
ALTER TABLE assessment_attempts ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

-- assessment_answers
ALTER TABLE assessment_answers ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE assessment_answers ADD COLUMN IF NOT EXISTS attempt_id UUID REFERENCES assessment_attempts(id) ON DELETE CASCADE;
ALTER TABLE assessment_answers ADD COLUMN IF NOT EXISTS question_id UUID REFERENCES assessment_questions(id) ON DELETE CASCADE;
ALTER TABLE assessment_answers ADD COLUMN IF NOT EXISTS selected_option_id UUID REFERENCES assessment_options(id) ON DELETE SET NULL;
ALTER TABLE assessment_answers ADD COLUMN IF NOT EXISTS is_correct BOOLEAN DEFAULT FALSE;

-- certificates
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS certificate_id VARCHAR(50);
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS student_id UUID REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS course_id UUID REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS student_name VARCHAR(200);
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS course_title VARCHAR(300);
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS completion_percent NUMERIC(5,2) DEFAULT 0;
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS issued_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS verification_url TEXT;
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

-- notifications
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS type VARCHAR(50);
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS title VARCHAR(300);
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS message TEXT;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS related_course_id UUID REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS related_episode_id UUID REFERENCES course_episodes(id) ON DELETE CASCADE;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS is_read BOOLEAN DEFAULT FALSE;
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();

-- announcements
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS title VARCHAR(300);
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS message TEXT;
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS scope VARCHAR(20) DEFAULT 'platform' CHECK (scope IN ('platform','course'));
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS course_id UUID REFERENCES courses(id) ON DELETE CASCADE;
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS is_active BOOLEAN DEFAULT TRUE;
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE announcements ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- certificate_templates
ALTER TABLE certificate_templates ADD COLUMN IF NOT EXISTS id UUID DEFAULT gen_random_uuid();
ALTER TABLE certificate_templates ADD COLUMN IF NOT EXISTS name VARCHAR(200);
ALTER TABLE certificate_templates ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE certificate_templates ADD COLUMN IF NOT EXISTS file_url TEXT;
ALTER TABLE certificate_templates ADD COLUMN IF NOT EXISTS file_name VARCHAR(300);
ALTER TABLE certificate_templates ADD COLUMN IF NOT EXISTS content_type VARCHAR(100);
ALTER TABLE certificate_templates ADD COLUMN IF NOT EXISTS placeholders JSONB DEFAULT '[]'::jsonb;
ALTER TABLE certificate_templates ADD COLUMN IF NOT EXISTS is_default BOOLEAN DEFAULT FALSE;
ALTER TABLE certificate_templates ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE certificate_templates ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT now();
ALTER TABLE certificate_templates ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT now();

-- ---------- Migration 006 columns (video resume) ----------
ALTER TABLE episode_progress ADD COLUMN IF NOT EXISTS progress_seconds INT NOT NULL DEFAULT 0;
ALTER TABLE episode_progress ADD COLUMN IF NOT EXISTS duration_seconds INT NOT NULL DEFAULT 0;

-- ---------- Migration 007 columns (certificate management) ----------
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS template_id UUID REFERENCES certificate_templates(id) ON DELETE SET NULL;
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'issued';
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS issued_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE certificates ADD COLUMN IF NOT EXISTS revoked_at TIMESTAMPTZ;

-- ---------- Video resume backfill (migration 006) ----------
UPDATE episode_progress
SET progress_seconds = last_position_seconds
WHERE progress_seconds = 0 AND last_position_seconds > 0;

-- ---------- Indexes ----------
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
CREATE INDEX IF NOT EXISTS idx_refresh_user ON refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_actor ON audit_logs(actor_id);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_courses_status ON courses(status);
CREATE INDEX IF NOT EXISTS idx_courses_category ON courses(category_id);
CREATE INDEX IF NOT EXISTS idx_courses_created ON courses(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_chapters_course ON course_chapters(course_id, chapter_number);
CREATE INDEX IF NOT EXISTS idx_episodes_chapter ON course_episodes(chapter_id, episode_number);
CREATE INDEX IF NOT EXISTS idx_episodes_course ON course_episodes(course_id);
CREATE INDEX IF NOT EXISTS idx_episodes_drive ON course_episodes(drive_file_id);
CREATE INDEX IF NOT EXISTS idx_enroll_student ON course_enrollments(student_id);
CREATE INDEX IF NOT EXISTS idx_enroll_course ON course_enrollments(course_id);
CREATE INDEX IF NOT EXISTS idx_progress_student_course ON episode_progress(student_id, course_id);
CREATE INDEX IF NOT EXISTS idx_progress_episode ON episode_progress(episode_id);
CREATE INDEX IF NOT EXISTS idx_activity_student ON learning_activity(student_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_course ON learning_activity(course_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notes_student_episode ON episode_notes(student_id, episode_id);
CREATE INDEX IF NOT EXISTS idx_bookmarks_student ON episode_bookmarks(student_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_assess_course ON assessments(course_id);
CREATE INDEX IF NOT EXISTS idx_assess_chapter ON assessments(chapter_id);
CREATE INDEX IF NOT EXISTS idx_aq_assessment ON assessment_questions(assessment_id, question_order);
CREATE INDEX IF NOT EXISTS idx_ao_question ON assessment_options(question_id, option_order);
CREATE INDEX IF NOT EXISTS idx_attempt_student ON assessment_attempts(student_id, assessment_id);
CREATE INDEX IF NOT EXISTS idx_cert_student ON certificates(student_id);
CREATE INDEX IF NOT EXISTS idx_notif_user ON notifications(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_ann_scope ON announcements(scope, course_id);
CREATE INDEX IF NOT EXISTS idx_cert_templates_default ON certificate_templates(is_default, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_cert_status ON certificates(status);

-- ---------- Unique constraints as guarded unique indexes ----------
-- (If legacy duplicate rows exist, that one index is skipped with a
-- NOTICE instead of aborting the whole sync.)
DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS uq_roles_name ON roles(name);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped unique index uq_roles_name: %', SQLERRM;
END $$;
DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS uq_permissions_name ON permissions(name);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped unique index uq_permissions_name: %', SQLERRM;
END $$;
DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS uq_users_username ON users(username);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped unique index uq_users_username: %', SQLERRM;
END $$;
DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS uq_users_email ON users(email);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped unique index uq_users_email: %', SQLERRM;
END $$;
DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS uq_refresh_tokens_hash ON refresh_tokens(token_hash);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped unique index uq_refresh_tokens_hash: %', SQLERRM;
END $$;
DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS uq_platform_settings_key ON platform_settings(key);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped unique index uq_platform_settings_key: %', SQLERRM;
END $$;
DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS uq_course_categories_name ON course_categories(name);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped unique index uq_course_categories_name: %', SQLERRM;
END $$;
DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS uq_course_categories_slug ON course_categories(slug);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped unique index uq_course_categories_slug: %', SQLERRM;
END $$;
DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS uq_chapters_course_number ON course_chapters(course_id, chapter_number);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped unique index uq_chapters_course_number: %', SQLERRM;
END $$;
DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS uq_episodes_chapter_number ON course_episodes(chapter_id, episode_number);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped unique index uq_episodes_chapter_number: %', SQLERRM;
END $$;
DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS uq_enrollments_student_course ON course_enrollments(student_id, course_id);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped unique index uq_enrollments_student_course: %', SQLERRM;
END $$;
DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS uq_progress_student_episode ON episode_progress(student_id, episode_id);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped unique index uq_progress_student_episode: %', SQLERRM;
END $$;
DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS uq_bookmarks_student_episode_ts ON episode_bookmarks(student_id, episode_id, timestamp_seconds);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped unique index uq_bookmarks_student_episode_ts: %', SQLERRM;
END $$;
DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS uq_answers_attempt_question ON assessment_answers(attempt_id, question_id);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped unique index uq_answers_attempt_question: %', SQLERRM;
END $$;
DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS uq_certificates_certificate_id ON certificates(certificate_id);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped unique index uq_certificates_certificate_id: %', SQLERRM;
END $$;
DO $$ BEGIN
  CREATE UNIQUE INDEX IF NOT EXISTS uq_certificates_student_course ON certificates(student_id, course_id);
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'Skipped unique index uq_certificates_student_course: %', SQLERRM;
END $$;

-- ---------- Migration 008: named video bookmarks ----------
CREATE TABLE IF NOT EXISTS video_bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  episode_id UUID NOT NULL REFERENCES course_episodes(id) ON DELETE CASCADE,
  position_seconds DOUBLE PRECISION NOT NULL DEFAULT 0 CHECK (position_seconds >= 0),
  label VARCHAR(120) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE video_bookmarks ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id) ON DELETE CASCADE;
ALTER TABLE video_bookmarks ADD COLUMN IF NOT EXISTS episode_id UUID REFERENCES course_episodes(id) ON DELETE CASCADE;
ALTER TABLE video_bookmarks ADD COLUMN IF NOT EXISTS position_seconds DOUBLE PRECISION NOT NULL DEFAULT 0;
ALTER TABLE video_bookmarks ADD COLUMN IF NOT EXISTS label VARCHAR(120) NOT NULL DEFAULT '';
ALTER TABLE video_bookmarks ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now();
ALTER TABLE video_bookmarks ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT now();
CREATE INDEX IF NOT EXISTS idx_video_bookmarks_user_episode
  ON video_bookmarks(user_id, episode_id, position_seconds);
CREATE INDEX IF NOT EXISTS idx_video_bookmarks_user_created
  ON video_bookmarks(user_id, created_at DESC);
-- Carry over legacy episode_bookmarks (same ids, so re-runs are no-ops).
INSERT INTO video_bookmarks (id, user_id, episode_id, position_seconds, label, created_at)
SELECT id, student_id, episode_id,
       GREATEST(COALESCE(timestamp_seconds, 0), 0),
       LEFT(COALESCE(note, ''), 120),
       COALESCE(created_at, now())
FROM episode_bookmarks
ON CONFLICT (id) DO NOTHING;

-- ---------- Row-Level Security (migration 005) ----------
-- Locks the Supabase public API; the FastAPI backend connects as the
-- table owner and is unaffected.
DO $$
DECLARE
  t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
  END LOOP;
END $$;

-- ---------- Record migrations as applied ----------
CREATE TABLE IF NOT EXISTS schema_migrations (
  filename TEXT PRIMARY KEY,
  applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
INSERT INTO schema_migrations (filename) VALUES
  ('001_users_roles.sql'),
  ('002_courses.sql'),
  ('003_enrollments_progress.sql'),
  ('004_assessments_certificates.sql'),
  ('005_enable_rls.sql'),
  ('006_video_progress_resume.sql'),
  ('007_certificate_templates.sql'),
  ('008_video_bookmarks.sql')
ON CONFLICT (filename) DO NOTHING;

-- Done. Restart the backend; the missing-column 500s are fixed.
