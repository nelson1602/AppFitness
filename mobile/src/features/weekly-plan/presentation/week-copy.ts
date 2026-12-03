import {
  formatDate,
  formatNumber,
  type SupportedLanguage,
  type TranslationKey,
} from '@/shared/localization';
import { interpolate } from '@/shared/localization/format';

import { addDays } from '../domain/week';
import type { PlanNote } from '../domain/weekly-plan';

/**
 * Wording shared by the week's screens (ADR-P042): the week's label, a
 * session's name and the iCoach note a week's plan was built with.
 */

/** A calendar date at local noon, so formatting never shifts the day. */
export const calendar = (date: string) => new Date(`${date}T12:00:00`);

/** "26 oct – 1 nov" in the person's language. */
export function weekLabel(weekStart: string, language: SupportedLanguage): string {
  const fmt = (date: string) =>
    formatDate(calendar(date), language, { day: 'numeric', month: 'short' }).replace('.', '');
  return `${fmt(weekStart)} – ${fmt(addDays(weekStart, 6))}`;
}

/**
 * The label of a session's focus from its key: `session.upper_1` → "Tren
 * superior", `session.lower_1` → "Tren inferior" (`icoach-workout-rules@1.4.0`),
 * anything else → "Cuerpo completo".
 */
export function sessionFocusKey(sessionKey: string): TranslationKey {
  if (sessionKey.startsWith('session.upper_')) return 'workout.focus.upper';
  if (sessionKey.startsWith('session.lower_')) return 'workout.focus.lower';
  return 'workout.plan.fullBody';
}

/** "Cuerpo completo 2" from `session.full_body_2`; "Tren superior 1" from `session.upper_1`. */
export function sessionName(
  sessionKey: string,
  t: (key: TranslationKey) => string,
  language: SupportedLanguage,
) {
  const n = Number(/(\d+)$/.exec(sessionKey)?.[1] ?? 1);
  const focus = sessionFocusKey(sessionKey);
  if (focus === 'workout.plan.fullBody') {
    return interpolate(t('plan.session.fullBody'), { n: formatNumber(n, language) });
  }
  return `${t(focus)} ${formatNumber(n, language)}`;
}

/** The iCoach note the NEXT week's plan was built with, in words. */
export function noteText(
  notes: readonly PlanNote[],
  t: (key: TranslationKey) => string,
  language: SupportedLanguage,
): string {
  const parts = notes.map((note) => {
    const n = (key: string) => formatNumber(Number(note.params?.[key] ?? 0), language);
    switch (note.code) {
      case 'plan.progression.up':
        return t('plan.note.up');
      case 'plan.progression.max':
        return t('plan.note.max');
      case 'plan.progression.keep':
        return interpolate(
          t(Number(note.params?.missed) === 1 ? 'plan.note.keepOne' : 'plan.note.keepMany'),
          { missed: n('missed') },
        );
      case 'plan.calories.closer':
        return t('plan.note.calories');
      case 'plan.days.proposal':
        return interpolate(t('plan.note.days'), { days: n('days') });
      default:
        return null;
    }
  });
  const text = parts.filter((part): part is string => part !== null).join(' ');
  return text || t('plan.note.none');
}
