// `node:sqlite` is a Node built-in used ONLY by this Node/Jest test.
import { DatabaseSync } from 'node:sqlite';

import { mealDayChoicesMigration } from './013-meal-day-choices';
import { MIGRATIONS } from './index';

const T = '2026-12-05T10:00:00.000Z';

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
  {
    date = '2026-12-05',
    slot = 'LUNCH',
    skipped = 1,
    dish = null as string | null,
  }: { date?: string; slot?: string; skipped?: number; dish?: string | null } = {},
) =>
  db
    .prepare(
      `INSERT INTO meal_day_choices (id, user_id, created_at, updated_at, date, slot, skipped, swap_dish_id)
       VALUES (?, 'u1', ?, ?, ?, ?, ?, ?)`,
    )
    .run(id, T, T, date, slot, skipped, dish);

describe('migration 013 — meal day choices (FEATURE-032)', () => {
  it('is appended as version 13, in thirteenth position', () => {
    expect(mealDayChoicesMigration).toMatchObject({ version: 13, name: 'meal-day-choices' });
    expect(MIGRATIONS[12]).toBe(mealDayChoicesMigration);
  });

  it('keeps one synced row per day and meal, pending by default', () => {
    const db = migrated();
    insert(db, 'a');
    insert(db, 'b', { slot: 'DINNER', skipped: 0, dish: 'pescado_guisado' });
    expect(
      db
        .prepare(
          'SELECT COUNT(*) AS n, MIN(sync_status) AS s, MIN(version) AS v FROM meal_day_choices',
        )
        .get(),
    ).toEqual({ n: 2, s: 'pending', v: 1 });
    // A second row for the same day and meal is refused.
    expect(() => insert(db, 'c')).toThrow();
    db.close();
  });

  it('refuses a malformed date, an unknown meal, a non-boolean skip or a bad dish id (server CHECKs)', () => {
    const db = migrated();
    expect(() => insert(db, 'a', { date: '05/12/2026' })).toThrow();
    expect(() => insert(db, 'b', { slot: 'BRUNCH' })).toThrow();
    expect(() => insert(db, 'c', { skipped: 2 })).toThrow();
    expect(() => insert(db, 'd', { dish: 'Mangú!' })).toThrow();
    expect(() => insert(db, 'e', { dish: '' })).toThrow();
    db.close();
  });

  it('goes with the account (ON DELETE CASCADE)', () => {
    const db = migrated();
    insert(db, 'a');
    db.exec(`DELETE FROM local_user WHERE id = 'u1'`);
    expect(db.prepare('SELECT COUNT(*) AS n FROM meal_day_choices').get()).toEqual({ n: 0 });
    db.close();
  });
});
