import {
  planHealthReminders,
  type HealthReminder,
  type WaterStatus,
} from '../domain/health-reminders';
import {
  planReminders,
  type Reminder,
  type ReminderPlanDay,
  type ReminderSettings,
} from '../domain/reminder-plan';
import type {
  ReminderLabels,
  ReminderNotifier,
  ScheduledReminder,
} from '../infrastructure/expo-reminder-notifier';

/**
 * Keeps the phone's scheduled reminders equal to `reminders@1.0.0` for the
 * signed-in account (ADR-P050 item 3). Every change rebuilds the whole
 * schedule; nothing is patched.
 *
 * - Signed out, read-only access, both switches off or no permission:
 *   everything is cancelled.
 * - The session still being restored (a cold start, including one from a
 *   tapped reminder) or locked, access still being checked, or the plan not
 *   loaded yet: the schedule is left as it is, so missing data never cancels
 *   reminders by accident.
 * - The same reminders as last applied: no native call at all.
 */
export interface ReminderPlanSnapshot {
  readonly days: readonly ReminderPlanDay[];
  readonly closedSlots: ReadonlySet<string>;
  readonly trainedDates: ReadonlySet<string>;
}

/** What the check-in and water reminders read (the synced local data). */
export interface HealthSnapshot {
  readonly lastWeightDate: string | null;
  readonly evaluationDate: string | null;
  /** `null` without a water goal the person set. */
  readonly water: WaterStatus | null;
}

export type AnyReminder = Reminder | HealthReminder;

export type ReminderAccess =
  | { readonly state: 'allowed'; readonly endsAt: Date | null }
  | { readonly state: 'denied' }
  | { readonly state: 'unknown' };

export interface ReminderSchedulerDeps {
  readonly notifier: ReminderNotifier;
  /**
   * The signed-in account; `null` once signed out; `undefined` while not
   * known yet (the session being restored, or the biometric lock screen).
   */
  currentUserId(): string | null | undefined;
  /** Access for that account (ADR-P034 Amendment A). */
  access(userId: string): ReminderAccess;
  readSettings(userId: string): Promise<ReminderSettings>;
  /** The loaded plan and what is already done, or `null` while not loaded. */
  planSnapshot(userId: string): ReminderPlanSnapshot | null;
  /** Weigh-ins, evaluation and water for that account, read afresh (ADR-P050 Amendment 1). */
  healthSnapshot(userId: string): Promise<HealthSnapshot>;
  labels(): ReminderLabels;
  copy(reminder: AnyReminder): { title: string; body: string };
  now(): Date;
  report(scope: string, error: unknown): void;
}

export interface ReminderScheduler {
  /** Rebuilds now; calls are serialized, so the last one always wins. */
  rebuild(): Promise<void>;
  /** Forgets what was applied (after a sign-out), so the next rebuild applies again. */
  forget(): void;
}

export function createReminderScheduler(deps: ReminderSchedulerDeps): ReminderScheduler {
  /** What the phone holds now: `null` unknown, `''` nothing, else a signature. */
  let applied: string | null = null;
  let queue: Promise<void> = Promise.resolve();

  const cancelAll = async () => {
    if (applied === '') return;
    await deps.notifier.cancelAll();
    applied = '';
  };

  const run = async () => {
    if (!deps.notifier.supported) return;
    const userId = deps.currentUserId();
    if (userId === undefined) return;
    if (userId === null) {
      await cancelAll();
      return;
    }
    const access = deps.access(userId);
    if (access.state === 'unknown') return;
    if (access.state === 'denied') {
      await cancelAll();
      return;
    }
    const settings = await deps.readSettings(userId);
    const planned = settings.mealsEnabled || settings.trainingEnabled;
    const health = settings.checkInsEnabled || settings.waterEnabled;
    if (!planned && !health) {
      await cancelAll();
      return;
    }
    if ((await deps.notifier.permission()) !== 'granted') {
      await cancelAll();
      return;
    }
    // Meals and training need the loaded plan; until then nothing changes.
    const snapshot = planned ? deps.planSnapshot(userId) : null;
    if (planned && snapshot === null) return;
    const healthData = health ? await deps.healthSnapshot(userId) : null;

    const now = deps.now();
    const reminders: AnyReminder[] = [
      ...(snapshot
        ? planReminders({
            settings,
            days: snapshot.days,
            closedSlots: snapshot.closedSlots,
            trainedDates: snapshot.trainedDates,
            now,
            accessEndsAt: access.endsAt,
          })
        : []),
      ...(healthData
        ? planHealthReminders({ settings, ...healthData, now, accessEndsAt: access.endsAt })
        : []),
    ].sort((a, b) => a.at.getTime() - b.at.getTime() || a.id.localeCompare(b.id));
    // The account may have changed while the settings were read.
    if (deps.currentUserId() !== userId) return;

    const labels = deps.labels();
    const scheduled: ScheduledReminder[] = reminders.map((reminder) => ({
      id: reminder.id,
      at: reminder.at,
      kind: reminder.kind,
      slot: reminder.kind === 'meal' ? reminder.slot : undefined,
      date: reminder.date,
      ...deps.copy(reminder),
    }));
    const signature = JSON.stringify([
      userId,
      labels,
      scheduled.map((r) => [r.id, r.at.getTime(), r.title, r.body]),
    ]);
    if (signature === applied) return;
    if (scheduled.length === 0) {
      await cancelAll();
      return;
    }
    await deps.notifier.replaceAll(scheduled, labels);
    applied = signature;
  };

  return {
    rebuild: () => {
      queue = queue.then(run).catch((error: unknown) => {
        // A failed native call leaves the phone in an unknown state.
        applied = null;
        deps.report('reminders.rebuild', error);
      });
      return queue;
    },
    forget: () => {
      applied = null;
    },
  };
}
