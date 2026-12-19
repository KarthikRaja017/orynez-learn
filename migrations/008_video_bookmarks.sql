-- 008: named in-player video bookmarks.
-- Students bookmark a position in a lesson with a label ("Important
-- formula"); bookmarks are per user and shown in the player and on the
-- bookmarks page. Replaces the pre-008 episode_bookmarks API shape
-- (timestamp_seconds/note); existing rows are copied over below.
-- Idempotent: safe to re-run.
CREATE TABLE IF NOT EXISTS video_bookmarks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  episode_id UUID NOT NULL REFERENCES course_episodes(id) ON DELETE CASCADE,
  position_seconds DOUBLE PRECISION NOT NULL DEFAULT 0 CHECK (position_seconds >= 0),
  label VARCHAR(120) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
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

-- RLS: same policy as 005 (backend connects as owner, public API locked).
ALTER TABLE video_bookmarks ENABLE ROW LEVEL SECURITY;
