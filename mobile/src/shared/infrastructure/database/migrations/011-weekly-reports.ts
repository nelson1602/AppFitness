import type { Migration } from './index';

/**
 * ADR-P052 — the Sunday Coach report's frozen snapshots (SQLite only).
 *
 * One row per account and week, written once when the week can be frozen and
 * never rewritten, so a later rule version never rewords a past week. Local
 * only: not synced (a new phone rebuilds missing weeks from the synced plan
 * and logs while it has Pro), and erased with the account through the
 * `local_user` cascade. The report is JSON TEXT of counts and reason codes,
 * never free text.
 */
const ISO_DATE = `'[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'`;

export const weeklyReportsMigration: Migration = {
  version: 11,
  name: 'weekly-reports',
  statements: [
    `CREATE TABLE weekly_reports (
      user_id      TEXT NOT NULL REFERENCES local_user(id) ON DELETE CASCADE,
      week_start   TEXT NOT NULL CHECK (week_start GLOB ${ISO_DATE}),
      rule_version TEXT NOT NULL,
      report       TEXT NOT NULL CHECK (json_valid(report)),
      created_at   TEXT NOT NULL,
      PRIMARY KEY (user_id, week_start)
    )`,
  ],
};
