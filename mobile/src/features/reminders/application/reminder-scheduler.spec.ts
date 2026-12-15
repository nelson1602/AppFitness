import { DEFAULT_REMINDER_SETTINGS, type ReminderSettings } from '../domain/reminder-plan';
import type { ReminderNotifier } from '../infrastructure/expo-reminder-notifier';
import {
  createReminderScheduler,
  type HealthSnapshot,
  type ReminderAccess,
  type ReminderPlanSnapshot,
  type ReminderSchedulerDeps,
} from './reminder-scheduler';

jest.mock('expo-notifications', () => ({}));

const at = (date: string, time: string) => new Date(`${date}T${time}:00`);
/** Every switch off; the meal and training cases turn theirs on. */
const ALL_OFF: ReminderSettings = {
  ...DEFAULT_REMINDER_SETTINGS,
  checkInsEnabled: false,
  waterEnabled: false,
};
const ON: ReminderSettings = { ...ALL_OFF, mealsEnabled: true };
const SNAPSHOT: ReminderPlanSnapshot = {
  days: [{ date: '2026-12-07', training: true, mealSlots: ['BREAKFAST', 'LUNCH'] }],
  closedSlots: new Set(),
  trainedDates: new Set(),
};

function harness(overrides: Partial<ReminderSchedulerDeps> = {}) {
  const notifier: jest.Mocked<ReminderNotifier> = {
    supported: true,
    permission: jest.fn(async () => 'granted' as const),
    requestPermission: jest.fn(async () => 'granted' as const),
    replaceAll: jest.fn<Promise<void>, Parameters<ReminderNotifier['replaceAll']>>(
      async () => undefined,
    ),
    cancelAll: jest.fn(async () => undefined),
    onOpen: jest.fn<() => void, Parameters<ReminderNotifier['onOpen']>>(() => () => undefined),
  };
  let userId: string | null | undefined = 'u1';
  let access: ReminderAccess = { state: 'allowed', endsAt: null };
  let settings = ON;
  let snapshot: ReminderPlanSnapshot | null = SNAPSHOT;
  const report = jest.fn();
  const scheduler = createReminderScheduler({
    notifier,
    currentUserId: () => userId,
    access: () => access,
    readSettings: async () => settings,
    planSnapshot: () => snapshot,
    healthSnapshot: async () => ({ lastWeightDate: null, evaluationDate: null, water: null }),
    labels: () => ({ channelName: 'Recordatorios', ateAction: 'Ya comí' }),
    copy: (r) => ({ title: `title:${r.id}`, body: 'body' }),
    now: () => at('2026-12-07', '06:00'),
    report,
    ...overrides,
  });
  return {
    scheduler,
    notifier,
    report,
    set: {
      user: (id: string | null | undefined) => (userId = id),
      access: (next: ReminderAccess) => (access = next),
      settings: (next: ReminderSettings) => (settings = next),
      snapshot: (next: ReminderPlanSnapshot | null) => (snapshot = next),
    },
  };
}

