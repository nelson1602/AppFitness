import type { MealSlot } from '@/features/nutrition/domain/meal-plan';
import {
  computeWeekAdherence,
  effectivePlanDay,
  type AdherenceTone,
  type SessionResult,
  type WeekLogs,
} from '@/features/weekly-plan/domain/adherence';
import {
  DAYS_PROGRESSION_RULE_VERSION,
  DAYS_PROPOSAL_NOTE,
} from '@/features/weekly-plan/domain/days-progression';
import {
  PROGRESSION_RULE_VERSION,
  progressionNotes,
} from '@/features/weekly-plan/domain/progression';
import {
  completedMoves,
  computeWeekProgress,
  rescheduleSkippedSessions,
  type SessionMove,
  REALTIME_RECALC_RULE_VERSION,
  type ProgressLog,
} from '@/features/weekly-plan/domain/realtime-recalc';
import { addDays, dayIndexInWeek, weekDates } from '@/features/weekly-plan/domain/week';
import type { PlanNote, WeeklyPlan } from '@/features/weekly-plan/domain/weekly-plan';

/**
 * The Sunday Coach report (ADR-P052, rule `weekly-report@1.0.0`). Pure and
 * deterministic: built only from the week's saved plan revisions, the logs and
 * the goal weight, with no clock, store or database access, and no language
 * model. The adherence numbers are `plan-adherence@1.0.0`'s; this rule adds the
 * per-slot breakdown, extra workouts, the weight against the goal and the
 * Coach's adjustments, each with the rule that made it.
 */
export const WEEKLY_REPORT_RULE_VERSION = 'weekly-report@1.0.0';

/** Slot order on screen. */
export const REPORT_SLOTS: readonly MealSlot[] = ['BREAKFAST', 'LUNCH', 'SNACK', 'DINNER'];

/** A weight change smaller than this (kg) toward or away from the goal is "steady". */
export const WEIGHT_STEADY_KG = 0.1;

/** Rule ids of the plan updates a person confirms mid-week (ADR-P042 D3, ADR-P040 v10-A R6). */
const PLAN_UPDATE_RULE = 'plan-update (ADR-P042 D3)';
const TARGETS_RULE = `${REALTIME_RECALC_RULE_VERSION} R6`;

export interface SlotAdherence {
  slot: MealSlot;
  planned: number;
  done: number;
  /** 0–100, whole percent; null when the slot was never planned. */
  pct: number | null;
}

export type WeightDirection = 'toward' | 'away' | 'steady';

export interface WeightTrend {
  /** Last weigh-in of the week minus the last one before it. */
  changeKg: number | null;
  /** Last weigh-in of the week. */
  latestKg: number | null;
  targetKg: number | null;
  /** Distance from the latest weigh-in to the goal, always ≥ 0. */
  remainingKg: number | null;
  /** Whether the week moved the weight toward the goal; null without the three numbers. */
  direction: WeightDirection | null;
}

/**
 * One thing the Coach adjusted, as a code the screen words in plain language.
 * `ruleId` is shown only under "¿Por qué?".
 */
export interface CoachLine {
  /** `week.*`: during the week; `next.*`: for the following week. */
  code: string;
  params?: Readonly<Record<string, string | number>>;
  ruleId: string;
  /** The day it happened, for mid-week lines. */
  date?: string;
}

export type ReportStatus = 'provisional' | 'final';

export interface WeeklyReport {
  ruleVersion: string;
  weekStart: string;
  /** Provisional: Sunday of the week in course; final: the week has ended. */
  status: ReportStatus;
  score: number;
  tone: AdherenceTone;
  meals: { planned: number; done: number; pct: number; slots: SlotAdherence[] };
  workouts: { planned: number; done: number; extra: number; sessions: SessionResult[] };
  calories: {
    average: number | null;
    target: number;
    daysInTarget: number;
    loggedDays: number;
  };
  weight: WeightTrend;
  coach: CoachLine[];
}

export interface WeeklyReportInput {
  /** Every revision of the week, any order. */
  revisions: readonly WeeklyPlan[];
  logs: WeekLogs;
  targetWeightKg: number | null;
  /**
   * The notes of the FOLLOWING week's first revision: what the Coach actually
   * changed. `undefined` when that week has no plan yet, so the report
   * previews it with the same progression rule; `null` when it will never have
   * one (the person skipped it), so nothing is said about it.
   */
  nextWeekNotes: readonly PlanNote[] | null | undefined;
  status: ReportStatus;
}

