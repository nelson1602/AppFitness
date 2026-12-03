import type { Migration } from './index';

/**
 * ADR-P048 amendment 3 — water synced to the account.
 *
 * `water_logs` mirrors the Prisma table `20261203180000_water_logs`: one row
 * per drink, in ml, with the usual synced columns (client UUID, version, soft
 * delete, `sync_status`). This table is the offline cache and the outbox's
 * source: every write here enqueues the same operation for `/sync/push`, and
 * a pull fills it back on a new phone. Water Health Connect recorded is never
 * stored (the app adds it live), so a drink is never counted twice.
 *
 * `user_profiles` gains the goal (ml, NULL = suggested) and the unit the
 * person reads and types water in, with the same CHECKs as the server.
 * Additive: existing profiles read NULL / 'GLASS' and are not re-queued.
 */
const ISO_DATE = `'[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'`;

export const waterLogsMigration: Migration = {
  version: 12,
  name: 'water-logs',
  statements: [
    `CREATE TABLE water_logs (
      id          TEXT PRIMARY KEY NOT NULL,
      user_id     TEXT NOT NULL REFERENCES local_user(id) ON DELETE CASCADE,
      created_at  TEXT NOT NULL,
      updated_at  TEXT NOT NULL,
      version     INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
      deleted_at  TEXT,
      deleted_by  TEXT,
      sync_status TEXT NOT NULL DEFAULT 'pending' CHECK (sync_status IN ('pending','synced','conflict')),
      date        TEXT NOT NULL CHECK (date GLOB ${ISO_DATE}),
      ml          INTEGER NOT NULL CHECK (ml BETWEEN 1 AND 5000),
      source      TEXT NOT NULL CHECK (source IN ('QUICK','MANUAL')),
      logged_at   TEXT NOT NULL
    )`,
    `CREATE INDEX idx_water_logs_user_date ON water_logs (user_id, date) WHERE deleted_at IS NULL`,
    `CREATE INDEX idx_water_logs_dirty ON water_logs (sync_status) WHERE sync_status != 'synced'`,

    `ALTER TABLE user_profiles ADD COLUMN water_goal_ml INTEGER
       CHECK (water_goal_ml IS NULL OR water_goal_ml BETWEEN 250 AND 6000)`,
    `ALTER TABLE user_profiles ADD COLUMN water_unit TEXT NOT NULL DEFAULT 'GLASS'
       CHECK (water_unit IN ('ML','GLASS','OZ'))`,
  ],
};
