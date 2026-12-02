import type { DishOption } from './remaining';
import { answerSwap, COACH_ASK_SWAP_RULE_VERSION } from './swap';

const dish = (dishId: string, calories: number, proteinG: number): DishOption => ({
  dishId,
  dishNameKey: `nutrition.dish.${dishId}`,
  foods: [],
  totals: { calories, proteinG, carbsG: 0, fatG: 0 },
});

describe('Cambia este plato (coach-ask-swap@1.0.0)', () => {
  it('is versioned', () => {
    expect(COACH_ASK_SWAP_RULE_VERSION).toBe('coach-ask-swap@1.0.0');
  });

  it('offers dishes within ±10 % of the kcal with at least 80 % of the protein, closest first', () => {
    const answer = answerSwap({
      slot: 'LUNCH',
      current: { dishId: 'plan', totals: { calories: 600, proteinG: 40, carbsG: 0, fatG: 0 } },
      dishes: [
        dish('plan', 600, 40), // the planned dish itself: never offered
        dish('a', 660, 40), // +10 %: in
        dish('b', 661, 40), // over +10 %
        dish('c', 590, 31), // under 80 % protein
        dish('d', 590, 32), // 80 %: in
        dish('e', 540, 50), // −10 %: in
        dish('f', 610, 45),
      ],
    });
    expect(answer.currentCalories).toBe(600);
    // "a" and "e" are both 60 kcal away: the richer in protein ("e") goes first.
    expect(answer.options.map((o) => o.dishId)).toEqual(['f', 'd', 'e']);
  });

  it('has nothing to offer when no dish is equivalent', () => {
    const answer = answerSwap({
      slot: 'SNACK',
      current: { totals: { calories: 150, proteinG: 5, carbsG: 0, fatG: 0 } },
      dishes: [dish('a', 400, 20)],
    });
    expect(answer.options).toEqual([]);
  });
});
