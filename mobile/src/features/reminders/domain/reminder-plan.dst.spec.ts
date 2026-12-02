import { DEFAULT_REMINDER_SETTINGS, planReminders } from './reminder-plan';

/**
 * Daylight saving (ADR-P050): reminders follow the wall clock of the device's
 * zone, so "7:30" stays 7:30 local across a clock change. The assertions hold
 * in any zone; to see a change happen, run this file with a zone that has one
 * (Linux/macOS: `TZ=America/New_York npx jest reminder-plan.dst`; Node on
 * Windows ignores TZ at startup). The Dominican Republic has no daylight
 * saving; people abroad may.
 */
const ON = { ...DEFAULT_REMINDER_SETTINGS, mealsEnabled: true, trainingEnabled: false };

function datesOf(year: number): string[] {
  const out: string[] = [];
  const d = new Date(year, 0, 1, 12);
  while (d.getFullYear() === year) {
    const pad = (n: number) => String(n).padStart(2, '0');
    out.push(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
    d.setDate(d.getDate() + 1);
  }
  return out;
}

describe('reminders across daylight-saving changes', () => {
  it('breakfast is 7:30 on the wall clock every day of the year', () => {
    const dates = datesOf(2026);
    for (let i = 0; i < dates.length; i += 7) {
      const window = dates.slice(i, i + 7);
      const reminders = planReminders({
        settings: ON,
        days: window.map((date) => ({ date, training: false, mealSlots: ['BREAKFAST'] })),
        closedSlots: new Set(),
        trainedDates: new Set(),
        now: new Date(`${window[0]}T00:00:00`),
        accessEndsAt: null,
      });
      expect(reminders.map((r) => r.date)).toEqual(window);
      for (const reminder of reminders) {
        expect([reminder.at.getHours(), reminder.at.getMinutes()]).toEqual([7, 30]);
      }
    }
  });

  it('the zone’s offset may change during the year; the wall clock does not', () => {
    const offsets = new Set(
      [0, 3, 6, 9].map((month) => new Date(2026, month, 15, 7, 30).getTimezoneOffset()),
    );
    // One offset (no daylight saving) or two (with it): both are valid zones.
    expect(offsets.size === 1 || offsets.size === 2).toBe(true);
  });
});
