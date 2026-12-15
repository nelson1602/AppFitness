import {
  DEFAULT_REMINDER_SETTINGS,
  inQuietHours,
  isClockTime,
  planReminders,
  REMINDER_RULE_VERSION,
  type ReminderInputs,
  type ReminderPlanDay,
  type ReminderSettings,
} from './reminder-plan';

/** Local instants: the tests run in the machine's own time zone, like the app. */
const at = (date: string, time: string) => new Date(`${date}T${time}:00`);

const ALL_MEALS = ['BREAKFAST', 'LUNCH', 'SNACK', 'DINNER'] as const;
const week: ReminderPlanDay[] = [
  { date: '2026-12-07', training: true, mealSlots: ALL_MEALS },
  { date: '2026-12-08', training: false, mealSlots: ALL_MEALS },
  { date: '2026-12-09', training: true, mealSlots: ['BREAKFAST', 'LUNCH', 'DINNER'] },
  { date: '2026-12-10', training: false, mealSlots: ALL_MEALS },
  { date: '2026-12-11', training: true, mealSlots: ALL_MEALS },
  { date: '2026-12-12', training: false, mealSlots: ALL_MEALS },
  { date: '2026-12-13', training: false, mealSlots: ALL_MEALS },
];
const ON: ReminderSettings = {
  ...DEFAULT_REMINDER_SETTINGS,
  mealsEnabled: true,
  trainingEnabled: true,
};

function inputs(partial: Partial<ReminderInputs> = {}): ReminderInputs {
  return {
    settings: ON,
    days: week,
    closedSlots: new Set(),
    trainedDates: new Set(),
    now: at('2026-12-07', '06:00'),
    accessEndsAt: null,
    ...partial,
  };
}

