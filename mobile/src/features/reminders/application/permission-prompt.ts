import type { ReminderSettings } from '../domain/reminder-plan';
import type { ReminderNotifier } from '../infrastructure/expo-reminder-notifier';
import type { ReminderAccess } from './reminder-scheduler';

/**
 * ADR-P050 Amendment 1 (owner, 2026-12-15): the check-ins and water are on by
 * default, so the notification permission is asked for without a switch being
 * turned on: once per account, from Inicio, and only when it would be used.
 *
 * Nothing is asked while signed out, without access (read-only), with both
 * reminders off, when already granted, or when the system will no longer
 * show the dialog (`denied`). Asked once, never again: a "no" is respected,
 * and the switches in Recordatorios can ask again.
 */
export interface PermissionPromptDeps {
  readonly notifier: ReminderNotifier;
  currentUserId(): string | null | undefined;
  access(userId: string): ReminderAccess;
  readSettings(userId: string): Promise<ReminderSettings>;
  wasAsked(userId: string): Promise<boolean>;
  markAsked(userId: string): Promise<void>;
  /** Called after an answer, so a "yes" schedules at once. */
  rebuild(): void;
  report(scope: string, error: unknown): void;
}

export function createPermissionPrompt(deps: PermissionPromptDeps): () => Promise<void> {
  let running: Promise<void> | null = null;

  const run = async () => {
    if (!deps.notifier.supported) return;
    const userId = deps.currentUserId();
    if (typeof userId !== 'string') return;
    if (deps.access(userId).state !== 'allowed') return;
    const settings = await deps.readSettings(userId);
    if (!settings.checkInsEnabled && !settings.waterEnabled) return;
    if ((await deps.notifier.permission()) !== 'undetermined') return;
    if (await deps.wasAsked(userId)) return;
    await deps.markAsked(userId);
    await deps.notifier.requestPermission();
    deps.rebuild();
  };

  return () => {
    // One dialog at a time: a second focus while asking joins the first.
    running ??= run()
      .catch((error: unknown) => deps.report('reminders.permissionPrompt', error))
      .finally(() => {
        running = null;
      });
    return running;
  };
}
