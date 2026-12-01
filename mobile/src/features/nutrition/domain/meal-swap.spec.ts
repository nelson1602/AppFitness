import type { LighterDish } from './meal-rebalance';
import { applyMealSwaps } from './meal-swap';

const dish: LighterDish = {
  dishId: 'moro_guandules_pollo',
  dishNameKey: 'nutrition.dish.moro_guandules_pollo',
  foods: [],
  totals: { calories: 610, proteinG: 30, carbsG: 70, fatG: 15 },
};

const meals = [
  {
    slot: 'LUNCH' as const,
    dishId: 'moro_habichuelas_pechuga',
    foods: [],
    totals: { calories: 640, proteinG: 32, carbsG: 70, fatG: 18 },
  },
  {
    slot: 'DINNER' as const,
    foods: [],
    totals: { calories: 500, proteinG: 30, carbsG: 50, fatG: 15 },
  },
];

// ADR-P053 slice 2: an overlay on the saved plan, never a write to it.
describe('today’s dish swaps', () => {
  it('replaces a swapped meal with the dish, and leaves the others', () => {
    const out = applyMealSwaps(meals, { LUNCH: dish.dishId }, (_slot, id) =>
      id === dish.dishId ? dish : undefined,
    );
    expect(out[0]).toMatchObject({
      slot: 'LUNCH',
      dishId: dish.dishId,
      totals: dish.totals,
      swapped: true,
    });
    expect(out[1]).toBe(meals[1]);
    expect(meals[0].dishId).toBe('moro_habichuelas_pechuga');
  });

  it('ignores a swap whose dish is no longer offered (an exclusion added since)', () => {
    const out = applyMealSwaps(meals, { LUNCH: 'gone' }, () => undefined);
    expect(out[0]).toBe(meals[0]);
  });
});