/** The current week's report opens on its Sunday (ADR-P052 decision 3). */
export function isReportDay(today: string): boolean {
  return dayIndexInWeek(today) === 6;
}

const round1 = (value: number) => Math.round(value * 10) / 10;

function slotAdherence(revisions: readonly WeeklyPlan[], logs: WeekLogs, dates: string[]) {
  const counts = new Map<MealSlot, { planned: number; done: number }>(
    REPORT_SLOTS.map((slot) => [slot, { planned: 0, done: 0 }]),
  );
  for (const date of dates) {
    const effective = effectivePlanDay(revisions, date);
    if (!effective) continue;
    for (const meal of effective.day.meals) {
      const count = counts.get(meal.slot);
      if (!count) continue;
      count.planned += 1;
      if (logs.mealSlotsDone.has(`${date}|${meal.slot}`)) count.done += 1;
    }
  }
  return REPORT_SLOTS.map((slot) => {
    const { planned, done } = counts.get(slot) ?? { planned: 0, done: 0 };
    return { slot, planned, done, pct: planned > 0 ? Math.round((100 * done) / planned) : null };
  });
}

function weightTrend(logs: WeekLogs, weekStart: string, targetKg: number | null): WeightTrend {
  const weekEnd = addDays(weekStart, 6);
  const byDate = [...logs.weights].sort((a, b) => a.date.localeCompare(b.date));
  const before = byDate.filter((entry) => entry.date < weekStart).at(-1);
  const during = byDate.filter((entry) => entry.date >= weekStart && entry.date <= weekEnd).at(-1);
  const latestKg = during?.weightKg ?? null;
  const changeKg = before && during ? round1(during.weightKg - before.weightKg) : null;
  const remainingKg =
    latestKg !== null && targetKg !== null ? round1(Math.abs(latestKg - targetKg)) : null;
  let direction: WeightDirection | null = null;
  if (before && during && targetKg !== null) {
    const closer = Math.abs(before.weightKg - targetKg) - Math.abs(during.weightKg - targetKg);
    direction =
      closer >= WEIGHT_STEADY_KG ? 'toward' : closer <= -WEIGHT_STEADY_KG ? 'away' : 'steady';
  }
  return { changeKg, latestKg, targetKg, remainingKg, direction };
}

/**
 * R3 as it happened: the week replayed day by day, each day seeing only the
 * workouts logged before it, the same way the plan moved skipped sessions on
 * screen. Returns each skipped session's last destination, so a session the
 * Coach moved is listed as soon as it moved, done or not.
 */
function movedSessions(
  trainingDays: readonly { date: string; sessionKey: string }[],
  progressLogs: readonly ProgressLog[],
  dates: string[],
  chosenTrainingDays: number,
): Map<string, SessionMove> {
  const latest = new Map<string, SessionMove>();
  for (const today of dates) {
    const before = progressLogs.filter((log) => log.localDate < today);
    const doneBefore = completedMoves({ weekDates: dates, trainingDays, logs: before });
    const moves = rescheduleSkippedSessions({
      weekDates: dates,
      trainingDays,
      fulfilledDates: computeWeekProgress({ weekDates: dates, trainingDays, logs: before })
        .fulfilledDates,
      today,
      chosenTrainingDays,
      occupiedDates: doneBefore.map((move) => move.to),
    });
    for (const move of moves) {
      // A session that lost its day to another one is no longer moved there.
      for (const [from, held] of latest) {
        if (held.to === move.to && from !== move.from) latest.delete(from);
      }
      latest.set(move.from, move);
    }
  }
  return latest;
}

