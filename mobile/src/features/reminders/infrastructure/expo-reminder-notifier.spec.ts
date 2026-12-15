import * as Notifications from 'expo-notifications';

import {
  ATE_ACTION_ID,
  expoReminderNotifier,
  MEAL_CATEGORY_ID,
  openTargetOf,
  REMINDER_CHANNEL_ID,
} from './expo-reminder-notifier';

jest.mock('react-native', () => ({ Platform: { OS: 'android' } }));
jest.mock('expo-notifications', () => ({
  AndroidImportance: { DEFAULT: 5 },
  AndroidNotificationVisibility: { PRIVATE: 2 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(async () => null),
  setNotificationCategoryAsync: jest.fn(async () => null),
  cancelAllScheduledNotificationsAsync: jest.fn(async () => undefined),
  scheduleNotificationAsync: jest.fn(async () => 'id'),
  getPermissionsAsync: jest.fn(),
  requestPermissionsAsync: jest.fn(),
  getLastNotificationResponse: jest.fn(() => null),
  addNotificationResponseReceivedListener: jest.fn(() => ({ remove: jest.fn() })),
}));

const mocked = jest.mocked(Notifications);
const LABELS = { channelName: 'Recordatorios', ateAction: 'Ya comí' };
const AT = new Date('2026-12-07T12:30:00');

beforeEach(() => jest.clearAllMocks());

// ADR-P050 items 1, 5, 6 and 8.
describe('expo reminder notifier', () => {
  it('replaces the whole schedule: one channel, the "Ya comí" category, one-off date triggers', async () => {
    await expoReminderNotifier.replaceAll(
      [
        {
          id: 'meal:2026-12-07:LUNCH',
          at: AT,
          title: 'Hora del almuerzo',
          body: 'Toca para registrar lo que comiste.',
          kind: 'meal',
          slot: 'LUNCH',
          date: '2026-12-07',
        },
        {
          id: 'training:2026-12-07',
          at: AT,
          title: 'Hoy toca entrenar',
          body: 'Tu entrenamiento de hoy te espera.',
          kind: 'training',
          date: '2026-12-07',
        },
      ],
      LABELS,
    );

    expect(mocked.setNotificationChannelAsync).toHaveBeenCalledWith(REMINDER_CHANNEL_ID, {
      name: 'Recordatorios',
      importance: 5,
      lockscreenVisibility: 2,
    });
    expect(mocked.setNotificationCategoryAsync).toHaveBeenCalledWith(MEAL_CATEGORY_ID, [
      {
        identifier: ATE_ACTION_ID,
        buttonTitle: 'Ya comí',
        options: { opensAppToForeground: true },
      },
    ]);
    expect(mocked.cancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(1);
    expect(mocked.scheduleNotificationAsync).toHaveBeenNthCalledWith(1, {
      identifier: 'meal:2026-12-07:LUNCH',
      content: {
        title: 'Hora del almuerzo',
        body: 'Toca para registrar lo que comiste.',
        data: { reminder: 'meal', slot: 'LUNCH', date: '2026-12-07' },
        categoryIdentifier: MEAL_CATEGORY_ID,
      },
      trigger: { type: 'date', date: AT, channelId: REMINDER_CHANNEL_ID },
    });
    // Training has no "Ya comí".
    const training = mocked.scheduleNotificationAsync.mock.calls[1][0];
    expect(training.content).not.toHaveProperty('categoryIdentifier');
  });

  it('never asks for a push token', () => {
    expect(Notifications).not.toHaveProperty('getExpoPushTokenAsync');
    expect(Notifications).not.toHaveProperty('getDevicePushTokenAsync');
  });

  it.each([
    [{ granted: true, status: 'granted', canAskAgain: true }, 'granted'],
    [{ granted: false, status: 'denied', canAskAgain: false }, 'denied'],
    [{ granted: false, status: 'undetermined', canAskAgain: true }, 'undetermined'],
    // Android 13+, never asked: "denied" but askable — not a refusal.
    [{ granted: false, status: 'denied', canAskAgain: true }, 'undetermined'],
  ])('maps the permission %o to %s', async (status, expected) => {
    mocked.getPermissionsAsync.mockResolvedValueOnce(status as never);
    await expect(expoReminderNotifier.permission()).resolves.toBe(expected);
  });

  it('asks without a badge', async () => {
    mocked.requestPermissionsAsync.mockResolvedValueOnce({ granted: true } as never);
    await expoReminderNotifier.requestPermission();
    expect(mocked.requestPermissionsAsync).toHaveBeenCalledWith({
      ios: { allowAlert: true, allowSound: true, allowBadge: false },
    });
  });

  it('opens the launching reminder and later taps; anything else opens nothing', () => {
    const open = jest.fn();
    const response = (data: unknown) =>
      ({ notification: { request: { content: { data } } } }) as never;
    mocked.getLastNotificationResponse.mockReturnValueOnce(
      response({ reminder: 'meal', slot: 'DINNER' }),
    );
    expoReminderNotifier.onOpen(open);
    expect(open).toHaveBeenCalledWith({ kind: 'meal', slot: 'DINNER' });

    const listener = mocked.addNotificationResponseReceivedListener.mock.calls[0][0];
    listener(response({ reminder: 'training' }));
    listener(response({ other: 'app' }));
    expect(open).toHaveBeenLastCalledWith({ kind: 'training', slot: null });
    expect(open).toHaveBeenCalledTimes(2);
  });

  it.each([
    [
      { reminder: 'meal', slot: 'LUNCH' },
      { kind: 'meal', slot: 'LUNCH' },
    ],
    [{ reminder: 'training' }, { kind: 'training', slot: null }],
    [{ reminder: 'weigh-in' }, { kind: 'weigh-in', slot: null }],
    [{ reminder: 'evaluation' }, { kind: 'evaluation', slot: null }],
    [{ reminder: 'water' }, { kind: 'water', slot: null }],
    [{ reminder: 'coffee' }, null],
    [{ reminder: 'meal', slot: 'BRUNCH' }, null],
    [{ reminder: 'meal' }, null],
    [null, null],
    ['text', null],
  ])('reads %o as %o', (data, expected) => {
    expect(openTargetOf(data)).toEqual(expected);
  });
});