describe('reminders@1.0.0 (ADR-P050)', () => {
  it('is versioned', () => {
    expect(REMINDER_RULE_VERSION).toBe('reminders@1.0.0');
  });

  it('defaults: meals and training off, check-ins and water on (Amendment 1), no quiet hours', () => {
    expect(DEFAULT_REMINDER_SETTINGS).toEqual({
      mealsEnabled: false,
      trainingEnabled: false,
      checkInsEnabled: true,
      waterEnabled: true,
      mealTimes: { BREAKFAST: '07:30', LUNCH: '12:30', SNACK: '16:00', DINNER: '19:30' },
      trainingTime: '17:30',
      quietHours: null,
    });
    expect(planReminders(inputs({ settings: DEFAULT_REMINDER_SETTINGS }))).toEqual([]);
  });

  it("plans each of the plan's meals and the training day, in time order", () => {
    const today = planReminders(inputs()).filter((r) => r.date === '2026-12-07');
    expect(today.map((r) => [r.id, r.at])).toEqual([
      ['meal:2026-12-07:BREAKFAST', at('2026-12-07', '07:30')],
      ['meal:2026-12-07:LUNCH', at('2026-12-07', '12:30')],
      ['meal:2026-12-07:SNACK', at('2026-12-07', '16:00')],
      ['training:2026-12-07', at('2026-12-07', '17:30')],
      ['meal:2026-12-07:DINNER', at('2026-12-07', '19:30')],
    ]);
  });

  it('covers 7 days at most, today included, and only dates the plan has', () => {
    const all = planReminders(inputs());
    expect(new Set(all.map((r) => r.date))).toEqual(new Set(week.map((d) => d.date)));
    // 6 days × 4 meals + 3 meals on Wednesday + 3 training days.
    expect(all).toHaveLength(6 * 4 + 3 + 3);
    expect(all.length).toBeLessThanOrEqual(35);

    const later = planReminders(inputs({ now: at('2026-12-10', '06:00') }));
    expect(later.every((r) => r.date >= '2026-12-10')).toBe(true);
  });

  it('a meal the plan does not have that day gets no reminder', () => {
    const wednesday = planReminders(inputs()).filter((r) => r.date === '2026-12-09');
    expect(wednesday.some((r) => r.id === 'meal:2026-12-09:SNACK')).toBe(false);
  });

  it('skips a meal already eaten, logged or skipped, on that date only', () => {
    const all = planReminders(inputs({ closedSlots: new Set(['2026-12-07|LUNCH']) }));
    expect(all.some((r) => r.id === 'meal:2026-12-07:LUNCH')).toBe(false);
    expect(all.some((r) => r.id === 'meal:2026-12-08:LUNCH')).toBe(true);
  });

  it('skips training once a workout is logged that day', () => {
    const all = planReminders(inputs({ trainedDates: new Set(['2026-12-07']) }));
    expect(all.some((r) => r.id === 'training:2026-12-07')).toBe(false);
    expect(all.some((r) => r.id === 'training:2026-12-09')).toBe(true);
  });

  it('never plans a reminder already past', () => {
    const today = planReminders(inputs({ now: at('2026-12-07', '12:30') })).filter(
      (r) => r.date === '2026-12-07',
    );
    expect(today.map((r) => r.id)).toEqual([
      'meal:2026-12-07:SNACK',
      'training:2026-12-07',
      'meal:2026-12-07:DINNER',
    ]);
  });

  it('each switch works alone', () => {
    const meals = planReminders(inputs({ settings: { ...ON, trainingEnabled: false } }));
    expect(meals.every((r) => r.kind === 'meal')).toBe(true);
    const training = planReminders(inputs({ settings: { ...ON, mealsEnabled: false } }));
    expect(training.map((r) => r.id)).toEqual([
      'training:2026-12-07',
      'training:2026-12-09',
      'training:2026-12-11',
    ]);
  });

  it('uses the person’s own times', () => {
    const settings = {
      ...ON,
      mealTimes: { ...ON.mealTimes, LUNCH: '13:15' },
      trainingTime: '06:45',
    };
    const all = planReminders(inputs({ settings, now: at('2026-12-07', '05:00') }));
    expect(all.find((r) => r.id === 'meal:2026-12-07:LUNCH')?.at).toEqual(
      at('2026-12-07', '13:15'),
    );
    expect(all.find((r) => r.id === 'training:2026-12-07')?.at).toEqual(at('2026-12-07', '06:45'));
  });

  it('leaves out (never moves) reminders in quiet hours, including across midnight', () => {
    const settings = { ...ON, quietHours: { start: '19:00', end: '08:00' } };
    const today = planReminders(inputs({ settings })).filter((r) => r.date === '2026-12-07');
    expect(today.map((r) => r.id)).toEqual([
      'meal:2026-12-07:LUNCH',
      'meal:2026-12-07:SNACK',
      'training:2026-12-07',
    ]);
  });

  it('stops at the instant access ends (ADR-P034 Amendment A)', () => {
    const all = planReminders(inputs({ accessEndsAt: at('2026-12-08', '12:30') }));
    expect(all[all.length - 1].id).toBe('meal:2026-12-08:BREAKFAST');
    expect(all.every((r) => r.at < at('2026-12-08', '12:30'))).toBe(true);
    expect(planReminders(inputs({ accessEndsAt: at('2026-12-07', '05:00') }))).toEqual([]);
  });

  it('is deterministic: same inputs, same reminders', () => {
    expect(planReminders(inputs())).toEqual(planReminders(inputs()));
  });
});

describe('clock helpers', () => {
  it.each(['00:00', '07:30', '23:59'])('accepts %s', (time) => {
    expect(isClockTime(time)).toBe(true);
  });
  it.each(['7:30', '24:00', '12:60', 'noon', ''])('rejects %s', (time) => {
    expect(isClockTime(time)).toBe(false);
  });

  it('quiet hours: start included, end excluded, equal bounds mean none', () => {
    const night = { start: '22:00', end: '07:00' };
    expect(inQuietHours('22:00', night)).toBe(true);
    expect(inQuietHours('06:59', night)).toBe(true);
    expect(inQuietHours('07:00', night)).toBe(false);
    expect(inQuietHours('12:00', { start: '12:00', end: '14:00' })).toBe(true);
    expect(inQuietHours('14:00', { start: '12:00', end: '14:00' })).toBe(false);
    expect(inQuietHours('12:00', { start: '12:00', end: '12:00' })).toBe(false);
    expect(inQuietHours('12:00', null)).toBe(false);
  });
});
