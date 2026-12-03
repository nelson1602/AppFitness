import type { NutritionPlan } from '@/features/icoach';
import type { GoalType } from '@/shared/infrastructure/database/types';
import { en } from '@/shared/localization/resources/en';
import { es } from '@/shared/localization/resources/es';

import { dishesForSlot, DOMINICAN_DISHES } from '../domain/dominican-dishes';
import { MEAL_RULE_VERSION, type MealPlan, type MealPlanInput } from '../domain/meal-plan';
import { FOOD_CATALOG } from '../infrastructure/food-catalog.data';
import { formatServingAmount } from '../presentation/serving-amount';
import { generateDominicanMealPlan, slotRotation } from './dominican-meal-generator';
import { generateFoodMealPlan, generateMealPlan } from './meal-generator';
import {
  DAY_KCAL_CEILING,
  ENERGY_DENSE_CATEGORIES,
  ENERGY_DENSE_MAX_SERVINGS,
  MEAL_SHARE_CAP,
  NEVER_PLANNED_TAGS,
  SNACK_MAX_SERVINGS,
  SNACK_MIN_KCAL,
  VEGETABLE_MAX_SERVINGS,
} from './meal-portions';

const byId = new Map(FOOD_CATALOG.map((food) => [food.id, food]));

function np(calories: number, over: Partial<NutritionPlan> = {}): NutritionPlan {
  return {
    calories,
    adjustmentPct: 0,
    proteinG: Math.round((calories * 0.3) / 4),
    carbsG: Math.round((calories * 0.42) / 4),
    fatG: Math.round((calories * 0.28) / 9),
    safetyFloorApplied: false,
    ...over,
  };
}

function input(over: Partial<MealPlanInput> = {}): MealPlanInput {
  return {
    nutritionPlan: np(2000),
    goalType: 'FAT_LOSS',
    activeRestrictions: [],
    catalog: FOOD_CATALOG,
    seed: 'user-1',
    country: 'DO',
    ...over,
  };
}

/** Reference profiles: calorie targets across the range, a few seeds and goals. */
const PROFILES: MealPlanInput[] = [1200, 1500, 1800, 2200, 2600, 3200].flatMap((calories) =>
  (['a', 'user-1', 'zz|9'] as const).map((seed, index) =>
    input({
      nutritionPlan: np(calories),
      seed,
      goalType: (['FAT_LOSS', 'MUSCLE_GAIN', 'MAINTENANCE'] as GoalType[])[index],
    }),
  ),
);

function dominican(over: Partial<MealPlanInput> = {}): MealPlan {
  const plan = generateMealPlan(input(over));
  expect(plan.days[0].meals[0].dishId).toBeDefined();
  return plan;
}

describe('country branch (v8.1, meal-rules@1.9.0)', () => {
  it('builds Dominican dishes for DO', () => {
    const plan = dominican();
    expect(plan.ruleVersion).toBe(MEAL_RULE_VERSION);
    expect(MEAL_RULE_VERSION).toBe('meal-rules@1.9.0');
    expect(plan.days).toHaveLength(15);
    for (const day of plan.days) {
      for (const meal of day.meals) {
        expect(meal.dishId).toBeDefined();
        expect(meal.dishNameKey).toBe(`nutrition.dish.${meal.dishId}`);
        expect(en[meal.dishNameKey as keyof typeof en]).toBeTruthy();
        expect(es[meal.dishNameKey as keyof typeof es]).toBeTruthy();
        expect(meal.foods.length).toBeGreaterThan(0);
      }
    }
  });

  it('lists each day Desayuno, Almuerzo, Merienda, Cena', () => {
    for (const day of dominican().days) {
      expect(day.meals.map((m) => m.slot)).toEqual(['BREAKFAST', 'LUNCH', 'SNACK', 'DINNER']);
    }
    // A dropped snack leaves the others in the same order.
    for (const day of generateMealPlan(input({ nutritionPlan: np(700) })).days) {
      const slots = day.meals.map((m) => m.slot);
      expect(slots).toEqual(
        ['BREAKFAST', 'LUNCH', 'SNACK', 'DINNER'].filter((s) => slots.includes(s as never)),
      );
    }
  });

  it.each([['US'], ['MX'], ['ES'], ['ZZ'], [undefined]])(
    'keeps the generic food plan, unchanged, for %p',
    (country) => {
      const plan = generateMealPlan(input({ country }));
      expect(plan).toEqual(generateFoodMealPlan(input({ country })));
      for (const day of plan.days) {
        for (const meal of day.meals) {
          expect(meal.dishId).toBeUndefined();
          expect(meal.adjustments).toBeUndefined();
          for (const food of meal.foods) expect(food.swappedFrom).toBeUndefined();
        }
      }
    },
  );

  it('returns null — so the caller keeps the food plan — when no dish can be built', () => {
    const tiny = FOOD_CATALOG.filter((food) => food.id === 'food.olive_oil');
    expect(generateDominicanMealPlan(input({ catalog: tiny }))).toBeNull();
  });
});

