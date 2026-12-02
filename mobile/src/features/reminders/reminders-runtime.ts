import { router, type Href } from 'expo-router';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { getSession, subscribe as subscribeSession } from '@/features/authentication';
import { useFoodLogStore } from '@/features/nutrition/application/food-log.store';
import { useSkippedMealsStore } from '@/features/nutrition/application/skipped-meals.store';
import {
  getTrialAccessEndsAt,
  subscriptionStore,
} from '@/features/subscriptions/subscription-store';
import { useWeeklyPlanStore } from '@/features/weekly-plan/application/weekly-plan.store';
import { useWorkoutStore } from '@/features/workout/application/workout.store';
import {
  getEntitlementAccess,
  subscribeEntitlementAccess,
} from '@/shared/application/entitlement-access';
import { onLocalDayChange } from '@/shared/application/local-day';
import { translate } from '@/shared/localization/i18n';
import type { TranslationKey } from '@/shared/localization';
import { logError } from '@/shared/infrastructure/logging';

import {
  createReminderScheduler,
  type ReminderAccess,
  type ReminderPlanSnapshot,
} from './application/reminder-scheduler';
import { createReminderSettingsStore } from './application/reminder-settings.store';
import type { Reminder } from './domain/reminder-plan';
import { expoReminderNotifier, type ReminderOpen } from './infrastructure/expo-reminder-notifier';
import { readReminderSettings } from './infrastructure/reminder-settings.repository';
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

function copyOf(reminder: Reminder): { title: string; body: string } {
  if (reminder.kind === 'training') {
    return {
      title: translate('reminders.training.title'),
      body: translate('reminders.training.body'),
    };
  }
  return { title: translate(MEAL_TITLE[reminder.slot]), body: translate('reminders.meal.body') };
}

export const reminderScheduler = createReminderScheduler({
  notifier: expoReminderNotifier,
  currentUserId: currentAccount,
  access: accessFor,
  readSettings: readReminderSettings,
  planSnapshot: planSnapshotFor,
  labels: () => ({
    channelName: translate('reminders.channelName'),
    ateAction: translate('reminders.ateAction'),
  }),
  copy: copyOf,
  now: () => new Date(),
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

/** Where a tap or "Ya comí" leads: the food log with that meal, or Entrenamientos. */
export function routeForReminder(target: ReminderOpen): Href {
  return target.kind === 'meal' && target.slot
    ? { pathname: '/food-log', params: { mealType: target.slot } }
    : '/workouts';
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
  onLocalDayChange(requestReminderRebuild);
  AppState.addEventListener('change', (state) => {
    if (state === 'active') requestReminderRebuild();
  });
  requestReminderRebuild();
}
