import { router, type Href } from 'expo-router';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { getSession, subscribe as subscribeSession } from '@/features/authentication';
import { useDashboardStore } from '@/features/dashboard/application/dashboard.store';
import { useHealthConnectStore } from '@/features/health-connect/application/health-connect.store';
import { useFoodLogStore } from '@/features/nutrition/application/food-log.store';
import { useSkippedMealsStore } from '@/features/nutrition/application/skipped-meals.store';
import { getLatestBodyWeightDate } from '@/features/progress/application/progress.service';
import { useProgressStore } from '@/features/progress/application/progress.store';
import {
  getTrialAccessEndsAt,
  subscriptionStore,
} from '@/features/subscriptions/subscription-store';
import { readWaterReminderStatus } from '@/features/water/application/water-status';
import { useWaterStore } from '@/features/water/application/water.store';
import { getMyWellnessSafetyProfile } from '@/features/wellness';
import { useWellnessSafetyProfileStore } from '@/features/wellness/application/wellness-safety-profile.store';
import { useWeeklyPlanStore } from '@/features/weekly-plan/application/weekly-plan.store';
import { useWorkoutStore } from '@/features/workout/application/workout.store';
import {
  getEntitlementAccess,
  subscribeEntitlementAccess,
} from '@/shared/application/entitlement-access';
import { onLocalDayChange } from '@/shared/application/local-day';
import { translate } from '@/shared/localization/i18n';
import { interpolate } from '@/shared/localization/format';
import type { TranslationKey } from '@/shared/localization';
import { logError } from '@/shared/infrastructure/logging';

import {
  createReminderScheduler,
  type AnyReminder,
  type HealthSnapshot,
  type ReminderAccess,
  type ReminderPlanSnapshot,
} from './application/reminder-scheduler';
import { createReminderSettingsStore } from './application/reminder-settings.store';
import { localDate } from './domain/reminder-plan';
import { expoReminderNotifier, type ReminderOpen } from './infrastructure/expo-reminder-notifier';
import {
  markPermissionAsked,
  readPermissionAsked,
  readReminderSettings,
} from './infrastructure/reminder-settings.repository';
import { createPermissionPrompt } from './application/permission-prompt';
import { currentAccount } from './infrastructure/session-account';

/**
 * Composition of the local reminders (ADR-P050). The schedule is rebuilt from
 * the stores the app already keeps, so every log, "Omitir", plan change or
 * rebalance reschedules without touching those features.
 */

const MEAL_TITLE: Record<string, TranslationKey> = {
  BREAKFAST: 'reminders.meal.breakfastTitle',
  LUNCH: 'reminders.meal.lunchTitle',
  SNACK: 'reminders.meal.snackTitle',
  DINNER: 'reminders.meal.dinnerTitle',
};