describe('determinism and variety', () => {
  it('gives deep-equal plans for identical inputs', () => {
    expect(generateMealPlan(input())).toEqual(generateMealPlan(input()));
  });

  it('starts the rotation elsewhere for another seed', () => {
    const a = dominican({ seed: 'user-1' }).days.map((d) => d.meals.map((m) => m.dishId).join());
    const b = dominican({ seed: 'user-2' }).days.map((d) => d.meals.map((m) => m.dishId).join());
    expect(a).not.toEqual(b);
  });

  it.each(PROFILES.map((profile) => [profile.seed, profile.nutritionPlan.calories, profile]))(
    'never serves a dish on two days running, and every everyday dish appears (%s, %i kcal)',
    (_seed, _kcal, profile) => {
      const plan = generateMealPlan(profile as MealPlanInput);
      for (const slot of ['BREAKFAST', 'LUNCH', 'DINNER'] as const) {
        const sequence = plan.days.map((d) => d.meals.find((m) => m.slot === slot)?.dishId);
        for (let i = 1; i < sequence.length; i += 1) expect(sequence[i]).not.toBe(sequence[i - 1]);
        const everyday = dishesForSlot(slot).filter((d) => d.everyday);
        for (const dish of everyday) expect(sequence).toContain(dish.id);
        // ...and the fourth days still bring other dishes.
        expect(new Set(sequence).size).toBeGreaterThan(everyday.length);
      }
    },
  );

  it.each(PROFILES.map((profile) => [profile.seed, profile.nutritionPlan.calories, profile]))(
    'serves everyday Dominican dishes in at least 70 %% of the 15 days of meals (%s, %i kcal)',
    (_seed, _kcal, profile) => {
      const everyday = new Set(DOMINICAN_DISHES.filter((d) => d.everyday).map((d) => d.id));
      const meals = generateMealPlan(profile as MealPlanInput).days.flatMap((d) => d.meals);
      const share = meals.filter((m) => everyday.has(m.dishId as string)).length / meals.length;
      expect(share).toBeGreaterThanOrEqual(0.7);
      // Each main meal on its own: at least 11 of the 15 days (three in every four).
      for (const slot of ['BREAKFAST', 'LUNCH', 'DINNER'] as const) {
        const ofSlot = meals.filter((m) => m.slot === slot);
        const served = ofSlot.filter((m) => everyday.has(m.dishId as string));
        expect(served.length).toBeGreaterThanOrEqual(11);
      }
    },
  );

  it.each(PROFILES.map((profile) => [profile.seed, profile.nutritionPlan.calories, profile]))(
    'serves guineítos in a 15-day plan, weighed raw and peeled (%s, %i kcal)',
    (_seed, _kcal, profile) => {
      const meals = generateMealPlan(profile as MealPlanInput).days.flatMap((d) => d.meals);
      const guineitos = meals.filter((m) => m.dishId?.startsWith('guineitos_'));
      expect(guineitos.length).toBeGreaterThan(0);
      for (const meal of guineitos) {
        expect(meal.foods.map((f) => f.foodId)).toContain('food.green_banana_raw');
      }
    },
  );

  it('builds a rotation of three everyday dishes then one other, seamless at the wrap', () => {
    const option = (id: string, everyday: boolean) => ({
      id,
      dish: everyday ? { everyday: true as const } : {},
    });
    const rotation = slotRotation([
      option('e1', true),
      option('o1', false),
      option('e2', true),
      option('o2', false),
    ]).map((o) => o.id);
    // Both cycles close after everyday × other blocks of four (2 × 2 × 4 = 16 days).
    expect(rotation).toHaveLength(16);
    expect(rotation.slice(0, 8)).toEqual(['e1', 'e2', 'e1', 'o1', 'e2', 'e1', 'e2', 'o2']);
    // Read as a ring, no dish follows itself.
    rotation.forEach((id, i) => expect(rotation[(i + 1) % rotation.length]).not.toBe(id));
    // A slot without both kinds keeps its plain order.
    expect(slotRotation([option('a', false), option('b', false)]).map((o) => o.id)).toEqual([
      'a',
      'b',
    ]);
  });
});

