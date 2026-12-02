import { DEFAULT_REMINDER_SETTINGS } from '../domain/reminder-plan';
import type { ReminderNotifier } from '../infrastructure/expo-reminder-notifier';
import {
  readReminderSettings,
  writeReminderSettings,
} from '../infrastructure/reminder-settings.repository';
import { createReminderSettingsStore } from './reminder-settings.store';

jest.mock('expo-notifications', () => ({}));
jest.mock('@/features/authentication', () => ({
  requireSessionSnapshot: () => ({ userId: 'u1', generation: 1 }),
  isSessionCurrent: () => true,
  bindStoreToSession: jest.fn(),
}));
jest.mock('@/shared/infrastructure/logging', () => ({ logError: jest.fn() }));
jest.mock('../infrastructure/reminder-settings.repository', () => ({
  readReminderSettings: jest.fn(),
  writeReminderSettings: jest.fn(async () => undefined),
}));

function setup(permission: 'granted' | 'denied' | 'undetermined', afterRequest = permission) {
  const notifier: jest.Mocked<ReminderNotifier> = {
    supported: true,
    permission: jest.fn(async () => permission),
    requestPermission: jest.fn(async () => afterRequest),
    replaceAll: jest.fn(),
    cancelAll: jest.fn(),
    onOpen: jest.fn(),
  };
  const rebuild = jest.fn();
  const store = createReminderSettingsStore({ notifier, rebuild });
  return { store, notifier, rebuild };
}

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(readReminderSettings).mockResolvedValue(DEFAULT_REMINDER_SETTINGS);
});

// ADR-P050 items 4 and 6.
describe('reminder settings store', () => {
  it('loads the account’s settings and the current permission', async () => {
    const { store } = setup('undetermined');
    await store.getState().load();
    expect(store.getState()).toMatchObject({
      status: 'ready',
      settings: DEFAULT_REMINDER_SETTINGS,
      permission: 'undetermined',
    });
    expect(readReminderSettings).toHaveBeenCalledWith('u1');
  });

  it('turning a switch on asks for permission first, then saves and rebuilds', async () => {
    const { store, notifier, rebuild } = setup('undetermined', 'granted');
    await store.getState().setEnabled('meals', true);
    expect(notifier.requestPermission).toHaveBeenCalledTimes(1);
    expect(writeReminderSettings).toHaveBeenCalledWith('u1', {
      ...DEFAULT_REMINDER_SETTINGS,
      mealsEnabled: true,
    });
    expect(rebuild).toHaveBeenCalledTimes(1);
    expect(store.getState().permission).toBe('granted');
  });

  it('denied: the switch stays off, nothing is saved, and the denial is kept for the screen', async () => {
    const { store, rebuild } = setup('undetermined', 'denied');
    await store.getState().setEnabled('training', true);
    expect(writeReminderSettings).not.toHaveBeenCalled();
    expect(rebuild).not.toHaveBeenCalled();
    expect(store.getState().settings.trainingEnabled).toBe(false);
    expect(store.getState().permission).toBe('denied');
  });

  it('already granted: no second prompt', async () => {
    const { store, notifier } = setup('granted');
    await store.getState().setEnabled('training', true);
    expect(notifier.requestPermission).not.toHaveBeenCalled();
    expect(store.getState().settings.trainingEnabled).toBe(true);
  });

  it('turning a switch off never asks for anything', async () => {
    const { store, notifier, rebuild } = setup('denied');
    await store.getState().setEnabled('meals', false);
    expect(notifier.permission).not.toHaveBeenCalled();
    expect(writeReminderSettings).toHaveBeenCalledTimes(1);
    expect(rebuild).toHaveBeenCalledTimes(1);
  });

  it('saves times and quiet hours, and rebuilds', async () => {
    const { store, rebuild } = setup('granted');
    await store
      .getState()
      .update({ trainingTime: '06:15', quietHours: { start: '22:00', end: '07:00' } });
    expect(writeReminderSettings).toHaveBeenCalledWith('u1', {
      ...DEFAULT_REMINDER_SETTINGS,
      trainingTime: '06:15',
      quietHours: { start: '22:00', end: '07:00' },
    });
    expect(rebuild).toHaveBeenCalledTimes(1);
  });
});