function localDateOf(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** ADR-P034 Amendment A: active or unregulated only; "checking" is unknown. */
function accessFor(userId: string): ReminderAccess {
  const access = getEntitlementAccess();
  if (access.mode === 'unregulated') return { state: 'allowed', endsAt: null };
  if (access.mode === 'checking' || access.userId !== userId) return { state: 'unknown' };
  if (access.mode !== 'active') return { state: 'denied' };
  // The app trial's end while the trial grants access (FEATURE-023 S-F), else
  // the provider's period end, if it reported one.
  const expiresAt =
    getTrialAccessEndsAt(userId) ?? subscriptionStore.getState().access?.expiresAt ?? null;
  const endsAt = expiresAt ? new Date(expiresAt) : null;
  return { state: 'allowed', endsAt: endsAt && Number.isFinite(endsAt.getTime()) ? endsAt : null };
}

/** The saved plan and what is already done, from the loaded stores. */
function planSnapshotFor(userId: string): ReminderPlanSnapshot | null {
  const plan = useWeeklyPlanStore.getState();
  if (plan.status !== 'ready' || !plan.current || plan.current.userId !== userId) return null;

  const closed = new Set<string>([...plan.mealSlotsDone, ...plan.mealSlotsLogged]);
  const log = useFoodLogStore.getState();
  if (log.status === 'ready') {
    for (const item of log.items) closed.add(`${log.date}|${item.mealType}`);
  }
  const skipped = useSkippedMealsStore.getState();
  if (skipped.key?.startsWith(`${userId}|`)) {
    const date = skipped.key.slice(userId.length + 1);
    for (const slot of skipped.slots) closed.add(`${date}|${slot}`);
  }
  const trainedDates = new Set(
    useWorkoutStore
      .getState()
      .workoutLogs.filter((log) => log.userId === userId)
      .map((log) => localDateOf(log.startedAt)),
  );

  return {
    days: plan.current.plan.days.map((day) => ({
      date: day.date,
      training: day.workout.kind === 'TRAINING',
      mealSlots: day.meals.map((meal) => meal.slot),
    })),
    closedSlots: closed,
    trainedDates,
  };
}

/**
 * The check-ins and water read afresh from the synced local rows (ADR-P050
 * Amendment 1), so a pull from the server moves them like a local log does.
 * Health Connect's hydration counts toward today's water, as on Inicio.
 */
async function healthSnapshotFor(userId: string): Promise<HealthSnapshot> {
  const today = localDate(new Date());
  const [lastWeightDate, wellness, water] = await Promise.all([
    getLatestBodyWeightDate(userId),
    getMyWellnessSafetyProfile(),
    readWaterReminderStatus(userId, today),
  ]);
  const health = useHealthConnectStore.getState();
  const healthMl =
    health.userId === userId && health.today === today && health.granted.includes('Hydration')
      ? Math.max(0, Math.round(health.totals?.hydrationMl ?? 0))
      : 0;
  return {
    lastWeightDate,
    evaluationDate: wellness?.evaluationDate ?? null,
    water: water && {
      goalMl: water.goalMl,
      unit: water.unit,
      todayMl: water.loggedMl + healthMl,
      lastLoggedAt: water.lastLoggedAt,
    },
  };
}

/** "toma un vaso" / "250 ml" / "8 oz": the person's unit (ADR-P048 amendment 3). */
const WATER_BODY: Record<string, TranslationKey> = {
  GLASS: 'reminders.water.bodyGlass',
  ML: 'reminders.water.bodyMl',
  OZ: 'reminders.water.bodyOz',
};
const WATER_AMOUNT: Record<string, string> = { GLASS: '1', ML: '250', OZ: '8' };

function copyOf(reminder: AnyReminder): { title: string; body: string } {
  if (reminder.kind === 'weigh-in' || reminder.kind === 'evaluation') {
    const key =
      reminder.kind === 'weigh-in' ? 'reminders.weighIn.body' : 'reminders.evaluation.body';
    return {
      title: translate('reminders.coachTitle'),
      body: interpolate(translate(key), { days: String(reminder.days) }),
    };
  }
  if (reminder.kind === 'water') {
    return {
      title: translate('reminders.coachTitle'),
      body: interpolate(translate(WATER_BODY[reminder.unit] ?? 'reminders.water.bodyGlass'), {
        hours: String(reminder.hours),
        amount: WATER_AMOUNT[reminder.unit] ?? '1',
      }),
    };
  }
  if (reminder.kind === 'meal') {
    return { title: translate(MEAL_TITLE[reminder.slot]), body: translate('reminders.meal.body') };
  }
  return {
    title: translate('reminders.training.title'),
    body: translate('reminders.training.body'),
  };
}

export const reminderScheduler = createReminderScheduler({
  notifier: expoReminderNotifier,
  currentUserId: currentAccount,
  access: accessFor,
  readSettings: readReminderSettings,
  planSnapshot: planSnapshotFor,
  healthSnapshot: healthSnapshotFor,
  labels: () => ({
    channelName: translate('reminders.channelName'),
    ateAction: translate('reminders.ateAction'),
  }),
  copy: copyOf,
  now: () => new Date(),
  report: logError,
});

/**
 * ADR-P050 Amendment 1: asks once for the notification permission the
 * default-on check-ins and water need. Inicio calls it on focus.
 */
export const askReminderPermissionOnce = createPermissionPrompt({
  notifier: expoReminderNotifier,
  currentUserId: currentAccount,
  access: accessFor,
  readSettings: readReminderSettings,
  wasAsked: readPermissionAsked,
  markAsked: markPermissionAsked,
  rebuild: () => requestReminderRebuild(),
  report: logError,
});

/** Perfil → Recordatorios; every change rebuilds the schedule. */
export const useReminderSettingsStore = createReminderSettingsStore({
  notifier: expoReminderNotifier,
  rebuild: () => requestReminderRebuild(),
});

const REBUILD_DELAY_MS = 400;
let timer: ReturnType<typeof setTimeout> | null = null;

/** Coalesces bursts of store updates into one rebuild. */
export function requestReminderRebuild(): void {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    void reminderScheduler.rebuild();
  }, REBUILD_DELAY_MS);
}

/**
 * Where a tap or "Ya comí" leads: the food log with that meal, Entrenamientos,
 * the weigh-in, the evaluation or today's water.
 */
export function routeForReminder(target: ReminderOpen): Href {
  if (target.kind === 'meal' && target.slot) {
    return { pathname: '/food-log', params: { mealType: target.slot } };
  }
  if (target.kind === 'weigh-in') return '/progress-log';
  if (target.kind === 'evaluation') return '/evaluation';
  if (target.kind === 'water') return '/water';
  return '/workouts';
}

/**
 * Opens what a tapped reminder (or its "Ya comí") points to, including the one
 * that launched the app. Used by the root layout once its navigator is
 * mounted. A signed-out or locked app lands on its own gate first; the route
 * guards decide, as for any link.
 */
export function useReminderOpen(): void {
  useEffect(() => {
    if (!expoReminderNotifier.supported) return undefined;
    return expoReminderNotifier.onOpen((target) => {
      try {
        router.push(routeForReminder(target));
      } catch (error) {
        logError('reminders.open', error);
      }
    });
  }, []);
}

let initialized = false;

/** Called once by the root layout. Web: nothing happens. */
export function initializeReminders(): void {
  if (initialized || !expoReminderNotifier.supported) return;
  initialized = true;

  let owner = getSession()?.user.id ?? null;
  subscribeSession((_status, session) => {
    const next = session?.user.id ?? null;
    if (next !== owner) {
      owner = next;
      reminderScheduler.forget();
    }
    requestReminderRebuild();
  });
  subscribeEntitlementAccess(requestReminderRebuild);
  useWeeklyPlanStore.subscribe(requestReminderRebuild);
  useFoodLogStore.subscribe(requestReminderRebuild);
  useSkippedMealsStore.subscribe(requestReminderRebuild);
  useWorkoutStore.subscribe(requestReminderRebuild);
  // ADR-P050 Amendment 1: a weigh-in, an evaluation, a drink, Health Connect's
  // hydration or a finished sync (server rows pulled) rebuilds the check-ins
  // and water.
  useProgressStore.subscribe(requestReminderRebuild);
  useWellnessSafetyProfileStore.subscribe(requestReminderRebuild);
  useWaterStore.subscribe(requestReminderRebuild);
  useHealthConnectStore.subscribe(requestReminderRebuild);
  useDashboardStore.subscribe(requestReminderRebuild);
  onLocalDayChange(requestReminderRebuild);
  AppState.addEventListener('change', (state) => {
    if (state === 'active') requestReminderRebuild();
  });
  requestReminderRebuild();
}
