import {
  chooseSource,
  HONOR_HEALTH_PACKAGE,
  pickSessions,
  sourceLabel,
  sourceLabelMap,
  type HealthOrigin,
} from './data-source';

const SAMSUNG = 'com.sec.android.app.shealth';
const FIT = 'com.google.android.apps.fitness';

const honor: HealthOrigin = { packageName: HONOR_HEALTH_PACKAGE, isWatch: false, steps: 156 };
const samsung: HealthOrigin = { packageName: SAMSUNG, isWatch: true, steps: 1117 };
const fit: HealthOrigin = { packageName: FIT, isWatch: false, steps: 2400 };

describe('health-source@1.0.0 — source choice (ADR-P048 amendment)', () => {
  it('the person’s pick wins, even over a watch', () => {
    expect(chooseSource([honor, samsung], HONOR_HEALTH_PACKAGE)).toBe(HONOR_HEALTH_PACKAGE);
  });

  it('keeps a pick with no data today (its types then fall back to unfiltered)', () => {
    expect(chooseSource([honor], SAMSUNG)).toBe(SAMSUNG);
  });

  it('Honor phone + Samsung watch: the watch’s app, not the phone’s', () => {
    expect(chooseSource([honor, samsung], null)).toBe(SAMSUNG);
  });

  it('a watch origin beats one with more steps', () => {
    expect(chooseSource([fit, samsung], null)).toBe(SAMSUNG);
  });

  it('without a watch: the most steps today', () => {
    expect(chooseSource([honor, fit], null)).toBe(FIT);
  });

  it('ties break by package name, whatever the input order', () => {
    const a = { packageName: 'a.app', isWatch: false, steps: 10 };
    const b = { packageName: 'b.app', isWatch: false, steps: 10 };
    expect(chooseSource([b, a], null)).toBe('a.app');
    expect(chooseSource([a, b], null)).toBe('a.app');
  });

  it('no origin found: null, read unfiltered as before', () => {
    expect(chooseSource([], null)).toBeNull();
  });
});

describe('source labels (BUG-061: never a package name)', () => {
  const labels = {
    honor: 'Honor Salud',
    phone: 'Teléfono (Health Connect)',
    other: 'Otra app (Health Connect)',
  };

  it.each([
    [SAMSUNG, 'Samsung Health'],
    [FIT, 'Google Fit'],
    ['com.huawei.health', 'Huawei Health'],
    ['com.fitbit.FitbitMobile', 'Fitbit'],
    ['com.garmin.android.apps.connectmobile', 'Garmin Connect'],
    ['com.xiaomi.wearable', 'Mi Fitness'],
    ['com.huami.watch.hmwatchmanager', 'Zepp'],
    ['com.xiaomi.hm.health', 'Zepp Life'],
    ['com.whoop.android', 'WHOOP'],
    [HONOR_HEALTH_PACKAGE, 'Honor Salud'],
    ['com.android.healthconnect.phone.jf82649a1', 'Teléfono (Health Connect)'],
    ['com.android.healthconnect.phone', 'Teléfono (Health Connect)'],
    ['com.android.healthconnect.phonebook', 'Otra app (Health Connect)'],
    ['com.example.tracker', 'Otra app (Health Connect)'],
  ])('%s → %s', (packageName, label) => {
    expect(sourceLabel(packageName, labels)).toBe(label);
  });

  it('numbers names that would repeat, in package order, whatever the input order', () => {
    const forward = sourceLabelMap(['com.zeta.app', SAMSUNG, 'com.alpha.app'], labels);
    const reverse = sourceLabelMap(['com.alpha.app', 'com.zeta.app', SAMSUNG], labels);
    expect(forward.get('com.alpha.app')).toBe('Otra app (Health Connect) 1');
    expect(forward.get('com.zeta.app')).toBe('Otra app (Health Connect) 2');
    expect(forward.get(SAMSUNG)).toBe('Samsung Health');
    expect([...reverse.entries()].sort()).toEqual([...forward.entries()].sort());
  });

  it('a single unknown app and duplicates of one package are not numbered', () => {
    const names = sourceLabelMap(['com.example.tracker', 'com.example.tracker'], labels);
    expect(names.get('com.example.tracker')).toBe('Otra app (Health Connect)');
    expect(names.size).toBe(1);
  });
});

describe('sessions written by two apps', () => {
  const session = (origin: string, start: string, end: string) => ({
    origin,
    startTime: `2026-11-20T${start}:00.000Z`,
    endTime: `2026-11-20T${end}:00.000Z`,
  });

  it('keeps the chosen source’s copy of an overlapping workout', () => {
    const phone = session(HONOR_HEALTH_PACKAGE, '08:00', '08:40');
    const watch = session(SAMSUNG, '08:02', '08:41');
    expect(pickSessions([phone, watch], SAMSUNG)).toEqual([watch]);
    expect(pickSessions([phone, watch], HONOR_HEALTH_PACKAGE)).toEqual([phone]);
  });

  it('without the source in the overlap: the earliest session’s app', () => {
    const phone = session(HONOR_HEALTH_PACKAGE, '08:00', '08:40');
    const fitCopy = session(FIT, '08:05', '08:30');
    expect(pickSessions([fitCopy, phone], SAMSUNG)).toEqual([phone]);
  });

  it('never drops one app’s sessions against each other, nor separate workouts', () => {
    const a = session(SAMSUNG, '08:00', '08:30');
    const b = session(SAMSUNG, '08:20', '08:50');
    const later = session(HONOR_HEALTH_PACKAGE, '18:00', '18:30');
    expect(pickSessions([later, b, a], SAMSUNG)).toEqual([a, b, later]);
  });
});
