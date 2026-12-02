// `node:sqlite` is a Node built-in used ONLY by this Node/Jest test.
import { DatabaseSync } from 'node:sqlite';

import { weeklyReportsMigration } from './011-weekly-reports';
import { MIGRATIONS } from './index';

const T = '2026-11-30T00:00:00.000Z';

function migrated(): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');
  for (const migration of MIGRATIONS) {
    for (const statement of migration.statements) db.exec(statement);
  }
  db.prepare(
    `INSERT INTO local_user (id, email, username, created_at, updated_at)
     VALUES ('u1', 'u@x.test', 'u', ?, ?)`,
  ).run(T, T);
  return db;
}

const insert = (db: DatabaseSync, week: string, report = '{"score":80}') =>
  db
    .prepare(
      `INSERT INTO weekly_reports (user_id, week_start, rule_version, report, created_at)
       VALUES ('u1', ?, 'weekly-report@1.0.0', ?, ?)`,
    )
    .run(week, report, T);

describe('migration 011 — weekly reports (ADR-P052)', () => {
  it('is appended as version 11, in eleventh position', () => {
    expect(weeklyReportsMigration).toMatchObject({ version: 11, name: 'weekly-reports' });
    expect(MIGRATIONS[10]).toBe(weeklyReportsMigration);
  });

  it('keeps one report per account and week', () => {
    const db = migrated();
    insert(db, '2026-11-23');
    expect(() => insert(db, '2026-11-23')).toThrow();
    db.close();
  });

  it('refuses a malformed week or report', () => {
    const db = migrated();
    expect(() => insert(db, '23/11/2026')).toThrow();
    expect(() => insert(db, '2026-11-16', 'not json')).toThrow();
    db.close();
  });

  it('is erased with the account', () => {
    const db = migrated();
    insert(db, '2026-11-23');
    db.prepare(`DELETE FROM local_user WHERE id = 'u1'`).run();
    expect(db.prepare('SELECT COUNT(*) AS n FROM weekly_reports').get()).toEqual({ n: 0 });
    db.close();
  });
});
