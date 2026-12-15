-- BUG-064 (ADR-P054): one live active goal per user.
--
-- 1. Close existing duplicates FIRST, keeping each user's newest active goal
--    (latest started_at, then created_at, then id). A closed goal ends where
--    the kept one started, unless it already had an end. The version bump makes
--    a device's stale edit a reviewable conflict, and the assign_sync_seq()
--    trigger gives each closed row a new sync_seq, so devices pull the change.
--    Nothing is deleted.
WITH ranked AS (
  SELECT
    id,
    ROW_NUMBER() OVER w AS rank_in_user,
    FIRST_VALUE(started_at) OVER w AS kept_started_at
  FROM goals
  WHERE is_active AND deleted_at IS NULL
  WINDOW w AS (PARTITION BY user_id ORDER BY started_at DESC, created_at DESC, id DESC)
)
UPDATE goals AS g
SET is_active = false,
    ended_at = COALESCE(g.ended_at, r.kept_started_at),
    version = g.version + 1,
    updated_at = now()
FROM ranked AS r
WHERE g.id = r.id
  AND r.rank_in_user > 1;

-- 2. Only then the guard, so this migration cannot fail on existing data.
--    Soft-deleted and closed goals are outside it (history is kept).
CREATE UNIQUE INDEX "uq_goals_user_one_active"
  ON "goals" ("user_id")
  WHERE is_active AND deleted_at IS NULL;
