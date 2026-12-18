-- 006: video playback resume.
-- episode_progress already tracks last_position_seconds / duration_seconds
-- (003); progress_seconds is the canonical "where the student stopped"
-- column the player saves periodically and restores on return. The API
-- keeps both columns in sync so older queries keep working.
-- Idempotent: safe to re-run on a database that already has the columns.
ALTER TABLE episode_progress
  ADD COLUMN IF NOT EXISTS progress_seconds INT NOT NULL DEFAULT 0;
ALTER TABLE episode_progress
  ADD COLUMN IF NOT EXISTS duration_seconds INT NOT NULL DEFAULT 0;

-- Backfill from the pre-006 position column.
UPDATE episode_progress
SET progress_seconds = last_position_seconds
WHERE progress_seconds = 0 AND last_position_seconds > 0;

-- Continue Watching: a student's unfinished, started episodes, most
-- recently watched first.
CREATE INDEX IF NOT EXISTS idx_progress_continue_watching
  ON episode_progress (student_id, last_accessed_at DESC)
  WHERE is_completed = FALSE AND progress_seconds > 0;
