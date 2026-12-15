import {
  HEALTH_REMINDER_RULE_VERSION,
  hoursWithoutWater,
  planHealthReminders,
  type HealthReminderInputs,
} from './health-reminders';
import { DEFAULT_REMINDER_SETTINGS, REMINDER_WINDOW_DAYS } from './reminder-plan';

/** Local instants: the tests run in the machine's own time zone, like the app. */
const at = (date: string, time: string) => new Date(`${date}T${time}:00`);

function inputs(partial: Partial<HealthReminderInputs> = {}): HealthReminderInputs {
  return {
    settings: { ...DEFAULT_REMINDER_SETTINGS, checkInsEnabled: true, waterEnabled: true },
    lastWeightDate: '2026-12-01',
    evaluationDate: '2026-11-01',
    water: { goalMl: 2000, unit: 'GLASS', todayMl: 0, lastLoggedAt: at('2026-12-07', '10:00') },
    now: at('2026-12-07', '08:00'),
    accessEndsAt: null,
    ...partial,
  };
}

const ofKind = (kind: string, list = planHealthReminders(inputs())) =>
  list.filter((r) => r.kind === kind);

describe('health-reminders@1.0.0 (ADR-P050 Amendment 1)', () => {
  it('is versioned', () => {
    expect(HEALTH_REMINDER_RULE_VERSION).toBe('health-reminders@1.0.0');
  });

  it('asks for a weigh-in 15 days after the latest one, at 09:00', () => {
    expect(ofKind('weigh-in')).toEqual([
      {
        id: 'weigh-in:2026-12-16',
        kind: 'weigh-in',
        date: '2026-12-16',
        at: at('2026-12-16', '09:00'),
        days: 15,
      },
    ]);
  });

  it('asks to redo the evaluation 60 days after it, at 09:00', () => {
    expect(ofKind('evaluation')).toEqual([
      {
        id: 'evaluation:2026-12-31',
        kind: 'evaluation',
        date: '2026-12-31',
        at: at('2026-12-31', '09:00'),
        days: 60,
      },
    ]);
  });

  it('overdue: the next 09:00, today when still ahead, else tomorrow', () => {
    const overdue = { lastWeightDate: '2026-11-01' };
    const morning = ofKind('weigh-in', planHealthReminders(inputs(overdue)));
    expect(morning.map((r) => [r.id, r.kind === 'weigh-in' && r.days])).toEqual([
      ['weigh-in:2026-12-07', 36],
    ]);
    const later = planHealthReminders(inputs({ ...overdue, now: at('2026-12-07', '10:00') }));
    expect(ofKind('weigh-in', later).map((r) => r.id)).toEqual(['weigh-in:2026-12-08']);
  });

  it('a new weigh-in moves the reminder (it is rebuilt from the data)', () => {
    const after = planHealthReminders(inputs({ lastWeightDate: '2026-12-07' }));
    expect(ofKind('weigh-in', after).map((r) => r.id)).toEqual(['weigh-in:2026-12-22']);
  });

  it('nothing without a weigh-in or an evaluation, or with check-ins off', () => {
    const none = planHealthReminders(inputs({ lastWeightDate: null, evaluationDate: null }));
    expect(none.filter((r) => r.kind !== 'water')).toEqual([]);
    const off = planHealthReminders(
      inputs({ settings: { ...DEFAULT_REMINDER_SETTINGS, checkInsEnabled: false } }),
    );
    expect(off.filter((r) => r.kind !== 'water')).toEqual([]);
  });

  it('water: 15:00 on every day of the window while under half the goal', () => {
    const water = ofKind('water');
    expect(water).toHaveLength(REMINDER_WINDOW_DAYS);
    expect(water[0]).toEqual({
      id: 'water:2026-12-07',
      kind: 'water',
      date: '2026-12-07',
      at: at('2026-12-07', '15:00'),
      hours: 5,
      unit: 'GLASS',
    });
  });

  it('water: half the goal or more today skips today only; a log is rechecked', () => {
    const half = planHealthReminders(
      inputs({ water: { goalMl: 2000, unit: 'ML', todayMl: 1000, lastLoggedAt: null } }),
    );
    expect(ofKind('water', half).map((r) => r.date)[0]).toBe('2026-12-08');
    const under = planHealthReminders(
      inputs({ water: { goalMl: 2000, unit: 'ML', todayMl: 999, lastLoggedAt: null } }),
    );
    expect(ofKind('water', under).map((r) => r.date)[0]).toBe('2026-12-07');
  });

  it('water: none after 15:00 today, none without an own goal, none when off', () => {
    const late = planHealthReminders(inputs({ now: at('2026-12-07', '15:00') }));
    expect(ofKind('water', late)[0]?.date).toBe('2026-12-08');
    expect(ofKind('water', planHealthReminders(inputs({ water: null })))).toEqual([]);
    const off = planHealthReminders(
      inputs({ settings: { ...DEFAULT_REMINDER_SETTINGS, waterEnabled: false } }),
    );
    expect(ofKind('water', off)).toEqual([]);
  });

  it('keeps the unit for the copy', () => {
    const oz = planHealthReminders(
      inputs({ water: { goalMl: 2000, unit: 'OZ', todayMl: 0, lastLoggedAt: null } }),
    );
    expect(ofKind('water', oz).every((r) => r.kind === 'water' && r.unit === 'OZ')).toBe(true);
  });

  it('respects quiet hours and the end of access', () => {
    const quiet = planHealthReminders(
      inputs({
        settings: {
          ...DEFAULT_REMINDER_SETTINGS,
          checkInsEnabled: true,
          waterEnabled: true,
          quietHours: { start: '08:30', end: '16:00' },
        },
      }),
    );
    expect(quiet).toEqual([]);
    const ends = planHealthReminders(inputs({ accessEndsAt: at('2026-12-08', '00:00') }));
    expect(ends.map((r) => r.id)).toEqual(['water:2026-12-07']);
  });

  it('is deterministic', () => {
    expect(planHealthReminders(inputs())).toEqual(planHealthReminders(inputs()));
  });
});

describe('hoursWithoutWater', () => {
  const fire = at('2026-12-07', '15:00');

  it('counts from the latest drink within 24 h', () => {
    expect(hoursWithoutWater(fire, at('2026-12-07', '10:00'))).toBe(5);
    expect(hoursWithoutWater(fire, at('2026-12-06', '20:00'))).toBe(19);
  });

  it('counts from 00:00 with no drink in 24 h, or none at all', () => {
    expect(hoursWithoutWater(fire, at('2026-12-05', '20:00'))).toBe(15);
    expect(hoursWithoutWater(fire, null)).toBe(15);
  });

  it('never says 0 h', () => {
    expect(hoursWithoutWater(fire, at('2026-12-07', '14:50'))).toBe(1);
  });
});
