import { DEFAULT_REMINDER_SETTINGS, type ReminderSettings } from '../domain/reminder-plan';
import type {
  ReminderNotifier,
  ReminderPermission,
} from '../infrastructure/expo-reminder-notifier';
import { createPermissionPrompt, type PermissionPromptDeps } from './permission-prompt';
import type { ReminderAccess } from './reminder-scheduler';

jest.mock('expo-notifications', () => ({}));

// ADR-P050 Amendment 1: the default-on check-ins and water ask once.
function harness(
  options: {
    userId?: string | null | undefined;
    access?: ReminderAccess;
    settings?: ReminderSettings;
    permission?: ReminderPermission;
    asked?: boolean;
    supported?: boolean;
  } = {},
) {
  const notifier = {
    supported: options.supported ?? true,
    permission: jest.fn(async () => options.permission ?? 'undetermined'),
    requestPermission: jest.fn(async () => 'granted' as const),
    replaceAll: jest.fn(),
    cancelAll: jest.fn(),
    onOpen: jest.fn(),
  } as unknown as jest.Mocked<ReminderNotifier>;
  const deps: PermissionPromptDeps = {
    notifier,
    currentUserId: () => ('userId' in options ? options.userId : 'u1'),
    access: () => options.access ?? { state: 'allowed', endsAt: null },
    readSettings: async () => options.settings ?? DEFAULT_REMINDER_SETTINGS,
    wasAsked: jest.fn(async () => options.asked ?? false),
    markAsked: jest.fn(async () => undefined),
    rebuild: jest.fn(),
    report: jest.fn(),
  };
  return { ask: createPermissionPrompt(deps), notifier, deps };
}

describe('askReminderPermissionOnce (ADR-P050 Amendment 1)', () => {
  it('asks once for the default-on reminders, remembers it and rebuilds', async () => {
    const { ask, notifier, deps } = harness();
    await ask();
    expect(deps.markAsked).toHaveBeenCalledWith('u1');
    expect(notifier.requestPermission).toHaveBeenCalledTimes(1);
    expect(deps.rebuild).toHaveBeenCalled();
  });

  it('joins a second call made while the dialog is open', async () => {
    const { ask, notifier } = harness();
    await Promise.all([ask(), ask()]);
    expect(notifier.requestPermission).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['already asked', { asked: true }],
    ['already granted', { permission: 'granted' as const }],
    ['denied for good', { permission: 'denied' as const }],
    [
      'both reminders turned off',
      {
        settings: { ...DEFAULT_REMINDER_SETTINGS, checkInsEnabled: false, waterEnabled: false },
      },
    ],
    ['read-only access', { access: { state: 'denied' as const } }],
    ['access still checking', { access: { state: 'unknown' as const } }],
    ['signed out', { userId: null }],
    ['the session still restoring', { userId: undefined }],
    ['Web', { supported: false }],
  ])('does not ask when %s', async (_case, options) => {
    const { ask, notifier } = harness(options);
    await ask();
    expect(notifier.requestPermission).not.toHaveBeenCalled();
  });

  it('asks with only one of the two reminders on', async () => {
    const { ask, notifier } = harness({
      settings: { ...DEFAULT_REMINDER_SETTINGS, checkInsEnabled: false },
    });
    await ask();
    expect(notifier.requestPermission).toHaveBeenCalledTimes(1);
  });
});
