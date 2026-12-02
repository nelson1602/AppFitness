import { redirectNotificationLaunch } from '@/features/reminders/domain/notification-launch';

/**
 * Expo Router's hook for URLs the system opens the app with. Only the
 * notification library's own URL is rewritten (ADR-P050); deep links such as
 * `appfitness://food-log?mealType=LUNCH` pass through unchanged.
 */
export function redirectSystemPath({ path, initial }: { path: string; initial: boolean }) {
  return redirectNotificationLaunch(path, initial);
}
