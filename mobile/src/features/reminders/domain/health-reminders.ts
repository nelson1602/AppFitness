import {
  EVALUATION_REVIEW_DAYS,
  WEIGH_IN_DAYS,
} from '@/features/notifications/domain/notifications';
import type { WaterUnit } from '@/shared/infrastructure/database/types';

import {
  addDays,
  inQuietHours,
  localDate,
  localInstant,
  REMINDER_WINDOW_DAYS,
  type ClockTime,
  type ReminderSettings,
} from './reminder-plan';

/**
 * Check-in and water reminders (`health-reminders@1.0.0`, ADR-P050 Amendment
 * 1). Pure and deterministic, like `reminders@1.0.0`: one-off reminders, never
 * repeating triggers, so every log or sync rebuilds them from the data.
 *
 * - Weigh-in: `WEIGH_IN_DAYS` after the latest weigh-in, at 09:00. When that
 *   is already past, the next 09:00.
 * - Physical evaluation: `EVALUATION_REVIEW_DAYS` after the evaluation date,
 *   at 09:00, the same way.
 * - Water: at 15:00 on each day of the window, only with a goal the person
 *   set, and only while that day's drinks are under half of it.
 *
 * Quiet hours leave a reminder out (never moved); nothing past, nothing at or
 * after the instant access ends.
 */
export const HEALTH_REMINDER_RULE_VERSION = 'health-reminders@1.0.0';

export const CHECK_IN_TIME: ClockTime = '09:00';
export const WATER_CHECK_TIME: ClockTime = '15:00';
/** The water reminder is left out once the day reaches this share of the goal. */
export const WATER_CHECK_SHARE = 0.5;

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

export interface WaterStatus {
  /** The goal the person set, in ml (the suggestion never counts). */
  readonly goalMl: number;
  readonly unit: WaterUnit;
  /** Today's drinks, in ml. */
  readonly todayMl: number;
  /** The latest drink ever logged, or `null`. */
  readonly lastLoggedAt: Date | null;
}

export interface HealthReminderInputs {
  readonly settings: ReminderSettings;
  /** Device-local date of the latest weigh-in, or `null`. */
  readonly lastWeightDate: string | null;
  /** The physical evaluation's date, or `null`. */
  readonly evaluationDate: string | null;
  /** `null` without a goal the person set. */
  readonly water: WaterStatus | null;
  readonly now: Date;
  readonly accessEndsAt: Date | null;
}

export type HealthReminder =
  | {
      readonly id: string;
      readonly kind: 'weigh-in' | 'evaluation';
      readonly date: string;
      readonly at: Date;
      /** Whole days since the weigh-in or the evaluation, on that date. */
      readonly days: number;
    }
  | {
      readonly id: string;
      readonly kind: 'water';
      readonly date: string;
      readonly at: Date;
      /** Whole hours since the latest drink, or since 00:00 with none in 24 h. */
      readonly hours: number;
      readonly unit: WaterUnit;
    };

function daysBetween(from: string, to: string): number {
  return Math.round(
    (Date.parse(`${to}T00:00:00.000Z`) - Date.parse(`${from}T00:00:00.000Z`)) / DAY_MS,
  );
}

/** Hours without water at `at`: since the latest drink, or since 00:00 with none in 24 h. */
export function hoursWithoutWater(at: Date, lastLoggedAt: Date | null): number {
  const since =
    lastLoggedAt !== null &&
    lastLoggedAt.getTime() <= at.getTime() &&
    at.getTime() - lastLoggedAt.getTime() <= DAY_MS
      ? lastLoggedAt
      : localInstant(localDate(at), '00:00');
  return Math.max(1, Math.round((at.getTime() - since.getTime()) / HOUR_MS));
}

export function planHealthReminders(inputs: HealthReminderInputs): HealthReminder[] {
  const { settings, now, accessEndsAt } = inputs;
  const today = localDate(now);
  const allowed = (at: Date, time: ClockTime) =>
    !Number.isNaN(at.getTime()) &&
    at.getTime() > now.getTime() &&
    (accessEndsAt === null || at.getTime() < accessEndsAt.getTime()) &&
    !inQuietHours(time, settings.quietHours);

  /** The due date at 09:00, or the next 09:00 when that is already past. */
  const checkInAt = (dueDate: string): { date: string; at: Date } => {
    const due = localInstant(dueDate, CHECK_IN_TIME);
    if (due.getTime() > now.getTime()) return { date: dueDate, at: due };
    const todayAt = localInstant(today, CHECK_IN_TIME);
    const date = todayAt.getTime() > now.getTime() ? today : addDays(today, 1);
    return { date, at: localInstant(date, CHECK_IN_TIME) };
  };

  const reminders: HealthReminder[] = [];
  if (settings.checkInsEnabled) {
    const checks = [
      { kind: 'weigh-in' as const, since: inputs.lastWeightDate, every: WEIGH_IN_DAYS },
      { kind: 'evaluation' as const, since: inputs.evaluationDate, every: EVALUATION_REVIEW_DAYS },
    ];
    for (const check of checks) {
      if (check.since === null) continue;
      const { date, at } = checkInAt(addDays(check.since, check.every));
      if (!allowed(at, CHECK_IN_TIME)) continue;
      reminders.push({
        id: `${check.kind}:${date}`,
        kind: check.kind,
        date,
        at,
        days: daysBetween(check.since, date),
      });
    }
  }

  const water = inputs.water;
  if (settings.waterEnabled && water !== null && water.goalMl > 0) {
    for (let offset = 0; offset < REMINDER_WINDOW_DAYS; offset += 1) {
      const date = addDays(today, offset);
      const drunk = date === today ? water.todayMl : 0;
      if (drunk >= water.goalMl * WATER_CHECK_SHARE) continue;
      const at = localInstant(date, WATER_CHECK_TIME);
      if (!allowed(at, WATER_CHECK_TIME)) continue;
      reminders.push({
        id: `water:${date}`,
        kind: 'water',
        date,
        at,
        hours: hoursWithoutWater(at, water.lastLoggedAt),
        unit: water.unit,
      });
    }
  }

  return reminders.sort((a, b) => a.at.getTime() - b.at.getTime() || a.id.localeCompare(b.id));
}
