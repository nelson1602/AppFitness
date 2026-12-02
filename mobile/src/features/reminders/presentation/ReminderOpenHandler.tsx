import { useReminderOpen } from '../reminders-runtime';

/**
 * Renders nothing. Mounted by the root layout beside the navigator, so a
 * tapped reminder (or its "Ya comí"), including the one that launched the
 * app, navigates only once Expo Router can (ADR-P050 item 5).
 */
export function ReminderOpenHandler(): null {
  useReminderOpen();
  return null;
}
