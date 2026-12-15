import {
  buildNotifications,
  NOTIFICATION_RULE_VERSION,
  unreadOf,
  type NotificationInputs,
} from './notifications';

const base: NotificationInputs = {
  today: '2026-10-21',
  weekStart: '2026-10-19',
  todayPlan: null,
  lastWeightDate: '2026-10-20',
  evaluationDate: '2026-10-01',
  readOnly: false,
};

// 1.2.0 (ADR-P034 Amendment A item 6, FEATURE-023 S-B).
describe('buildNotifications in read-only', () => {
  it('is versioned 1.3.0', () => {
    expect(NOTIFICATION_RULE_VERSION).toBe('notifications@1.3.0');
  });

  it('holds only the "Activa Pro" item, opening the subscription screen', () => {
    const due = {
      ...base,
      todayPlan: 'training' as const,
      lastWeightDate: null,
      evaluationDate: null,
    };
    expect(buildNotifications(due)).toHaveLength(3);
    expect(buildNotifications({ ...due, readOnly: true })).toEqual([
      { id: 'activate-pro', kind: 'activate-pro', target: 'subscription', ageDays: null },
    ]);
  });

  it('keeps the same id on every day, so read once stays read', () => {
    const one = buildNotifications({ ...base, readOnly: true });
    const later = buildNotifications({
      ...base,
      today: '2027-02-03',
      weekStart: '2027-02-01',
      readOnly: true,
    });
    expect(later).toEqual(one);
    expect(unreadOf(later, new Set(['activate-pro']))).toEqual([]);
  });
});

describe('buildNotifications (ADR-P039 D4)', () => {
  it('says nothing when every reminder is satisfied and there is no plan', () => {
    expect(buildNotifications(base)).toEqual([]);
  });

  it.each([
    ['training', 'today-training', 'today-training:2026-10-21'],
    ['rest', 'today-rest', 'today-rest:2026-10-21'],
  ] as const)('announces a %s day once per day, opening Entrenamientos', (plan, kind, id) => {
    expect(buildNotifications({ ...base, todayPlan: plan })).toEqual([
      { id, kind, target: 'workouts', ageDays: 0 },
    ]);
  });

  // 1.1.0: each item carries how long ago its event was, for "Hoy" / "Hace N días".
  it('dates the reminders by their own event, or not at all when there was none', () => {
    const items = buildNotifications({
      ...base,
      lastWeightDate: '2026-10-01',
      evaluationDate: null,
    });
    expect(items.map((item) => [item.kind, item.ageDays])).toEqual([
      ['weigh-in', 20],
      ['evaluation-review', null],
    ]);
  });

  it.each([
    ['nothing logged yet', null, true],
    ['the last weigh-in 15 days ago', '2026-10-06', true],
    ['a weigh-in 14 days ago', '2026-10-07', false],
  ])('asks for a weigh-in with %s', (_case, lastWeightDate, expected) => {
    const ids = buildNotifications({ ...base, lastWeightDate }).map((item) => item.id);
    expect(ids.includes('weigh-in:2026-10-19')).toBe(expected);
  });

  it.each([
    ['no evaluation', null, true],
    ['an evaluation 60 days old', '2026-08-22', true],
    ['an evaluation 59 days old', '2026-08-23', false],
  ])('suggests reviewing the evaluation with %s', (_case, evaluationDate, expected) => {
    const ids = buildNotifications({ ...base, evaluationDate }).map((item) => item.id);
    expect(ids.includes('evaluation-review:2026-10')).toBe(expected);
  });

  it('keeps ids stable within their period, so read state survives restarts', () => {
    const tuesday = buildNotifications({ ...base, today: '2026-10-20', lastWeightDate: null });
    const thursday = buildNotifications({ ...base, today: '2026-10-22', lastWeightDate: null });
    expect(tuesday.find((item) => item.kind === 'weigh-in')?.id).toBe(
      thursday.find((item) => item.kind === 'weigh-in')?.id,
    );
  });

  it('is deterministic and ordered', () => {
    const inputs = {
      ...base,
      todayPlan: 'training' as const,
      lastWeightDate: null,
      evaluationDate: null,
    };
    const items = buildNotifications(inputs);
    expect(items.map((item) => item.kind)).toEqual([
      'today-training',
      'weigh-in',
      'evaluation-review',
    ]);
    expect(buildNotifications(inputs)).toEqual(items);
  });

  it('filters read items out of the unread list', () => {
    const items = buildNotifications({ ...base, todayPlan: 'training', lastWeightDate: null });
    expect(
      unreadOf(items, new Set(['today-training:2026-10-21'])).map((item) => item.kind),
    ).toEqual(['weigh-in']);
  });
});