describe('reminder scheduler (ADR-P050 item 3)', () => {
  it('schedules exactly the planned reminders, with the copy and labels', async () => {
    const { scheduler, notifier } = harness();
    await scheduler.rebuild();
    expect(notifier.replaceAll).toHaveBeenCalledTimes(1);
    const [scheduled, labels] = notifier.replaceAll.mock.calls[0];
    expect(scheduled.map((r) => [r.id, r.at, r.title, r.kind, r.slot])).toEqual([
      [
        'meal:2026-12-07:BREAKFAST',
        at('2026-12-07', '07:30'),
        'title:meal:2026-12-07:BREAKFAST',
        'meal',
        'BREAKFAST',
      ],
      [
        'meal:2026-12-07:LUNCH',
        at('2026-12-07', '12:30'),
        'title:meal:2026-12-07:LUNCH',
        'meal',
        'LUNCH',
      ],
    ]);
    expect(labels).toEqual({ channelName: 'Recordatorios', ateAction: 'Ya comí' });
  });

  it('makes no native call when nothing changed', async () => {
    const { scheduler, notifier } = harness();
    await scheduler.rebuild();
    await scheduler.rebuild();
    expect(notifier.replaceAll).toHaveBeenCalledTimes(1);
  });

  it('rebuilds when a meal is logged (the slot closes)', async () => {
    const { scheduler, notifier, set } = harness();
    await scheduler.rebuild();
    set.snapshot({ ...SNAPSHOT, closedSlots: new Set(['2026-12-07|BREAKFAST']) });
    await scheduler.rebuild();
    expect(notifier.replaceAll).toHaveBeenCalledTimes(2);
    expect(notifier.replaceAll.mock.calls[1][0].map((r) => r.id)).toEqual([
      'meal:2026-12-07:LUNCH',
    ]);
  });

  it('read-only cancels everything (ADR-P034 Amendment A)', async () => {
    const { scheduler, notifier, set } = harness();
    await scheduler.rebuild();
    set.access({ state: 'denied' });
    await scheduler.rebuild();
    expect(notifier.cancelAll).toHaveBeenCalledTimes(1);
    // Already empty: no second native call.
    await scheduler.rebuild();
    expect(notifier.cancelAll).toHaveBeenCalledTimes(1);
  });

  it('stops at the instant access ends', async () => {
    const { scheduler, notifier } = harness({
      access: () => ({ state: 'allowed', endsAt: at('2026-12-07', '10:00') }),
    });
    await scheduler.rebuild();
    expect(notifier.replaceAll.mock.calls[0][0].map((r) => r.id)).toEqual([
      'meal:2026-12-07:BREAKFAST',
    ]);
  });

  it.each([
    ['access is still being checked', { state: 'unknown' } as ReminderAccess, SNAPSHOT],
    ['the plan is not loaded yet', { state: 'allowed', endsAt: null } as ReminderAccess, null],
  ])('leaves the schedule alone while %s', async (_label, access, snapshot) => {
    const { scheduler, notifier, set } = harness();
    set.access(access);
    set.snapshot(snapshot);
    await scheduler.rebuild();
    expect(notifier.replaceAll).not.toHaveBeenCalled();
    expect(notifier.cancelAll).not.toHaveBeenCalled();
  });

  // Emulator, 2026-11-30: a cold start from a tapped reminder wiped them all.
  it('leaves the schedule alone while the session is being restored or locked', async () => {
    const { scheduler, notifier, set } = harness();
    await scheduler.rebuild();
    set.user(undefined);
    await scheduler.rebuild();
    expect(notifier.cancelAll).not.toHaveBeenCalled();
    expect(notifier.replaceAll).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['signed out', (h: ReturnType<typeof harness>) => h.set.user(null)],
    ['every switch off', (h: ReturnType<typeof harness>) => h.set.settings(ALL_OFF)],
    [
      'no permission',
      (h: ReturnType<typeof harness>) => h.notifier.permission.mockResolvedValue('denied'),
    ],
  ])('cancels everything when %s', async (_label, change) => {
    const h = harness();
    await h.scheduler.rebuild();
    change(h);
    await h.scheduler.rebuild();
    expect(h.notifier.cancelAll).toHaveBeenCalledTimes(1);
  });

  it('nothing left to remind: cancels instead of scheduling an empty list', async () => {
    const { scheduler, notifier, set } = harness();
    await scheduler.rebuild();
    set.snapshot({
      ...SNAPSHOT,
      closedSlots: new Set(['2026-12-07|BREAKFAST', '2026-12-07|LUNCH']),
    });
    await scheduler.rebuild();
    expect(notifier.cancelAll).toHaveBeenCalledTimes(1);
    expect(notifier.replaceAll).toHaveBeenCalledTimes(1);
  });

  it('never applies one account’s reminders after a switch mid-rebuild', async () => {
    let userId = 'u1';
    const { scheduler, notifier } = harness({
      currentUserId: () => userId,
      readSettings: async () => {
        userId = 'u2';
        return ON;
      },
    });
    await scheduler.rebuild();
    expect(notifier.replaceAll).not.toHaveBeenCalled();
  });

  it('a failed native call is reported and retried on the next rebuild', async () => {
    const { scheduler, notifier, report } = harness();
    notifier.replaceAll.mockRejectedValueOnce(new Error('native'));
    await scheduler.rebuild();
    expect(report).toHaveBeenCalledWith('reminders.rebuild', expect.any(Error));
    await scheduler.rebuild();
    expect(notifier.replaceAll).toHaveBeenCalledTimes(2);
  });

  it('does nothing where notifications are not supported (Web)', async () => {
    const { scheduler, notifier } = harness();
    (notifier as { supported: boolean }).supported = false;
    await scheduler.rebuild();
    expect(notifier.permission).not.toHaveBeenCalled();
    expect(notifier.cancelAll).not.toHaveBeenCalled();
  });
});

// ADR-P050 Amendment 1: check-ins and water ride the same schedule.
describe('reminder scheduler with health-reminders@1.0.0', () => {
  const HEALTH: HealthSnapshot = {
    lastWeightDate: '2026-11-25',
    evaluationDate: '2026-10-10',
    water: { goalMl: 2000, unit: 'GLASS', todayMl: 0, lastLoggedAt: null },
  };
  const ONLY_HEALTH: ReminderSettings = {
    ...DEFAULT_REMINDER_SETTINGS,
    checkInsEnabled: true,
    waterEnabled: true,
  };

  it('schedules them without a loaded plan when only they are on', async () => {
    const healthSnapshot = jest.fn(async () => HEALTH);
    const { scheduler, notifier, set } = harness({ healthSnapshot });
    set.settings(ONLY_HEALTH);
    set.snapshot(null);
    await scheduler.rebuild();
    const ids = notifier.replaceAll.mock.calls[0][0].map((r) => [r.id, r.kind]);
    // Weigh-in on 12-10 (15 d), evaluation on 12-09 (60 d), water every day from today.
    expect(ids).toContainEqual(['weigh-in:2026-12-10', 'weigh-in']);
    expect(ids).toContainEqual(['evaluation:2026-12-09', 'evaluation']);
    expect(ids).toContainEqual(['water:2026-12-07', 'water']);
    expect(healthSnapshot).toHaveBeenCalledWith('u1');
  });

  it('merges them with meals in one schedule, in time order', async () => {
    const { scheduler, notifier, set } = harness({ healthSnapshot: async () => HEALTH });
    set.settings({ ...ON, waterEnabled: true });
    await scheduler.rebuild();
    const firstDay = notifier.replaceAll.mock.calls[0][0]
      .filter((r) => r.date === '2026-12-07')
      .map((r) => r.id);
    expect(firstDay).toEqual([
      'meal:2026-12-07:BREAKFAST',
      'meal:2026-12-07:LUNCH',
      'water:2026-12-07',
    ]);
  });

  it('does not read them while both switches are off', async () => {
    const healthSnapshot = jest.fn(async () => HEALTH);
    const { scheduler } = harness({ healthSnapshot });
    await scheduler.rebuild();
    expect(healthSnapshot).not.toHaveBeenCalled();
  });
});
