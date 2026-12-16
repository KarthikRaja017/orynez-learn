-- 002: course catalogue — categories, courses, chapters, episodes
CREATE TABLE course_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(150) NOT NULL UNIQUE,
  slug VARCHAR(150) NOT NULL UNIQUE,
  description TEXT,
  icon VARCHAR(50),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE courses (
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
CREATE INDEX idx_courses_status ON courses(status);
CREATE INDEX idx_courses_category ON courses(category_id);
CREATE INDEX idx_courses_created ON courses(created_at DESC);

CREATE TABLE course_chapters (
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
CREATE INDEX idx_chapters_course ON course_chapters(course_id, chapter_number);

CREATE TABLE course_episodes (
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
CREATE INDEX idx_episodes_chapter ON course_episodes(chapter_id, episode_number);
CREATE INDEX idx_episodes_course ON course_episodes(course_id);
CREATE INDEX idx_episodes_drive ON course_episodes(drive_file_id);
