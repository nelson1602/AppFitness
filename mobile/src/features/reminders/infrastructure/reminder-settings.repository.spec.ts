import { queryFirst, run } from '@/shared/infrastructure/database';

import { DEFAULT_REMINDER_SETTINGS } from '../domain/reminder-plan';
import {
  markPermissionAsked,
  readPermissionAsked,
  readReminderSettings,
  writeReminderSettings,
} from './reminder-settings.repository';

jest.mock('@/shared/infrastructure/database', () => ({
  queryFirst: jest.fn(),
  run: jest.fn(() => Promise.resolve()),
}));

beforeEach(() => jest.clearAllMocks());

const CUSTOM = {
  mealsEnabled: true,
  trainingEnabled: false,
  checkInsEnabled: true,
  waterEnabled: true,
  mealTimes: { BREAKFAST: '06:45', LUNCH: '13:00', SNACK: '16:30', DINNER: '20:00' },
  trainingTime: '18:15',
  quietHours: { start: '22:30', end: '06:30' },
};

// ADR-P050 item 4: a device preference per account, never synced.
describe('reminder settings repository', () => {
  it("stores and reads back the account's own settings", async () => {
    await writeReminderSettings('u1', CUSTOM);
    expect(run).toHaveBeenCalledWith(expect.stringContaining('INSERT OR REPLACE'), [
      'reminder-settings:u1',
      JSON.stringify(CUSTOM),
    ]);
    jest.mocked(queryFirst).mockResolvedValueOnce({ value: JSON.stringify(CUSTOM) });
    await expect(readReminderSettings('u1')).resolves.toEqual(CUSTOM);
  });

  it('nothing stored: the defaults (both switches off)', async () => {
    jest.mocked(queryFirst).mockResolvedValueOnce(null);
    await expect(readReminderSettings('u1')).resolves.toEqual(DEFAULT_REMINDER_SETTINGS);
  });

  it('a malformed value never turns a reminder on; bad fields fall back one by one', async () => {
    jest.mocked(queryFirst).mockResolvedValueOnce({ value: '{oops' });
    await expect(readReminderSettings('u1')).resolves.toEqual(DEFAULT_REMINDER_SETTINGS);

    jest.mocked(queryFirst).mockResolvedValueOnce({
      value: JSON.stringify({
        mealsEnabled: 'yes',
        trainingEnabled: true,
        mealTimes: { BREAKFAST: '7:30', LUNCH: '13:00' },
        trainingTime: '25:00',
        quietHours: { start: '22:00' },
      }),
    });
    await expect(readReminderSettings('u1')).resolves.toEqual({
      ...DEFAULT_REMINDER_SETTINGS,
      trainingEnabled: true,
      mealTimes: { ...DEFAULT_REMINDER_SETTINGS.mealTimes, LUNCH: '13:00' },
    });
  });

  // ADR-P050 Amendment 1: on by default, existing accounts included.
  it('check-ins and water: on for settings saved before they existed, off only when turned off', async () => {
    const older = { mealsEnabled: true, trainingEnabled: false };
    jest.mocked(queryFirst).mockResolvedValueOnce({ value: JSON.stringify(older) });
    await expect(readReminderSettings('u1')).resolves.toMatchObject({
      mealsEnabled: true,
      trainingEnabled: false,
      checkInsEnabled: true,
      waterEnabled: true,
    });

    jest.mocked(queryFirst).mockResolvedValueOnce({
      value: JSON.stringify({ ...older, checkInsEnabled: false, waterEnabled: false }),
    });
    await expect(readReminderSettings('u1')).resolves.toMatchObject({
      checkInsEnabled: false,
      waterEnabled: false,
    });
  });

  it('remembers that the permission was asked, per account', async () => {
    jest.mocked(queryFirst).mockResolvedValueOnce(null);
    await expect(readPermissionAsked('u1')).resolves.toBe(false);
    await markPermissionAsked('u1');
    expect(run).toHaveBeenCalledWith(expect.stringContaining('INSERT OR REPLACE'), [
      'reminder-permission-asked:u1',
      '1',
    ]);
    jest.mocked(queryFirst).mockResolvedValueOnce({ value: '1' });
    await expect(readPermissionAsked('u1')).resolves.toBe(true);
  });
});
