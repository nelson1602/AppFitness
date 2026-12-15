import { MEAL_SLOTS, type MealSlot } from '@/features/nutrition/domain/meal-plan';

/**
 * Local reminders (ADR-P050, rule `reminders@1.0.0`). Pure and deterministic:
 * the same inputs always give the same reminders, in the same order.
 *
 * One-off reminders per date over a rolling window, never repeating triggers,
 * so a slot can be left out on one date only:
 * - a meal reminder for each meal the plan has that day, at the person's time
 *   for that slot, unless the slot is already eaten, logged or skipped;
 * - a training reminder on the plan's training days, unless a workout is
 *   already logged that day;
 * - nothing inside quiet hours (left out, never moved), nothing already past,
 *   nothing at or after the instant access ends.
 */
export const REMINDER_RULE_VERSION = 'reminders@1.0.0';

/** Days ahead, today included: at most 7 × 5 = 35 reminders (iOS keeps 64). */
export const REMINDER_WINDOW_DAYS = 7;

/** `HH:MM`, 24-hour. */
export type ClockTime = string;

export interface ReminderSettings {
  readonly mealsEnabled: boolean;
  readonly trainingEnabled: boolean;
  /** Weigh-in every 15 days, physical evaluation every 60 (`health-reminders@1.0.0`). */
  readonly checkInsEnabled: boolean;
  /** The 15:00 water check, only with a goal the person set (`health-reminders@1.0.0`). */
  readonly waterEnabled: boolean;
  readonly mealTimes: Readonly<Record<MealSlot, ClockTime>>;
  readonly trainingTime: ClockTime;
  /** Off when `null`; may wrap midnight (22:00 → 07:00). */
  readonly quietHours: { readonly start: ClockTime; readonly end: ClockTime } | null;
}

/**
 * ADR-P050 item 4 defaults. Amendment 1 (owner, 2026-12-15): the check-ins and
 * water start on, for existing accounts too, until the person turns them off.
 */
export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
  mealsEnabled: false,
  trainingEnabled: false,
  checkInsEnabled: true,
  waterEnabled: true,
  mealTimes: { BREAKFAST: '07:30', LUNCH: '12:30', SNACK: '16:00', DINNER: '19:30' },
  trainingTime: '17:30',
  quietHours: null,
};

export interface ReminderPlanDay {
  /** Device-local `YYYY-MM-DD`. */
  readonly date: string;
  readonly training: boolean;
  readonly mealSlots: readonly MealSlot[];
}

export interface ReminderInputs {
  readonly settings: ReminderSettings;
  /** The saved plan's days (other dates get nothing). */
  readonly days: readonly ReminderPlanDay[];
  /** `date|slot` keys of meals already eaten, logged or skipped. */
  readonly closedSlots: ReadonlySet<string>;
  /** Dates with a workout already logged. */
  readonly trainedDates: ReadonlySet<string>;
  /** The current instant. */
  readonly now: Date;
  /** When access ends (ADR-P034 Amendment A), or `null` when not known to end. */
  readonly accessEndsAt: Date | null;
}

export type Reminder =
  | {
      readonly id: string;
      readonly kind: 'meal';
      readonly slot: MealSlot;
      readonly date: string;
      readonly at: Date;
    }
  | { readonly id: string; readonly kind: 'training'; readonly date: string; readonly at: Date };

const CLOCK = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isClockTime(value: string): value is ClockTime {
  return CLOCK.test(value);
}

function minutesOf(time: ClockTime): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

/** Whether a clock time falls inside quiet hours (start included, end not). */
export function inQuietHours(time: ClockTime, quiet: ReminderSettings['quietHours']): boolean {
  if (!quiet) return false;
  const t = minutesOf(time);
  const start = minutesOf(quiet.start);
  const end = minutesOf(quiet.end);
  if (start === end) return false;
  return start < end ? t >= start && t < end : t >= start || t < end;
}

/** The local instant of a date at a clock time (the device's time zone). */
export function localInstant(date: string, time: ClockTime): Date {
  return new Date(`${date}T${time}:00`);
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00`);
  d.setDate(d.getDate() + days);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function localDate(instant: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${instant.getFullYear()}-${pad(instant.getMonth() + 1)}-${pad(instant.getDate())}`;
}

export function planReminders(inputs: ReminderInputs): Reminder[] {
  const { settings, now, accessEndsAt } = inputs;
  if (!settings.mealsEnabled && !settings.trainingEnabled) return [];

  const today = localDate(now);
  const lastDay = addDays(today, REMINDER_WINDOW_DAYS - 1);
  const due = (at: Date, time: ClockTime) =>
    !Number.isNaN(at.getTime()) &&
    at.getTime() > now.getTime() &&
    (accessEndsAt === null || at.getTime() < accessEndsAt.getTime()) &&
    !inQuietHours(time, settings.quietHours);

  const reminders: Reminder[] = [];
  const days = [...inputs.days]
    .filter((day) => day.date >= today && day.date <= lastDay)
    .sort((a, b) => a.date.localeCompare(b.date));
  for (const day of days) {
    if (settings.mealsEnabled) {
      for (const slot of MEAL_SLOTS) {
        if (!day.mealSlots.includes(slot)) continue;
        if (inputs.closedSlots.has(`${day.date}|${slot}`)) continue;
        const time = settings.mealTimes[slot];
        const at = localInstant(day.date, time);
        if (due(at, time)) {
          reminders.push({
            id: `meal:${day.date}:${slot}`,
            kind: 'meal',
            slot,
            date: day.date,
            at,
          });
        }
      }
    }
    if (settings.trainingEnabled && day.training && !inputs.trainedDates.has(day.date)) {
      const at = localInstant(day.date, settings.trainingTime);
      if (due(at, settings.trainingTime)) {
        reminders.push({ id: `training:${day.date}`, kind: 'training', date: day.date, at });
      }
    }
  }
  return reminders.sort((a, b) => a.at.getTime() - b.at.getTime() || a.id.localeCompare(b.id));
}
