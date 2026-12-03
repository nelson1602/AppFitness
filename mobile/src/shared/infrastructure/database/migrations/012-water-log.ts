import type { Migration } from './index';

/**
 * ADR-P048 amendment 3 — water logged in glasses (SQLite only).
 *
 * One row per "+1 vaso" (`ml` is the glass size at the time, 250 today), so a
 * day's total is the sum of its rows. "−1" deletes that day's latest row: a
 * correction of a tap, never history the person meant to keep. Local only in
 * this version (API sync is a backlog follow-up) and erased with the account
 * through the `local_user` cascade.
 */
const ISO_DATE = `'[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'`;

export const waterLogMigration: Migration = {
  version: 12,
  name: 'water-log',
  statements: [
    `CREATE TABLE water_log (
      id         TEXT PRIMARY KEY NOT NULL,
      user_id    TEXT NOT NULL REFERENCES local_user(id) ON DELETE CASCADE,
      local_date TEXT NOT NULL CHECK (local_date GLOB ${ISO_DATE}),
      ml         INTEGER NOT NULL CHECK (ml > 0 AND ml <= 2000),
      created_at TEXT NOT NULL
    )`,
    `CREATE INDEX idx_water_log_user_date ON water_log (user_id, local_date)`,
  ],
};
