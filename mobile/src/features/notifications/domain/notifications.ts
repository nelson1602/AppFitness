/**
 * In-app notifications (ADR-P039 D4). No push; nothing is sent or synced.
 *
 * Every item is derived deterministically from data already on the device, and
 * its id is stable for the period it covers (a day, an ISO week, a month), so
 * "read" survives app restarts and a new period brings the reminder back. The
 * "iCoach adjusted your plan" item waits for ADR-P040.
 *
 * 1.2.0 (ADR-P034 Amendment A item 6, FEATURE-023 S-B): in read-only the list
 * is a single "Activa Pro" item; no logging, weigh-in or evaluation reminder
 * is built, because none of them can be acted on without access.
 *
 * 1.3.0 (ADR-P050 Amendment 1): a weigh-in is due after 15 days, the
 * evaluation after 60, the same days the local reminders use.
 */
export const NOTIFICATION_RULE_VERSION = 'notifications@1.3.0';

export type NotificationKind =
  'today-training' | 'today-rest' | 'weigh-in' | 'evaluation-review' | 'activate-pro';
/** The screen each notification opens. */
export type NotificationTarget = 'workouts' | 'progress' | 'profile' | 'subscription';

/**
 * The read-only item's id. Not tied to a period: read once, it stays read, and
 * the list still shows it for as long as access is read-only.
 */
export const ACTIVATE_PRO_NOTIFICATION_ID = 'activate-pro';

export interface AppNotification {
  readonly id: string;
  readonly kind: NotificationKind;
  readonly target: NotificationTarget;
  /**
   * Whole days since the event the item is about (1.1.0): 0 for today's plan,
   * the days since the last weight or the evaluation, or `null` when there was
   * none. The list words it ("Hoy", "Ayer", "Hace 3 días").
   */
  readonly ageDays: number | null;
}

export interface NotificationInputs {
  /** Device-local `YYYY-MM-DD`. */
  readonly today: string;
  /** Monday of today's ISO week, `YYYY-MM-DD`. */
  readonly weekStart: string;
  /** Today from the generated plan, or `null` without one. */
  readonly todayPlan: 'training' | 'rest' | null;
  /** Device-local date of the latest body weight, or `null`. */
  readonly lastWeightDate: string | null;
  /** Wellness-safety evaluation date, or `null` when there is none. */
  readonly evaluationDate: string | null;
  /** 1.2.0: access is read-only (ADR-P034 Amendment A). */
  readonly readOnly: boolean;
}

/** A weigh-in is due when nothing was logged for this many days. */
export const WEIGH_IN_DAYS = 15;
/** The evaluation is worth redoing after this many days. */
export const EVALUATION_REVIEW_DAYS = 60;

function daysBetween(from: string, to: string): number {
  const ms = Date.parse(`${to}T00:00:00.000Z`) - Date.parse(`${from}T00:00:00.000Z`);
  return Math.round(ms / 86_400_000);
}

export function buildNotifications(inputs: NotificationInputs): AppNotification[] {
  if (inputs.readOnly) {
    return [
      {
        id: ACTIVATE_PRO_NOTIFICATION_ID,
        kind: 'activate-pro',
        target: 'subscription',
        ageDays: null,
      },
    ];
  }
  const items: AppNotification[] = [];
  if (inputs.todayPlan === 'training') {
    items.push({
      id: `today-training:${inputs.today}`,
      kind: 'today-training',
      target: 'workouts',
      ageDays: 0,
    });
  } else if (inputs.todayPlan === 'rest') {
    items.push({
      id: `today-rest:${inputs.today}`,
      kind: 'today-rest',
      target: 'workouts',
      ageDays: 0,
    });
  }
  const weightAge =
    inputs.lastWeightDate === null ? null : daysBetween(inputs.lastWeightDate, inputs.today);
  if (weightAge === null || weightAge >= WEIGH_IN_DAYS) {
    items.push({
      id: `weigh-in:${inputs.weekStart}`,
      kind: 'weigh-in',
      target: 'progress',
      ageDays: weightAge,
    });
  }
  const evaluationAge =
    inputs.evaluationDate === null ? null : daysBetween(inputs.evaluationDate, inputs.today);
  if (evaluationAge === null || evaluationAge >= EVALUATION_REVIEW_DAYS) {
    items.push({
      id: `evaluation-review:${inputs.today.slice(0, 7)}`,
      kind: 'evaluation-review',
      target: 'profile',
      ageDays: evaluationAge,
    });
  }
  return items;
}

/** Unread = not in the read set. Order is the rule order above. */
export function unreadOf(
  items: readonly AppNotification[],
  readIds: ReadonlySet<string>,
): AppNotification[] {
  return items.filter((item) => !readIds.has(item.id));
}