describe('the v8 portion rules hold for dishes', () => {
  it.each(PROFILES.map((profile) => [profile.seed, profile.nutritionPlan.calories, profile]))(
    'keeps every cap, the snack minimum and the day at or just above target (%s, %i kcal)',
    (_seed, _kcal, profile) => {
      const p = profile as MealPlanInput;
      const plan = generateMealPlan(p);
      const target = p.nutritionPlan.calories;
      for (const day of plan.days) {
        // Never below the engine's target, and trimmed back toward it.
        expect(day.totals.calories).toBeGreaterThanOrEqual(target);
        expect(day.totals.calories).toBeLessThanOrEqual(Math.ceil(target * DAY_KCAL_CEILING));
        // Meal targets always cover the whole day (a dropped snack's share moves).
        const planned = day.meals.reduce((sum, meal) => sum + meal.targets.calories, 0);
        expect(Math.abs(planned - target)).toBeLessThanOrEqual(day.meals.length);

        for (const meal of day.meals) {
          for (const food of meal.foods) {
            const item = byId.get(food.foodId);
            expect(item).toBeDefined();
            if (!item) continue;
            if (ENERGY_DENSE_CATEGORIES.has(item.category)) {
              expect(food.servings).toBeLessThanOrEqual(ENERGY_DENSE_MAX_SERVINGS);
            }
            if (item.category === 'vegetable') {
              expect(food.servings).toBeLessThanOrEqual(VEGETABLE_MAX_SERVINGS);
            }
            if (meal.slot === 'SNACK')
              expect(food.servings).toBeLessThanOrEqual(SNACK_MAX_SERVINGS);
            // Never a fried, sugary or alcoholic food.
            expect(item.avoidFor ?? []).toEqual(
              expect.not.arrayContaining([...NEVER_PLANNED_TAGS]),
            );
            // Servings in the plan's steps.
            expect(Math.round(food.servings * 10)).toBeCloseTo(food.servings * 10, 6);
            expect(food.servings).toBeGreaterThanOrEqual(0.25);
          }
          if (meal.slot === 'SNACK') {
            expect(meal.totals.calories).toBeGreaterThanOrEqual(SNACK_MIN_KCAL);
          } else {
            // No food carries more than ~40 % of a main meal (rounding: +2 points,
            // as in the food plan). Only a very high target, which the capped
            // foods cannot fill, reaches the relaxed top-up pass (+5 points).
            const slack = target > 2600 ? 0.05 : 0.02;
            for (const food of meal.foods) {
              expect(food.macros.calories / meal.totals.calories).toBeLessThanOrEqual(
                MEAL_SHARE_CAP + slack,
              );
            }
          }
        }
      }
    },
  );

  it('lands protein close to its target over the plan', () => {
    for (const profile of PROFILES) {
      const plan = generateMealPlan(profile);
      const target = profile.nutritionPlan.proteinG;
      const average = plan.days.reduce((sum, day) => sum + day.totals.proteinG, 0) / 15;
      expect(average / target).toBeGreaterThanOrEqual(0.8);
      for (const day of plan.days) expect(day.totals.proteinG / target).toBeGreaterThanOrEqual(0.6);
    }
  });

  it('drops a snack that cannot reach the minimum and gives its share to the main meals', () => {
    // A very low target leaves no room for a 100 kcal snack on some days.
    const plan = generateMealPlan(input({ nutritionPlan: np(700) }));
    const dropped = plan.days.filter((day) => !day.meals.some((meal) => meal.slot === 'SNACK'));
    for (const day of plan.days) {
      expect(day.totals.calories).toBeGreaterThanOrEqual(700);
      const snack = day.meals.find((meal) => meal.slot === 'SNACK');
      if (snack) expect(snack.totals.calories).toBeGreaterThanOrEqual(SNACK_MIN_KCAL);
    }
    for (const day of dropped) {
      const planned = day.meals.reduce((sum, meal) => sum + meal.targets.calories, 0);
      expect(Math.abs(planned - 700)).toBeLessThanOrEqual(3);
    }
  });

  it('shows amounts people measure, with the plural that agrees (ES and EN)', () => {
    const plan = dominican();
    const lines = plan.days.flatMap((day) =>
      day.meals.flatMap((meal) =>
        meal.foods.map((food) => ({
          es: formatServingAmount(food.serving.amount, food.serving.unit, 'es', (k) => es[k]),
          en: formatServingAmount(food.serving.amount, food.serving.unit, 'en', (k) => en[k]),
        })),
      ),
    );
    for (const line of lines) {
      expect(line.es).not.toMatch(/^0\D/);
      expect(line.es).not.toMatch(/\d\.\d/); // never "1.3 tazas"
      expect(line.es).not.toMatch(/^(1|½) (unidades|tazas|rebanadas)$/);
      expect(line.es).not.toMatch(/^([2-9]|\d{2,})(½)? (unidad|taza|rebanada)$/);
    }
    expect(lines.some((line) => /unidades$/.test(line.es))).toBe(true);
    expect(lines.some((line) => /pieces$/.test(line.en))).toBe(true);
  });
});

