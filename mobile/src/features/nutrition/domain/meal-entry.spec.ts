import { getById } from '../application/food-catalog.service';
import { rebalanceToday } from '../application/meal-rebalance.service';
import { scaleFood, sumMacros } from '../application/meal-portions';
import { computeCarryOver, looksComplete } from './carry-over';
import { MEAL_SLOTS, type MealMacros, type MealSlot } from './meal-plan';
import type { RebalanceMeal } from './meal-rebalance';
import { closedMealSlots, offPlanSlotKeys } from './meal-slot-status';
import {
  amountFromServings,
  entryTotals,
  gramsPerServing,
  isValidAmount,
  MEAL_ENTRY_RULE_VERSION,
  mealEntryOutcome,
  parsePortionAmount,
  portionModes,
  servingsFromAmount,
  type EntryLine,
} from './meal-entry';

/** ADR-P053 Amendment 1: "Registrar lo que comí". */

const food = (key: string) => {
  const item = getById(`food.${key}`);
  if (!item) throw new Error(`missing food.${key}`);
  return item;
};

describe(`${MEAL_ENTRY_RULE_VERSION} units (P1)`, () => {
  it('a food served in grams is entered in grams; a counted one also in pieces', () => {
    expect(portionModes(food('queso_blanco').servingSize)).toEqual(['grams']);
    expect(portionModes(food('green_banana_raw').servingSize, 118)).toEqual(['household', 'grams']);
  });

  it('a household serving with a sourced weight offers both, the household unit first', () => {
    const egg = food('egg_whole').servingSize;
    expect(egg).toMatchObject({ unit: 'piece', grams: 50 });
    expect(portionModes(egg)).toEqual(['household', 'grams']);
  });

  it('never guesses a gram weight: household only without one, ml only for drinks', () => {
    expect(portionModes({ amount: 1, unit: 'cup' })).toEqual(['household']);
    expect(gramsPerServing({ amount: 1, unit: 'cup' })).toBeNull();
    expect(portionModes({ amount: 240, unit: 'ml' })).toEqual(['ml']);
  });

  it('converts both ways through the serving count that is stored', () => {
    const banana = food('green_banana_raw').servingSize; // 100 g
    expect(servingsFromAmount('grams', 236, banana)).toBe(2.36);
    expect(servingsFromAmount('household', 2, banana, 118)).toBe(2.36);
    expect(amountFromServings('grams', 2.36, banana)).toBe(236);
    expect(amountFromServings('household', 2.36, banana, 118)).toBe(2);

    const egg = food('egg_whole').servingSize; // 1 unidad = 50 g
    expect(servingsFromAmount('household', 3, egg)).toBe(3);
    expect(servingsFromAmount('grams', 75, egg)).toBe(1.5);
    expect(amountFromServings('grams', 3, egg)).toBe(150);

    const halfCup = { amount: 0.5, unit: 'cup' };
    expect(servingsFromAmount('household', 1, halfCup)).toBe(2);
    expect(amountFromServings('household', 3, halfCup)).toBe(1.5);
    expect(servingsFromAmount('grams', 100, halfCup)).toBeNull();

    const juice = { amount: 240, unit: 'ml' };
    expect(servingsFromAmount('ml', 330, juice)).toBe(1.375);
    expect(amountFromServings('ml', 1.375, juice)).toBe(330);
  });
});

describe('limits and typing (P2)', () => {
  it('keeps amounts in range per unit', () => {
    expect(isValidAmount('grams', 1)).toBe(true);
    expect(isValidAmount('grams', 2000)).toBe(true);
    expect(isValidAmount('grams', 2001)).toBe(false);
    expect(isValidAmount('ml', 0)).toBe(false);
    expect(isValidAmount('household', 0.25)).toBe(true);
    expect(isValidAmount('household', 0.2)).toBe(false);
    expect(isValidAmount('household', 31)).toBe(false);
    expect(isValidAmount('grams', null)).toBe(false);
  });

  it('reads a comma, a dot or a half', () => {
    expect(parsePortionAmount('1,5')).toBe(1.5);
    expect(parsePortionAmount(' 2.25 ')).toBe(2.25);
    expect(parsePortionAmount('1½')).toBe(1.5);
    expect(parsePortionAmount('½')).toBe(0.5);
    expect(parsePortionAmount('')).toBeNull();
    expect(parsePortionAmount('abc')).toBeNull();
    expect(parsePortionAmount('-2')).toBeNull();
  });
});

