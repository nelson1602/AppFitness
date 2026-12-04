import type { SQLiteDatabase } from 'expo-sqlite';

import { initialMigration } from './001-initial';
import { nutritionCatalog4aMigration } from './002-nutrition-catalog-4a';
import { dietaryPreferencesMigration } from './003-dietary-preferences';
import { progressSchemaActivationMigration } from './004-progress-schema-activation';
import { bodyMeasurementMuscleMassMigration } from './005-body-measurement-muscle-mass';
import { syncUserScopingMigration } from './006-sync-user-scoping';
import { wellnessSafetyProfileMigration } from './007-wellness-safety-profile';
import { wellnessInjuryAreasMigration } from './008-wellness-injury-areas';
import { weeklyPlansMigration } from './009-weekly-plans';
import { userProfileCountryMigration } from './010-user-profile-country';
import { weeklyReportsMigration } from './011-weekly-reports';
import { waterLogsMigration } from './012-water-logs';
import { mealDayChoicesMigration } from './013-meal-day-choices';

export interface Migration {
  version: number;
  name: string;
  statements: readonly string[];
  /**
   * Optional guard run inside the migration transaction BEFORE its statements
   * (ADR-P012). Throw to abort the migration — e.g. a destructive, not-purely
   * additive change that must only run against tables with no production data.
   */
  preflight?: (db: SQLiteDatabase) => Promise<void>;
}

/**
 * Ordered migration registry. Append new migrations here — never edit a
 * shipped migration (.ai/04_DATABASE.md).
 */
export const MIGRATIONS: readonly Migration[] = [
  initialMigration,
  nutritionCatalog4aMigration,
  dietaryPreferencesMigration,
  progressSchemaActivationMigration,
  bodyMeasurementMuscleMassMigration,
  syncUserScopingMigration,
  wellnessSafetyProfileMigration,
  wellnessInjuryAreasMigration,
  weeklyPlansMigration,
  userProfileCountryMigration,
  weeklyReportsMigration,
  waterLogsMigration,
  mealDayChoicesMigration,
];

/**
 * Applies pending migrations atomically, tracked via PRAGMA user_version
 * plus a `migrations` audit table (version, name, applied_at).
 */
export async function runMigrations(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`CREATE TABLE IF NOT EXISTS migrations (
    version    INTEGER PRIMARY KEY NOT NULL,
    name       TEXT NOT NULL,
    applied_at TEXT NOT NULL
  )`);

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = row?.user_version ?? 0;

  for (const migration of MIGRATIONS) {
    if (migration.version <= currentVersion) continue;

    await db.withExclusiveTransactionAsync(async (tx) => {
      if (migration.preflight) {
        await migration.preflight(tx);
      }
      for (const statement of migration.statements) {
        await tx.execAsync(statement);
      }
      await tx.runAsync('INSERT INTO migrations (version, name, applied_at) VALUES (?, ?, ?)', [
        migration.version,
        migration.name,
        new Date().toISOString(),
      ]);
      await tx.execAsync(`PRAGMA user_version = ${migration.version}`);
    });
  }
}
