import { getById } from '../application/food-catalog.service';
import { rebalanceToday } from '../application/meal-rebalance.service';
import { scaleFood, sumMacros } from '../application/meal-portions';
import type { MealMacros, MealSlot } from './meal-plan';
import {
  mealCeiling,
  MEAL_REBALANCE_RULE_VERSION,
  type RebalanceMeal,
  shareUnderCeilings,
} from './meal-rebalance';

/** A plan meal from real catalogue foods at the given servings. */
function meal(slot: MealSlot, lines: [string, number][]): RebalanceMeal {
  const foods = lines.map(([key, servings]) => {
    const item = getById(`food.${key}`);
    if (!item) throw new Error(`missing food.${key}`);
    return scaleFood(item, servings);
  });
  return { slot, foods, totals: sumMacros(foods) };
}

const kcal = (calories: number, proteinG = 0): MealMacros => ({
  calories,
  proteinG,
  carbsG: 0,
  fatG: 0,
});

const BREAKFAST = meal('BREAKFAST', [
  ['egg_whole', 2],
  ['plantain_boiled', 2],
  ['avocado_half', 1],
]);
const LUNCH = meal('LUNCH', [
  ['white_rice', 2],
  ['chicken_breast', 2],
  ['black_beans', 1],
  ['avocado_half', 1],
]);
const SNACK = meal('SNACK', [
  ['casabe', 1],
  ['avocado_half', 1],
]);
const DINNER = meal('DINNER', [
  ['cassava_cooked', 2],
  ['cod', 2],
  ['avocado_half', 1],
]);
const DAY = [BREAKFAST, LUNCH, SNACK, DINNER];
const TARGET = 2430;

function run(overrides: Partial<Parameters<typeof rebalanceToday>[0]>) {
  return rebalanceToday({
    meals: DAY,
    closedSlots: new Set<MealSlot>(),
    targetCalories: TARGET,
    proteinTargetG: 150,
    consumed: kcal(0),
    country: 'XX', // no lighter-dish swaps: the ceiling alone is under test
    preferences: [],
    ...overrides,
  });
}

const slotOf = (result: ReturnType<typeof run>, slot: MealSlot) =>
  result.meals.find((m) => m.slot === slot);