describe('running total (P3)', () => {
  it('sums per-serving macros times servings', () => {
    const banana = food('green_banana_raw');
    const egg = food('egg_whole');
    const lines: EntryLine[] = [
      { perServing: banana, servings: 2.36 },
      { perServing: egg, servings: 2 },
    ];
    const totals = entryTotals(lines);
    expect(totals.calories).toBe(Math.round(banana.calories * 2.36 + egg.calories * 2));
    expect(totals.proteinG).toBe(Math.round((1.4 * 2.36 + 6 * 2) * 10) / 10);
    expect(entryTotals([])).toEqual({ calories: 0, proteinG: 0, carbsG: 0, fatG: 0 });
  });
});

// ─── The owner's example (2026-12-04) ────────────────────────────────────────

const TODAY = '2026-12-04';

function meal(slot: MealSlot, lines: [string, number][], dishId?: string): RebalanceMeal {
  const foods = lines.map(([key, servings]) => scaleFood(food(key), servings));
  return { slot, foods, totals: sumMacros(foods), ...(dishId ? { dishId } : {}) };
}

// The Coach suggested tortilla de espinaca + pan integral for breakfast.
const BREAKFAST = meal(
  'BREAKFAST',
  [
    ['egg_whole', 2],
    ['egg_white', 2],
    ['spinach', 0.5],
    ['whole_wheat_bread', 2],
    ['olive_oil', 0.25],
  ],
  'tortilla_espinaca_pan',
);
const LUNCH = meal('LUNCH', [
  ['white_rice', 2],
  ['chicken_breast', 2],
  ['black_beans', 1],
]);
const SNACK = meal('SNACK', [
  ['casabe', 1],
  ['avocado_half', 1],
]);
const DINNER = meal('DINNER', [
  ['cassava_cooked', 2],
  ['cod', 2],
]);
const DAY = [BREAKFAST, LUNCH, SNACK, DINNER];
const TARGET = DAY.reduce((total, m) => total + m.totals.calories, 0);

interface Logged {
  mealType: MealSlot;
  planned: boolean;
  macros: MealMacros;
}

/** What "Registrar lo que comí" saves: each food under the meal, outside the plan. */
function ate(slot: MealSlot, lines: [string, number][]): Logged[] {
  return lines.map(([key, servings]) => ({
    mealType: slot,
    planned: false,
    macros: scaleFood(food(key), servings).macros,
  }));
}

function today(items: readonly Logged[]) {
  const closedSlots = closedMealSlots(
    {
      date: TODAY,
      eaten: new Set<string>(),
      logged: new Set(offPlanSlotKeys(TODAY, items)),
      skipped: [],
    },
    MEAL_SLOTS,
  );
  const consumed = entryTotals(items.map((item) => ({ perServing: item.macros, servings: 1 })));
  const rebalance = rebalanceToday({
    meals: DAY,
    closedSlots,
    targetCalories: TARGET,
    proteinTargetG: 150,
    consumed,
    country: 'DO',
    preferences: [],
  });
  const outcome = mealEntryOutcome({
    rebalance,
    openSlots: MEAL_SLOTS.length - closedSlots.size,
    mealsLogged: new Set(items.map((item) => item.mealType)).size,
  });
  return { closedSlots, rebalance, outcome };
}

