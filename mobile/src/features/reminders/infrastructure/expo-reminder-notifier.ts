import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { MealSlot } from '@/features/nutrition/domain/meal-plan';

/**
 * The only file that knows `expo-notifications` (ADR-P050). Local
 * notifications only: no push token is ever requested.
 *
 * Reminders are never `localOnly`, so Wear OS bridges them and Apple Watch
 * mirrors them, with the "Ya comí" action.
 */
export type ReminderPermission = 'granted' | 'denied' | 'undetermined';

export interface ScheduledReminder {
  readonly id: string;
  readonly at: Date;
  readonly title: string;
  readonly body: string;
  readonly kind: ReminderKind;
  readonly slot?: MealSlot;
  readonly date: string;
}

/** ADR-P050 Amendment 1 adds the check-ins and water. */
export type ReminderKind = 'meal' | 'training' | 'weigh-in' | 'evaluation' | 'water';
const REMINDER_KINDS: readonly string[] = ['meal', 'training', 'weigh-in', 'evaluation', 'water'];

/** Localized labels the channel and the action carry. */
export interface ReminderLabels {
  readonly channelName: string;
  readonly ateAction: string;
}

/** What a tap or the action opens; the presentation layer turns it into a route. */
export interface ReminderOpen {
  readonly kind: ReminderKind;
  readonly slot: MealSlot | null;
}

export interface ReminderNotifier {
  readonly supported: boolean;
  permission(): Promise<ReminderPermission>;
  requestPermission(): Promise<ReminderPermission>;
  /** Cancels every scheduled reminder and schedules exactly these. */
  replaceAll(reminders: readonly ScheduledReminder[], labels: ReminderLabels): Promise<void>;
  cancelAll(): Promise<void>;
  /** Calls `open` for a tap or an action, including the one that launched the app. */
  onOpen(open: (target: ReminderOpen) => void): () => void;
}

export const REMINDER_CHANNEL_ID = 'reminders';
export const MEAL_CATEGORY_ID = 'meal-reminder';
export const ATE_ACTION_ID = 'ate';

const MEAL_SLOTS: readonly string[] = ['BREAKFAST', 'LUNCH', 'SNACK', 'DINNER'];

/**
 * Android 13+ reports a permission never asked as `denied` with
 * `canAskAgain: true`; only `canAskAgain: false` means the person said no (or
 * turned it off in settings). Reading the first as denied showed "Las
 * notificaciones están desactivadas" before anyone was asked (emulator,
 * 2026-11-30).
 */
function toPermission(status: Notifications.NotificationPermissionsStatus): ReminderPermission {
  if (status.granted) return 'granted';
  return status.canAskAgain === false ? 'denied' : 'undetermined';
}

/** Reads our own data back; anything else (not a reminder) opens nothing. */
export function openTargetOf(data: unknown): ReminderOpen | null {
  if (!data || typeof data !== 'object') return null;
  const { reminder, slot } = data as { reminder?: unknown; slot?: unknown };
  if (reminder !== 'meal' && typeof reminder === 'string' && REMINDER_KINDS.includes(reminder)) {
    return { kind: reminder as ReminderKind, slot: null };
  }
  if (reminder === 'meal' && typeof slot === 'string' && MEAL_SLOTS.includes(slot)) {
    return { kind: 'meal', slot: slot as MealSlot };
  }
  return null;
}

let handlerSet = false;

async function prepare(labels: ReminderLabels): Promise<void> {
  if (!handlerSet) {
    handlerSet = true;
    // In the foreground: a quiet banner, no sound, no badge.
    Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowBanner: true,
        shouldShowList: true,
        shouldPlaySound: false,
        shouldSetBadge: false,
      }),
    });
  }
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL_ID, {
      name: labels.channelName,
      importance: Notifications.AndroidImportance.DEFAULT,
      // ADR-P050 item 8: content hidden on a secure lock screen.
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PRIVATE,
    });
  }
  await Notifications.setNotificationCategoryAsync(MEAL_CATEGORY_ID, [
    {
      identifier: ATE_ACTION_ID,
      buttonTitle: labels.ateAction,
      // Opens the app on the phone (also from the watch); it never logs alone.
      options: { opensAppToForeground: true },
    },
  ]);
}

export const expoReminderNotifier: ReminderNotifier = {
  supported: Platform.OS === 'android' || Platform.OS === 'ios',
  permission: async () => toPermission(await Notifications.getPermissionsAsync()),
  requestPermission: async () =>
    toPermission(
      await Notifications.requestPermissionsAsync({
        ios: { allowAlert: true, allowSound: true, allowBadge: false },
      }),
    ),
  replaceAll: async (reminders, labels) => {
    await prepare(labels);
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const reminder of reminders) {
      await Notifications.scheduleNotificationAsync({
        identifier: reminder.id,
        content: {
          title: reminder.title,
          body: reminder.body,
          data: { reminder: reminder.kind, slot: reminder.slot ?? null, date: reminder.date },
          ...(reminder.kind === 'meal' ? { categoryIdentifier: MEAL_CATEGORY_ID } : {}),
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: reminder.at,
          channelId: REMINDER_CHANNEL_ID,
        },
      });
    }
  },
  cancelAll: () => Notifications.cancelAllScheduledNotificationsAsync(),
  onOpen: (open) => {
    const handle = (response: Notifications.NotificationResponse | null) => {
      const target = openTargetOf(response?.notification.request.content.data);
      if (target) open(target);
    };
    // The response that launched the app from a closed state.
    handle(Notifications.getLastNotificationResponse());
    const subscription = Notifications.addNotificationResponseReceivedListener(handle);
    return () => subscription.remove();
  },
};
