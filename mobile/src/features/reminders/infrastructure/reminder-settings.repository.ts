import { MEAL_SLOTS, type MealSlot } from '@/features/nutrition/domain/meal-plan';
import { queryFirst, run } from '@/shared/infrastructure/database';

import {
  DEFAULT_REMINDER_SETTINGS,
  isClockTime,
  type ReminderSettings,
} from '../domain/reminder-plan';

/**
 * Reminder settings (ADR-P050 item 4): a device preference per account, kept
 * in `app_metadata` like the water goal, never synced. Anything malformed
 * falls back to the defaults field by field: meals and training stay off
 * unless stored `true`; check-ins and water (default on, Amendment 1) stay on
 * unless the person stored `false`.
 */
const keyOf = (userId: string): string => `reminder-settings:${userId}`;
const askedKeyOf = (userId: string): string => `reminder-permission-asked:${userId}`;

/** Whether the default-on reminders already asked this account for permission once. */
export async function readPermissionAsked(userId: string): Promise<boolean> {
  const row = await queryFirst<{ value: string }>(`SELECT value FROM app_metadata WHERE key = ?`, [
    askedKeyOf(userId),
  ]);
  return row?.value === '1';
}

export async function markPermissionAsked(userId: string): Promise<void> {
  await run(`INSERT OR REPLACE INTO app_metadata (key, value) VALUES (?, ?)`, [
    askedKeyOf(userId),
    '1',
  ]);
}

function parse(raw: string): ReminderSettings {
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    return DEFAULT_REMINDER_SETTINGS;
  }
  if (!value || typeof value !== 'object') return DEFAULT_REMINDER_SETTINGS;
  const stored = value as Record<string, unknown>;
  const times = (stored.mealTimes ?? {}) as Record<string, unknown>;
  const mealTimes = Object.fromEntries(
    MEAL_SLOTS.map((slot) => {
      const time = times[slot];
      return [
        slot,
        typeof time === 'string' && isClockTime(time)
          ? time
          : DEFAULT_REMINDER_SETTINGS.mealTimes[slot],
      ];
    }),
  ) as Record<MealSlot, string>;
  const quiet = stored.quietHours as { start?: unknown; end?: unknown } | null | undefined;
  return {
    mealsEnabled: stored.mealsEnabled === true,
    trainingEnabled: stored.trainingEnabled === true,
    checkInsEnabled: stored.checkInsEnabled !== false,
    waterEnabled: stored.waterEnabled !== false,
    mealTimes,
    trainingTime:
      typeof stored.trainingTime === 'string' && isClockTime(stored.trainingTime)
        ? stored.trainingTime
        : DEFAULT_REMINDER_SETTINGS.trainingTime,
    quietHours:
      quiet &&
      typeof quiet.start === 'string' &&
      typeof quiet.end === 'string' &&
      isClockTime(quiet.start) &&
      isClockTime(quiet.end)
        ? { start: quiet.start, end: quiet.end }
        : null,
  };
}

export async function readReminderSettings(userId: string): Promise<ReminderSettings> {
  const row = await queryFirst<{ value: string }>(`SELECT value FROM app_metadata WHERE key = ?`, [
    keyOf(userId),
  ]);
  return row ? parse(row.value) : DEFAULT_REMINDER_SETTINGS;
}

export async function writeReminderSettings(
  userId: string,
  settings: ReminderSettings,
): Promise<void> {
  await run(`INSERT OR REPLACE INTO app_metadata (key, value) VALUES (?, ?)`, [
    keyOf(userId),
    JSON.stringify(settings),
  ]);
}
