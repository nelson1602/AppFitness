// `node:sqlite` is a Node built-in used ONLY by this Node/Jest test.
import { DatabaseSync } from 'node:sqlite';

import { waterLogsMigration } from './012-water-logs';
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

const insert = (
  db: DatabaseSync,
  id: string,
  { date = '2026-12-03', ml = 250, source = 'QUICK' } = {},
) =>
  db
    .prepare(
      `INSERT INTO water_logs (id, user_id, created_at, updated_at, date, ml, source, logged_at)
       VALUES (?, 'u1', ?, ?, ?, ?, ?, ?)`,
    )
    .run(id, T, T, date, ml, source, T);

describe('migration 012 — water logs (ADR-P048 amendment 3)', () => {
  it('is appended as version 12, in twelfth position', () => {
    expect(waterLogsMigration).toMatchObject({ version: 12, name: 'water-logs' });
    expect(MIGRATIONS[11]).toBe(waterLogsMigration);
  });

  it('keeps one synced row per drink, pending by default', () => {
    const db = migrated();
    insert(db, 'a');
    insert(db, 'b', { ml: 237, source: 'MANUAL' });
    expect(
      db
        .prepare('SELECT SUM(ml) AS ml, MIN(sync_status) AS s, MIN(version) AS v FROM water_logs')
        .get(),
    ).toEqual({ ml: 487, s: 'pending', v: 1 });
    db.close();
  });

  it('refuses a malformed date, an amount out of range or an unknown source (server CHECKs)', () => {
    const db = migrated();
    expect(() => insert(db, 'a', { date: '03/12/2026' })).toThrow();
    expect(() => insert(db, 'b', { ml: 0 })).toThrow();
    expect(() => insert(db, 'c', { ml: 5001 })).toThrow();
    expect(() => insert(db, 'd', { source: 'HEALTH_CONNECT' })).toThrow();
    db.close();
  });

  it('adds the goal (NULL = suggested) and unit (GLASS) to profiles, with the server CHECKs', () => {
    const db = migrated();
    db.prepare(
      `INSERT INTO user_profiles (id, user_id, created_at, updated_at) VALUES ('p1', 'u1', ?, ?)`,
    ).run(T, T);
    expect(
      db.prepare(`SELECT water_goal_ml AS goal, water_unit AS unit FROM user_profiles`).get(),
    ).toEqual({ goal: null, unit: 'GLASS' });
    const setGoal = (value: number) => () =>
      db.prepare(`UPDATE user_profiles SET water_goal_ml = ?`).run(value);
    const setUnit = (value: string) => () =>
      db.prepare(`UPDATE user_profiles SET water_unit = ?`).run(value);
    expect(setGoal(249)).toThrow();
    expect(setGoal(6001)).toThrow();
    expect(setUnit('L')).toThrow();
    expect(setUnit('OZ')).not.toThrow();
    db.close();
  });

  it('is erased with the account', () => {
    const db = migrated();
    insert(db, 'a');
    db.prepare(`DELETE FROM local_user WHERE id = 'u1'`).run();
    expect(db.prepare('SELECT COUNT(*) AS n FROM water_logs').get()).toEqual({ n: 0 });
    db.close();
  });
});