describe(`a ceiling per meal (${MEAL_REBALANCE_RULE_VERSION}, Addendum BUG-060)`, () => {
  it('is version 1.4.0', () => {
    expect(MEAL_REBALANCE_RULE_VERSION).toBe('meal-rebalance@1.4.0');
  });

  // The owner's emulator case: dinner skipped, breakfast and lunch eaten,
  // only the snack open — it used to take everything left (≈ 1.050 kcal).
  it('caps the snack when it is the only open meal; the rest is not planned today', () => {
    const consumed = BREAKFAST.totals.calories + LUNCH.totals.calories;
    const result = run({
      closedSlots: new Set<MealSlot>(['BREAKFAST', 'LUNCH', 'DINNER']),
      consumed: kcal(consumed, 60),
    });
    const snack = slotOf(result, 'SNACK');
    const ceiling = mealCeiling('SNACK', SNACK.totals.calories, TARGET);
    expect(ceiling).toBeCloseTo(Math.min(SNACK.totals.calories * 1.5, TARGET * 0.2), 5);
    expect(snack?.totals.calories).toBeLessThanOrEqual(ceiling);
    expect(snack?.totals.calories).toBeGreaterThan(SNACK.totals.calories);
    const remaining = TARGET - Math.round(consumed);
    expect(result.unplacedCalories).toBe(Math.round(remaining - ceiling));
    expect(result.unplacedCalories).toBeGreaterThan(0);
  });

  it('hands what a capped meal cannot take to the other open meals', () => {
    // Breakfast eaten small, lunch skipped: snack and dinner share a lot.
    const result = run({
      closedSlots: new Set<MealSlot>(['BREAKFAST', 'LUNCH']),
      consumed: kcal(300, 10),
    });
    const snack = slotOf(result, 'SNACK');
    const dinner = slotOf(result, 'DINNER');
    expect(snack?.totals.calories).toBeLessThanOrEqual(
      mealCeiling('SNACK', SNACK.totals.calories, TARGET),
    );
    expect(dinner?.totals.calories).toBeLessThanOrEqual(
      mealCeiling('DINNER', DINNER.totals.calories, TARGET),
    );
    // Dinner takes more than its plain share would give it.
    expect(dinner?.totals.calories).toBeGreaterThan(DINNER.totals.calories);
    // Never more than what is left.
    expect((snack?.totals.calories ?? 0) + (dinner?.totals.calories ?? 0)).toBeLessThanOrEqual(
      TARGET - 300,
    );
  });

  it('keeps a moderate scale-up exactly as before (no meal reaches its ceiling)', () => {
    // The open meals need about 1.1 × today's (fitted) plan: under every ceiling.
    const fitted = run({ consumed: kcal(0) }).fittedPlan;
    const today = fitted.length > 0 ? fitted : DAY;
    const pending = today
      .filter((m) => m.slot !== 'BREAKFAST')
      .reduce((sum, m) => sum + m.totals.calories, 0);
    const consumed = Math.round(TARGET - pending * 1.1);
    const result = run({
      closedSlots: new Set<MealSlot>(['BREAKFAST']),
      consumed: kcal(consumed, 20),
    });
    expect(result.status).toBe('adjusted');
    expect(result.scale).toBeGreaterThan(1);
    expect(result.unplacedCalories).toBe(0);
    for (const m of result.meals) {
      expect(m.totals.calories).toBeLessThanOrEqual(mealCeiling(m.slot, m.plannedCalories, TARGET));
    }
  });

  it('leaves scaling down untouched', () => {
    const result = run({
      closedSlots: new Set<MealSlot>(['BREAKFAST']),
      consumed: kcal(BREAKFAST.totals.calories + 700, 30),
    });
    expect(result.status).toBe('adjusted');
    expect(result.unplacedCalories).toBe(0);
    expect(result.scale).toBeLessThan(1);
  });

  it('keeps a snack’s foods mixed when held at its ceiling (protein never takes it all)', () => {
    const consumed = BREAKFAST.totals.calories + LUNCH.totals.calories;
    const result = run({
      closedSlots: new Set<MealSlot>(['BREAKFAST', 'LUNCH', 'DINNER']),
      consumed: kcal(consumed, 10),
    });
    const snack = slotOf(result, 'SNACK');
    expect(snack?.foods.every((food) => food.servings > 0)).toBe(true);
  });

  it('is deterministic', () => {
    const input = {
      closedSlots: new Set<MealSlot>(['BREAKFAST', 'LUNCH', 'DINNER']),
      consumed: kcal(1500, 60),
    };
    expect(JSON.stringify(run(input))).toBe(JSON.stringify(run(input)));
  });
});

describe('the ceiling itself', () => {
  it('is the lower of 1.5 × planned and the share of the day, never below the plan', () => {
    expect(mealCeiling('SNACK', 300, 2400)).toBe(450); // 1.5 × 300 < 20 % (480)
    expect(mealCeiling('SNACK', 400, 2400)).toBe(480); // 20 % < 1.5 × 400
    expect(mealCeiling('LUNCH', 700, 2000)).toBe(800); // 40 % < 1.5 × 700
    expect(mealCeiling('LUNCH', 900, 2000)).toBe(900); // never below the plan
  });

  it('shares in proportion, caps, and hands the excess on', () => {
    expect(shareUnderCeilings([{ planned: 200, ceiling: 300 }], 500)).toEqual({
      budgets: [300],
      unplaced: 200,
    });
    const two = shareUnderCeilings(
      [
        { planned: 200, ceiling: 300 },
        { planned: 600, ceiling: 1000 },
      ],
      1200,
    );
    expect(two.budgets).toEqual([300, 900]);
    expect(two.unplaced).toBe(0);
    expect(
      shareUnderCeilings(
        [
          { planned: 200, ceiling: 300 },
          { planned: 600, ceiling: 1000 },
        ],
        400,
      ).budgets,
    ).toEqual([100, 300]);
  });
});