describe('guineos verdes + huevos hervidos instead of the tortilla (O1)', () => {
  // Two guineos (2 × 118 g) and two boiled eggs.
  const breakfast = ate('BREAKFAST', [
    ['green_banana_raw', servingsFromAmount('household', 2, { amount: 100, unit: 'g' }, 118) ?? 0],
    ['egg_whole', 2],
  ]);

  it('replaces the breakfast: the slot is closed and the other meals rebalance', () => {
    const { closedSlots, rebalance, outcome } = today(breakfast);
    expect(closedSlots).toEqual(new Set(['BREAKFAST']));
    expect(rebalance.meals.map((m) => m.slot)).toEqual(['LUNCH', 'SNACK', 'DINNER']);
    const eaten = entryTotals(breakfast.map((item) => ({ perServing: item.macros, servings: 1 })));
    // Never more than what is left of the day.
    const planned = rebalance.meals.reduce((total, m) => total + m.totals.calories, 0);
    expect(planned).toBeLessThanOrEqual(TARGET - eaten.calories);
    expect(outcome.kind === 'adjusted' || outcome.kind === 'unchanged').toBe(true);
  });

  it('a big breakfast scales the rest down and names the meals it changed', () => {
    const big = ate('BREAKFAST', [
      ['green_banana_raw', 5],
      ['egg_whole', 4],
      ['queso_blanco', 1.5],
    ]);
    const { rebalance, outcome } = today(big);
    expect(rebalance.status).toBe('adjusted');
    expect(outcome).toEqual({
      kind: 'adjusted',
      meals: ['LUNCH', 'SNACK', 'DINNER'],
      unplacedCalories: rebalance.unplacedCalories,
    });
    for (const m of rebalance.meals) {
      const planned = DAY.find((d) => d.slot === m.slot)?.totals.calories ?? 0;
      expect(m.totals.calories).toBeLessThan(planned);
    }
  });

  it('a gap the day cannot absorb is left for the next days', () => {
    const tiny = ate('BREAKFAST', [['egg_white', 1]]);
    const { rebalance } = today(tiny);
    // The open meals take what they can under their ceilings (BUG-060).
    expect(rebalance.unplacedCalories).toBeGreaterThanOrEqual(0);
    const planned = rebalance.meals.reduce((total, m) => total + m.totals.calories, 0);
    expect(planned + rebalance.unplacedCalories).toBeLessThanOrEqual(TARGET);
  });
});

describe('the last meal of the day: carry over only when advisable (O1)', () => {
  const allDay = (dinner: [string, number][]) => [
    ...ate('BREAKFAST', [
      ['egg_whole', 2],
      ['plantain_boiled', 2],
    ]),
    ...ate('LUNCH', [
      ['white_rice', 2],
      ['chicken_breast', 2],
      ['black_beans', 1],
    ]),
    ...ate('SNACK', [
      ['casabe', 1],
      ['avocado_half', 1],
    ]),
    ...ate('DINNER', dinner),
  ];

  it('a day over moves to the next days, and the carry-over agrees', () => {
    const { outcome, rebalance } = today(
      allDay([
        ['cassava_cooked', 5],
        ['cod', 4],
      ]),
    );
    expect(outcome.kind).toBe('dayOver');
    const over = rebalance.consumedCalories - TARGET;
    expect(outcome).toEqual({ kind: 'dayOver', kcal: over });
    const next = computeCarryOver({
      today: '2026-12-05',
      baseCalories: TARGET,
      floorCalories: 1200,
      days: [{ date: TODAY, calories: rebalance.consumedCalories, items: 9, meals: 4 }],
    });
    expect(next.adjustment).toBeLessThan(0);
  });

  it('a complete day under moves to the next days', () => {
    const { outcome } = today(allDay([['cod', 1]]));
    expect(outcome.kind).toBe('dayUnder');
  });

  it('near the target is on target; a thin day is only logged', () => {
    expect(
      mealEntryOutcome({
        rebalance: {
          status: 'unchanged',
          meals: [],
          targetCalories: 2000,
          consumedCalories: 1950,
          unplacedCalories: 0,
        },
        openSlots: 0,
        mealsLogged: 4,
      }),
    ).toEqual({ kind: 'dayOnTarget' });
    const thin = {
      status: 'unchanged' as const,
      meals: [],
      targetCalories: 2000,
      consumedCalories: 600,
      unplacedCalories: 0,
    };
    expect(looksComplete(600, 2000, 1)).toBe(false);
    expect(mealEntryOutcome({ rebalance: thin, openSlots: 0, mealsLogged: 1 })).toEqual({
      kind: 'dayLogged',
    });
  });
});
