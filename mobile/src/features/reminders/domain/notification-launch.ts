/**
 * A tapped notification (or its "Ya comí") opens the app with the library's
 * own URL, `expo-notifications://notifications/…` (ADR-P050). That URL is not
 * a route: left alone, Expo Router navigates to it after the reminder's own
 * navigation and wins (the food log never opened on the emulator, 2026-11-30).
 *
 * For such a URL: on a cold start, open the app as usual (`/`); the reminder
 * handler then opens its screen. While the app runs, do nothing (`null`).
 * Every other path passes through unchanged.
 */
const NOTIFICATION_URL = /^expo-notifications:/i;

export function redirectNotificationLaunch(path: string, initial: boolean): string | null {
  if (!NOTIFICATION_URL.test(path)) return path;
  return initial ? '/' : null;
}