describe('allergies and "prefer to avoid" (adaptDish)', () => {
  it('never serves an excluded food, and names what it swapped', () => {
    const plan = dominican({
      excludeAvoidTags: ['shellfish_allergy', 'nut_allergy', 'lactose_sensitive'],
      excludeCatalogKeys: ['food.egg_whole'],
    });
    const blocked = (id: string) =>
      id === 'food.egg_whole' ||
      (byId.get(id)?.avoidFor ?? []).some((tag) =>
        ['shellfish_allergy', 'nut_allergy', 'lactose_sensitive'].includes(tag),
      );
    let swaps = 0;
    for (const day of plan.days) {
      for (const meal of day.meals) {
        for (const food of meal.foods) {
          expect(blocked(food.foodId)).toBe(false);
          if (food.swappedFrom) {
            swaps += 1;
            expect(blocked(food.swappedFrom)).toBe(true);
            expect(meal.adjustments).toEqual(
              expect.arrayContaining([{ from: food.swappedFrom, to: food.foodId }]),
            );
          }
        }
        for (const adjustment of meal.adjustments ?? [])
          expect(blocked(adjustment.from)).toBe(true);
      }
    }
    expect(swaps).toBeGreaterThan(0);
    expect(plan.excludedAvoidTags).toEqual([
      'lactose_sensitive',
      'nut_allergy',
      'shellfish_allergy',
    ]);
    expect(plan.excludedCatalogKeys).toEqual(['food.egg_whole']);
  });

  it('never changes which dish is served — only the ingredient', () => {
    const free = dominican();
    const restricted = dominican({ excludeAvoidTags: ['shellfish_allergy'] });
    const dishes = (plan: MealPlan) => plan.days.map((d) => d.meals.map((m) => m.dishId));
    expect(dishes(restricted)).toEqual(dishes(free));
    const shrimpDish = restricted.days
      .flatMap((d) => d.meals)
      .find((m) => m.dishId === 'arroz_camarones_vegetales');
    expect(shrimpDish?.adjustments).toEqual([{ from: 'food.shrimp', to: 'food.chicken_breast' }]);
    expect(shrimpDish?.foods.find((f) => f.foodId === 'food.chicken_breast')?.swappedFrom).toBe(
      'food.shrimp',
    );
  });

  it('keeps every dish under lactose and low-sodium exclusions, swapping only the ingredient', () => {
    const free = dominican();
    const restricted = dominican({
      excludeAvoidTags: ['lactose_sensitive', 'high_sodium_sensitive'],
    });
    const dishes = (plan: MealPlan) => plan.days.map((d) => d.meals.map((m) => m.dishId));
    expect(dishes(restricted)).toEqual(dishes(free));
    const meals = restricted.days.flatMap((d) => d.meals);
    for (const meal of meals) {
      for (const food of meal.foods) {
        expect(food.foodId).not.toBe('food.queso_blanco');
        expect(food.foodId).not.toBe('food.casabe');
      }
    }
    // meal-rules@1.9.0: 47 meriendas rotate evenly, so look across weeks.
    const casabe = Array.from({ length: 8 }, (_, weekIndex) => weekIndex)
      .flatMap(
        (weekIndex) =>
          dominican({ weekIndex, excludeAvoidTags: ['lactose_sensitive', 'high_sodium_sensitive'] })
            .days,
      )
      .flatMap((d) => d.meals)
      .find((m) => m.dishId === 'casabe_aguacate');
    expect(casabe?.adjustments).toEqual([{ from: 'food.casabe', to: 'food.cassava_cooked' }]);
  });

  it('swaps the green banana for green plantain when it is excluded, keeping the dish', () => {
    const free = dominican();
    const restricted = dominican({ excludeCatalogKeys: ['food.green_banana_raw'] });
    const dishes = (plan: MealPlan) => plan.days.map((d) => d.meals.map((m) => m.dishId));
    expect(dishes(restricted)).toEqual(dishes(free));
    const meal = restricted.days
      .flatMap((d) => d.meals)
      .find((m) => m.dishId === 'guineitos_huevo_cebolla' || m.dishId === 'guineitos_bacalao');
    expect(meal?.adjustments).toEqual([
      { from: 'food.green_banana_raw', to: 'food.plantain_boiled' },
    ]);
  });

  it('records "sin" when an excluded ingredient has no substitute', () => {
    // meal-rules@1.8.0: plans move week to week, so look for the garlic dish
    // across the first weeks rather than in one fixed plan.
    const garlicDish = Array.from({ length: 12 }, (_, weekIndex) => weekIndex)
      .flatMap((weekIndex) => dominican({ excludeCatalogKeys: ['food.garlic'], weekIndex }).days)
      .flatMap((d) => d.meals)
      .find((m) => m.dishId === 'camarones_ajillo_arroz_integral');
    expect(garlicDish?.adjustments).toEqual([{ from: 'food.garlic', to: null }]);
    expect(garlicDish?.foods.map((f) => f.foodId)).not.toContain('food.garlic');
  });

  it('covers every dish in the catalogue across a few seeds', () => {
    const seen = new Set<string>();
    // Other dishes come up one day in four, so it takes more seeds to see them all.
    for (const seed of 'abcdefghijklmnopqrstuvwxyz'.split('')) {
      for (const day of dominican({ seed }).days)
        for (const meal of day.meals) seen.add(meal.dishId as string);
    }
    expect(seen.size).toBe(DOMINICAN_DISHES.length);
  });
});

