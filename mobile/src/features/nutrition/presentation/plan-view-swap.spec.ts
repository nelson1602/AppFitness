import { type DayRebalance, MEAL_REBALANCE_RULE_VERSION } from '../domain/meal-rebalance';
import type { ViewDay } from './meal-plan-day';
import type { TodayRebalance } from './use-today-rebalance';
import { withRebalance } from './use-nutrition-plan-view';

jest.mock('expo-router', () => ({ router: { push: jest.fn() } }));

const TODAY = '2026-12-01';
const planned = {
  slot: 'LUNCH' as const,
  dishId: 'moro_habichuelas_pechuga',
  foods: [],
  totals: { calories: 640, proteinG: 32, carbsG: 70, fatG: 18 },
};
const swapped = {
  slot: 'LUNCH' as const,
  dishId: 'moro_guandules_pollo',
  dishNameKey: 'nutrition.dish.moro_guandules_pollo',
  foods: [],
  totals: { calories: 610, proteinG: 30, carbsG: 70, fatG: 15 },
};

const day: ViewDay = {
  index: 2,
  date: TODAY,
  preview: false,
  isToday: true,
  isFuture: false,
  meals: [planned],
  targets: { calories: 2000, proteinG: 150, carbsG: 200, fatG: 60 },
  totals: planned.totals,
  safetyFloorApplied: false,
};

const rebalance: DayRebalance = {
  ruleVersion: MEAL_REBALANCE_RULE_VERSION,
  status: 'unchanged',
  targetCalories: 2000,
  consumedCalories: 0,
  remainingCalories: 2000,
  scale: 1,
  meals: [],
  plannedTotalCalories: 610,
  fittedPlan: [],
  unplacedCalories: 0,
};

const today = (swaps: TodayRebalance['swaps']): TodayRebalance => ({
  date: TODAY,
  rebalance,
  trigger: null,
  skipped: [],
  eaten: {},
  carryOver: null,
  swaps,
  input: {
    meals: [swaps?.LUNCH ? swapped : planned],
    closedSlots: new Set(),
    targetCalories: 2000,
    proteinTargetG: 150,
    consumed: { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
    country: 'DO',
    preferences: [],
  },
});

// ADR-P053 slice 2: "Cambia este plato" shows today's meal as the new dish,
// even when nothing logged changed the day.
describe('Nutrición today with a swapped dish', () => {
  it('shows the swapped dish and marks it', () => {
    const [shown] = withRebalance([day], today({ LUNCH: swapped.dishId }));
    expect(shown.meals[0]).toMatchObject({
      dishId: 'moro_guandules_pollo',
      totals: swapped.totals,
      swapped: true,
    });
  });

  it('shows the planned dish without a swap', () => {
    const [shown] = withRebalance([day], today({}));
    expect(shown.meals[0]).toMatchObject({ dishId: 'moro_habichuelas_pechuga' });
    expect(shown.meals[0].swapped).toBeUndefined();
  });
});