/** Mid-week: confirmed plan updates and sessions the Coach moved (done or not). */
function weekLines(
  revisions: readonly WeeklyPlan[],
  progressLogs: readonly ProgressLog[],
  sessions: readonly SessionResult[],
  dates: string[],
  chosenTrainingDays: number,
): CoachLine[] {
  const lines: CoachLine[] = [];
  for (const revision of [...revisions].sort((a, b) => a.revision - b.revision)) {
    if (revision.trigger !== 'CHANGE') continue;
    for (const note of revision.notes) {
      const change = /^plan\.changed\.(\w+)$/.exec(note.code)?.[1];
      if (!change) continue;
      lines.push({
        code: `week.updated.${change}`,
        date: revision.effectiveFrom,
        ruleId:
          change === 'targets'
            ? TARGETS_RULE
            : change === 'moreDays'
              ? DAYS_PROGRESSION_RULE_VERSION
              : PLAN_UPDATE_RULE,
      });
    }
  }
  const trainingDays = sessions.map((session) => ({
    date: session.date,
    sessionKey: session.sessionKey,
  }));
  const done = completedMoves({ weekDates: dates, trainingDays, logs: progressLogs });
  for (const move of done) {
    lines.push({
      code: 'week.moved',
      date: move.from,
      params: { from: move.from, to: move.to },
      ruleId: `${REALTIME_RECALC_RULE_VERSION} R3`,
    });
  }
  const fulfilled = new Set(sessions.filter((session) => session.done).map((s) => s.date));
  const doneFrom = new Set(done.map((move) => move.from));
  for (const move of movedSessions(
    trainingDays,
    progressLogs,
    dates,
    chosenTrainingDays,
  ).values()) {
    if (doneFrom.has(move.from) || fulfilled.has(move.from)) continue;
    lines.push({
      code: 'week.movedPending',
      date: move.from,
      params: { from: move.from, to: move.to },
      ruleId: `${REALTIME_RECALC_RULE_VERSION} R3`,
    });
  }
  return lines.sort((a, b) => (a.date ?? '').localeCompare(b.date ?? ''));
}

function nextLine(note: PlanNote): CoachLine | null {
  switch (note.code) {
    case 'plan.progression.up':
    case 'plan.progression.max':
    case 'plan.progression.keep':
    case 'plan.calories.closer':
      return {
        code: `next.${note.code.slice('plan.'.length)}`,
        params: note.params,
        ruleId: PROGRESSION_RULE_VERSION,
      };
    case DAYS_PROPOSAL_NOTE:
      return {
        code: 'next.days.proposal',
        params: note.params,
        ruleId: DAYS_PROGRESSION_RULE_VERSION,
      };
    default:
      return null;
  }
}

export function buildWeeklyReport(input: WeeklyReportInput): WeeklyReport | null {
  const adherence = computeWeekAdherence(input.revisions, input.logs);
  if (!adherence) return null;
  const { weekStart } = adherence;
  const dates = weekDates(weekStart);

  const progressLogs: ProgressLog[] = input.logs.workouts.map((log, index) => ({
    id: log.id ?? `${log.localDate}#${index}`,
    localDate: log.localDate,
    finished: log.finished,
    planDate: log.planLink?.planDate ?? null,
    ...(log.startedAt !== undefined ? { startedAt: log.startedAt } : {}),
  }));
  const extra = computeWeekProgress({
    weekDates: dates,
    trainingDays: adherence.sessions.map((s) => ({ date: s.date, sessionKey: s.sessionKey })),
    logs: progressLogs,
  }).extra;

  const latest = [...input.revisions].sort((a, b) => b.revision - a.revision)[0];
  const nextNotes =
    input.nextWeekNotes === undefined
      ? progressionNotes({
          loadStep: latest.loadStep,
          plannedSessions: adherence.plannedSessions,
          fulfilledSessions: adherence.fulfilledSessions,
          daysInCalorieTarget: adherence.daysInCalorieTarget,
        })
      : (input.nextWeekNotes ?? []);

  const loggedDays = dates.filter((date) => input.logs.caloriesByDate.has(date)).length;

  return {
    ruleVersion: WEEKLY_REPORT_RULE_VERSION,
    weekStart,
    status: input.status,
    score: adherence.score,
    tone: adherence.tone,
    meals: {
      planned: adherence.plannedMeals,
      done: adherence.mealsDone,
      pct: adherence.mealPct,
      slots: slotAdherence(input.revisions, input.logs, dates),
    },
    workouts: {
      planned: adherence.plannedSessions,
      done: adherence.fulfilledSessions,
      extra,
      sessions: adherence.sessions,
    },
    calories: {
      average: adherence.averageDailyCalories,
      target: adherence.targetCalories,
      daysInTarget: adherence.daysInCalorieTarget,
      loggedDays,
    },
    weight: weightTrend(input.logs, weekStart, input.targetWeightKg),
    coach: [
      ...weekLines(
        input.revisions,
        progressLogs,
        adherence.sessions,
        dates,
        latest.plan.inputs.trainingDays,
      ),
      ...nextNotes.map(nextLine).filter((line): line is CoachLine => line !== null),
    ],
  };
}

/**
 * Whether a past week can be frozen now: its following week has a plan (so
 * the Coach's next-week change is known), or has also ended without one.
 */
export function canFreeze(
  weekStart: string,
  currentWeekStart: string,
  nextWeekHasPlan: boolean,
): boolean {
  if (weekStart >= currentWeekStart) return false;
  return nextWeekHasPlan || addDays(weekStart, 7) < currentWeekStart;
}
