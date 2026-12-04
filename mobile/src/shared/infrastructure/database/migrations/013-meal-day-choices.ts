import type { Migration } from './index';

/**
 * FEATURE-032 — "Omitir" and "Cambia este plato" synced to the account.
 *
 * `meal_day_choices` mirrors the Prisma table `20261205120000_meal_day_choices`:
 * one row per person, day and meal, named by a UUIDv5 of the three
 * (`meal-day-choice-ids.ts`), so every phone writes the same row. `skipped`
 * closes the meal today ("Omitir"; false opens it again) and `swap_dish_id`
 * is the catalogue dish it shows instead of the plan's (NULL = the plan's).
 * This table is the offline cache and the outbox's source: every write here
 * enqueues the same operation for `/sync/push`, and a pull fills it back on a
 * new phone. Additive: a new table. The choices the app used to keep only on
 * the phone (`app_metadata`) move here once, per account (`moveLegacyChoices`).
 */
const ISO_DATE = `'[0-9][0-9][0-9][0-9]-[0-1][0-9]-[0-3][0-9]'`;

export const mealDayChoicesMigration: Migration = {
  version: 13,
  name: 'meal-day-choices',
  statements: [
    `CREATE TABLE meal_day_choices (
      id           TEXT PRIMARY KEY NOT NULL,
      user_id      TEXT NOT NULL REFERENCES local_user(id) ON DELETE CASCADE,
      created_at   TEXT NOT NULL,
      updated_at   TEXT NOT NULL,
      version      INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
      deleted_at   TEXT,
      deleted_by   TEXT,
      sync_status  TEXT NOT NULL DEFAULT 'pending' CHECK (sync_status IN ('pending','synced','conflict')),
      date         TEXT NOT NULL CHECK (date GLOB ${ISO_DATE}),
      slot         TEXT NOT NULL CHECK (slot IN ('BREAKFAST','LUNCH','SNACK','DINNER')),
      skipped      INTEGER NOT NULL DEFAULT 0 CHECK (skipped IN (0, 1)),
      swap_dish_id TEXT CHECK (swap_dish_id IS NULL OR (length(swap_dish_id) BETWEEN 1 AND 64 AND swap_dish_id NOT GLOB '*[^a-z0-9_]*'))
    )`,
    `CREATE UNIQUE INDEX uq_meal_day_choices_user_date_slot ON meal_day_choices (user_id, date, slot)`,
    `CREATE INDEX idx_meal_day_choices_dirty ON meal_day_choices (sync_status) WHERE sync_status != 'synced'`,
  ],
};