// meal-rules@1.8.0 (owner report: the meal plan repeats every week).
describe('the plan moves on week to week', () => {
  const WEEKS = [100, 101, 102, 103];
  const SLOTS = ['BREAKFAST', 'LUNCH', 'SNACK', 'DINNER'] as const;
  /** Each week's 7 frozen days, joined in order, as one long sequence. */
  const joinedWeeks = (over: Partial<MealPlanInput>) =>
    WEEKS.flatMap((weekIndex) => generateMealPlan(input({ ...over, weekIndex })).days.slice(0, 7));
  const dishOf = (day: MealPlan['days'][number], slot: string) =>
    day.meals.find((meal) => meal.slot === slot)?.dishId;

  it('gives 4 consecutive weeks different Dominican meals', () => {
    const weeks = WEEKS.map((weekIndex) =>
      JSON.stringify(
        dominican({ weekIndex })
          .days.slice(0, 7)
          .map((day) => day.meals.map((meal) => meal.dishId)),
      ),
    );
    expect(new Set(weeks).size).toBe(WEEKS.length);
  });

  it('gives 4 consecutive weeks different food-based meals too', () => {
    const weeks = WEEKS.map((weekIndex) =>
      JSON.stringify(
        generateFoodMealPlan(input({ country: 'US', weekIndex }))
          .days.slice(0, 7)
          .map((day) => day.meals.map((meal) => meal.foods.map((food) => food.foodId))),
      ),
    );
    expect(new Set(weeks).size).toBe(WEEKS.length);
  });

  it("continues next week where this week's preview ends (day 8 = next week's day 1)", () => {
    for (const country of ['DO', 'US']) {
      const thisWeek = generateMealPlan(input({ country, weekIndex: 101 }));
      const nextWeek = generateMealPlan(input({ country, weekIndex: 102 }));
      const meals = (day: MealPlan['days'][number]) =>
        day.meals.map((meal) => [meal.slot, meal.dishId, meal.foods]);
      for (let index = 0; index < 7; index += 1) {
        expect(meals(nextWeek.days[index])).toEqual(meals(thisWeek.days[index + 7]));
      }
    }
  });

  it.each(PROFILES.map((profile) => [profile.seed, profile.nutritionPlan.calories, profile]))(
    'never serves a main-meal dish twice in any 7 days, across week boundaries (%s, %i kcal)',
    (_seed, _kcal, profile) => {
      const days = joinedWeeks(profile as MealPlanInput);
      for (const slot of ['BREAKFAST', 'LUNCH', 'DINNER'] as const) {
        // These slots have 6+ everyday and 2+ other dishes: room for no repeat.
        expect(dishesForSlot(slot).filter((dish) => dish.everyday).length).toBeGreaterThanOrEqual(
          6,
        );
        for (let start = 0; start + 7 <= days.length; start += 1) {
          const window = days.slice(start, start + 7).map((day) => dishOf(day, slot));
          expect(new Set(window).size).toBe(7);
        }
      }
    },
  );

  it.each(PROFILES.map((profile) => [profile.seed, profile.nutritionPlan.calories, profile]))(
    'never serves a merienda twice in any 7 days, across week boundaries (%s, %i kcal)',
    (_seed, _kcal, profile) => {
      // meal-rules@1.9.0: every merienda is everyday, so the slot rotates
      // evenly with no 3-of-4 split.
      expect(dishesForSlot('SNACK').every((dish) => dish.everyday)).toBe(true);
      const days = joinedWeeks(profile as MealPlanInput);
      for (let start = 0; start + 7 <= days.length; start += 1) {
        const window = days.slice(start, start + 7).map((day) => dishOf(day, 'SNACK'));
        expect(new Set(window).size).toBe(7);
      }
    },
  );

  it.each(PROFILES.map((profile) => [profile.seed, profile.nutritionPlan.calories, profile]))(
    'serves every merienda once before any comes back (%s, %i kcal)',
    (_seed, _kcal, profile) => {
      const meriendas = dishesForSlot('SNACK').map((dish) => dish.id);
      expect(meriendas.length).toBeGreaterThanOrEqual(47);
      // Enough whole weeks to cover one full turn of the rotation.
      const weeks = Math.ceil(meriendas.length / 7);
      const days = Array.from({ length: weeks }, (_, offset) => 100 + offset).flatMap((weekIndex) =>
        generateMealPlan(input({ ...(profile as MealPlanInput), weekIndex })).days.slice(0, 7),
      );
      const turn = days.slice(0, meriendas.length).map((day) => dishOf(day, 'SNACK'));
      expect(new Set(turn).size).toBe(meriendas.length);
      expect([...new Set(turn)].sort()).toEqual([...meriendas].sort());
    },
  );

  it.each(PROFILES.map((profile) => [profile.seed, profile.nutritionPlan.calories, profile]))(
    'keeps everyday dishes on at least 5 of every 7 days of each main meal (%s, %i kcal)',
    (_seed, _kcal, profile) => {
      const everyday = new Set(DOMINICAN_DISHES.filter((d) => d.everyday).map((d) => d.id));
      const days = joinedWeeks(profile as MealPlanInput);
      for (const slot of ['BREAKFAST', 'LUNCH', 'DINNER'] as const) {
        for (let start = 0; start + 7 <= days.length; start += 1) {
          const served = days
            .slice(start, start + 7)
            .filter((day) => everyday.has(dishOf(day, slot) as string)).length;
          expect(served).toBeGreaterThanOrEqual(5);
        }
      }
    },
  );

  it.each(PROFILES.map((profile) => [profile.seed, profile.nutritionPlan.calories, profile]))(
    'keeps every day at or just above target, with its protein, in every week (%s, %i kcal)',
    (_seed, _kcal, profile) => {
      const p = profile as MealPlanInput;
      const target = p.nutritionPlan.calories;
      for (const day of joinedWeeks(p)) {
        expect(day.totals.calories).toBeGreaterThanOrEqual(target);
        expect(day.totals.calories).toBeLessThanOrEqual(Math.ceil(target * DAY_KCAL_CEILING));
        expect(day.totals.proteinG / p.nutritionPlan.proteinG).toBeGreaterThanOrEqual(0.6);
        for (const meal of day.meals) {
          if (meal.slot === 'SNACK')
            expect(meal.totals.calories).toBeGreaterThanOrEqual(SNACK_MIN_KCAL);
        }
      }
    },
  );

  it('never changes which dish is served in any week — only the ingredient', () => {
    for (const weekIndex of WEEKS) {
      const free = dominican({ weekIndex });
      const restricted = dominican({
        weekIndex,
        excludeAvoidTags: ['shellfish_allergy', 'lactose_sensitive'],
      });
      const dishes = (plan: MealPlan) => plan.days.map((d) => d.meals.map((m) => m.dishId));
      expect(dishes(restricted)).toEqual(dishes(free));
      for (const food of restricted.days.flatMap((d) => d.meals).flatMap((m) => m.foods)) {
        expect(food.foodId).not.toBe('food.queso_blanco');
        expect(food.foodId).not.toBe('food.shrimp');
      }
    }
  });

  it('keeps the restricted and unrestricted food plans aligned day by day in any week', () => {
    for (const weekIndex of WEEKS) {
      const free = generateFoodMealPlan(input({ country: 'US', weekIndex }));
      const restricted = generateFoodMealPlan(
        input({ country: 'US', weekIndex, excludeAvoidTags: ['lactose_sensitive'] }),
      );
      expect(restricted.days.map((day) => day.day)).toEqual(free.days.map((day) => day.day));
      expect(restricted.days).toHaveLength(15);
    }
  });

  it('builds every week under heavy exclusions without serving them or repeating day to day', () => {
    const excluded = {
      excludeAvoidTags: [
        'lactose_sensitive',
        'nut_allergy',
        'shellfish_allergy',
        'gluten_sensitive',
      ] as const,
      excludeCatalogKeys: ['food.egg_whole', 'food.banana', 'food.casabe'],
    };
    const days = joinedWeeks({
      excludeAvoidTags: [...excluded.excludeAvoidTags],
      excludeCatalogKeys: excluded.excludeCatalogKeys,
    });
    expect(days).toHaveLength(WEEKS.length * 7);
    for (const slot of SLOTS) {
      for (let index = 1; index < days.length; index += 1) {
        expect(dishOf(days[index], slot)).not.toBe(dishOf(days[index - 1], slot));
      }
    }
    for (const food of days.flatMap((day) => day.meals).flatMap((meal) => meal.foods)) {
      expect(excluded.excludeCatalogKeys).not.toContain(food.foodId);
      expect(byId.get(food.foodId)?.avoidFor ?? []).toEqual(
        expect.not.arrayContaining([...excluded.excludeAvoidTags]),
      );
    }
  });

  it('covers every dish, new ones included, over a few months of weeks', () => {
    const seen = new Set<string>();
    for (let weekIndex = 0; weekIndex < 26; weekIndex += 1) {
      for (const day of dominican({ weekIndex }).days.slice(0, 7))
        for (const meal of day.meals) seen.add(meal.dishId as string);
    }
    expect([...DOMINICAN_DISHES.map((dish) => dish.id)].filter((id) => !seen.has(id))).toEqual([]);
  });
});
