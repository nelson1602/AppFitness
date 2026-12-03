// `node:sqlite` is a Node built-in used ONLY by this Node/Jest test.
import { DatabaseSync } from 'node:sqlite';

import { waterLogMigration } from './012-water-log';
import { MIGRATIONS } from './index';

const T = '2026-12-03T10:00:00.000Z';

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

const insert = (db: DatabaseSync, id: string, date = '2026-12-03', ml = 250) =>
  db
    .prepare(
      `INSERT INTO water_log (id, user_id, local_date, ml, created_at) VALUES (?, 'u1', ?, ?, ?)`,
    )
    .run(id, date, ml, T);

describe('migration 012 — water log (ADR-P048 amendment 3)', () => {
  it('is appended as version 12, in twelfth position', () => {
    expect(waterLogMigration).toMatchObject({ version: 12, name: 'water-log' });
    expect(MIGRATIONS[11]).toBe(waterLogMigration);
  });

  it('keeps one row per glass', () => {
    const db = migrated();
    insert(db, 'a');
    insert(db, 'b');
    expect(db.prepare('SELECT SUM(ml) AS ml FROM water_log').get()).toEqual({ ml: 500 });
    db.close();
  });

  it('refuses a malformed date or an amount out of range', () => {
    const db = migrated();
    expect(() => insert(db, 'a', '03/12/2026')).toThrow();
    expect(() => insert(db, 'b', '2026-12-03', 0)).toThrow();
    expect(() => insert(db, 'c', '2026-12-03', 5000)).toThrow();
    db.close();
  });

  it('is erased with the account', () => {
    const db = migrated();
    insert(db, 'a');
    db.prepare(`DELETE FROM local_user WHERE id = 'u1'`).run();
    expect(db.prepare('SELECT COUNT(*) AS n FROM water_log').get()).toEqual({ n: 0 });
    db.close();
  });
});
