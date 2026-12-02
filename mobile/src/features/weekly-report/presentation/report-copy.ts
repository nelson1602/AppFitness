import type { MealSlot } from '@/features/nutrition/domain/meal-plan';
import type { AdherenceTone } from '@/features/weekly-plan/domain/adherence';
import { calendar } from '@/features/weekly-plan/presentation/week-copy';
import {
  formatDate,
  formatNumber,
  type SupportedLanguage,
  type TranslationKey,
} from '@/shared/localization';
import { interpolate } from '@/shared/localization/format';

import type { CoachLine } from '../domain/weekly-report';

/**
 * The report's words (ADR-P052 decision 4): every Coach line is one plain
 * sentence that says what changed and why. The rule id is never part of it;
 * the screen shows it only under "¿Por qué?".
 */

export const RING_TONE: Record<AdherenceTone, 'success' | 'cyan' | 'energy'> = {
  great: 'success',
  good: 'cyan',
  retake: 'energy',
};

export const HEADLINE: Record<AdherenceTone, TranslationKey> = {
  great: 'plan.history.great',
  good: 'plan.history.good',
  retake: 'plan.history.retake',
};

export const SLOT_LABEL: Record<MealSlot, TranslationKey> = {
  BREAKFAST: 'nutrition.plan.breakfast',
  LUNCH: 'nutrition.plan.lunch',
  SNACK: 'nutrition.plan.snack',
  DINNER: 'nutrition.plan.dinner',
};

/** The things a person can change that update the plan (ADR-P042 D3). */
const CHANGED: Readonly<Record<string, TranslationKey>> = {
  goal: 'plan.change.goal',
  trainingDays: 'plan.change.trainingDays',
  equipment: 'plan.change.equipment',
  injuries: 'plan.change.injuries',
  excludedFoods: 'plan.change.excludedFoods',
  country: 'plan.change.country',
};

/** The line in words, or null for a code this version cannot word (never shown). */
export function coachLineText(
  line: CoachLine,
  t: (key: TranslationKey) => string,
  language: SupportedLanguage,
): string | null {
  const weekday = (date: unknown) =>
    typeof date === 'string' ? formatDate(calendar(date), language, { weekday: 'long' }) : '';
  const number = (key: string) => formatNumber(Number(line.params?.[key] ?? 0), language);
  const day = weekday(line.date);

  switch (line.code) {
    case 'week.moved':
      return interpolate(t('weeklyReport.line.moved'), {
        from: weekday(line.params?.from),
        to: weekday(line.params?.to),
      });
    case 'week.movedPending':
      return interpolate(t('weeklyReport.line.movedPending'), {
        from: weekday(line.params?.from),
        to: weekday(line.params?.to),
      });
    case 'week.updated.targets':
      return interpolate(t('weeklyReport.line.targets'), { day });
    case 'week.updated.moreDays':
      return interpolate(t('weeklyReport.line.moreDays'), { day });
    case 'week.updated.dishPlan':
      return interpolate(t('weeklyReport.line.dishPlan'), { day });
    case 'next.progression.up':
      return t('weeklyReport.next.up');
    case 'next.progression.max':
      return t('weeklyReport.next.max');
    case 'next.progression.keep':
      return interpolate(
        t(
          Number(line.params?.missed) === 1
            ? 'weeklyReport.next.keepOne'
            : 'weeklyReport.next.keepMany',
        ),
        { missed: number('missed') },
      );
    case 'next.calories.closer':
      return interpolate(t('weeklyReport.next.calories'), { days: number('days') });
    case 'next.days.proposal':
      return interpolate(t('weeklyReport.next.days'), { days: number('days') });
    default: {
      const change = /^week\.updated\.(\w+)$/.exec(line.code)?.[1];
      const what = change ? CHANGED[change] : undefined;
      return what ? interpolate(t('weeklyReport.line.updated'), { day, what: t(what) }) : null;
    }
  }
}
