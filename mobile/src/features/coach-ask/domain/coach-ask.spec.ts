import type { DishOption } from './remaining';
import { answerRemaining, COACH_ASK_REMAINING_RULE_VERSION } from './remaining';
import { answerSkipMeal, answerSkipWorkout, COACH_ASK_SKIP_RULE_VERSION } from './skip';

const dish = (dishId: string, calories: number, proteinG = 20): DishOption => ({
  dishId,
  dishNameKey: `nutrition.dish.${dishId}`,
  foods: [],
  totals: { calories, proteinG, carbsG: 0, fatG: 0 },
});

describe('¿Qué como con las kcal que me quedan? (coach-ask-remaining@1.0.0)', () => {
  it('is versioned', () => {
    expect(COACH_ASK_REMAINING_RULE_VERSION).toBe('coach-ask-remaining@1.0.0');
  });

  it('offers up to three dishes that fit the next meal, closest first, then richest in protein', () => {
    const answer = answerRemaining({
      remainingCalories: 1200,
      next: { slot: 'LUNCH', budgetCalories: 600 },
      dishes: [
        dish('a', 700), // over the budget: never offered
        dish('b', 580, 20),
        dish('c', 580, 35),
        dish('d', 450),
        dish('e', 290), // under half the budget
        dish('f', 600),
      ],
    });
    expect(answer).toMatchObject({ kind: 'options', slot: 'LUNCH', budgetCalories: 600 });
    expect(answer.kind === 'options' && answer.options.map((o) => o.dishId)).toEqual([
      'f',
      'c',
      'b',
    ]);
  });

  it('never offers more than what is left of the day', () => {
    const answer = answerRemaining({
      remainingCalories: 400,
      next: { slot: 'DINNER', budgetCalories: 650 },
      dishes: [dish('a', 600), dish('b', 380)],
    });
    expect(answer).toMatchObject({ budgetCalories: 400 });
    expect(answer.kind === 'options' && answer.options.map((o) => o.dishId)).toEqual(['b']);
  });

  it('says the day is covered at or over the target', () => {
    expect(answerRemaining({ remainingCalories: -40, next: null, dishes: [] })).toEqual({
      kind: 'covered',
      remainingCalories: -40,
    });
  });

  it('says no planned meal is left', () => {
    expect(answerRemaining({ remainingCalories: 300, next: null, dishes: [] })).toEqual({
      kind: 'noOpenMeal',
      remainingCalories: 300,
    });
  });

  it('answers with the plan’s own meal when no dish fits', () => {
    const answer = answerRemaining({
      remainingCalories: 900,
      next: { slot: 'SNACK', budgetCalories: 150 },
      dishes: [dish('a', 400)],
    });
    expect(answer).toMatchObject({ kind: 'options', options: [] });
  });
});

describe('Me salté una comida / un entreno (coach-ask-skip@1.0.0)', () => {
  it('is versioned', () => {
    expect(COACH_ASK_SKIP_RULE_VERSION).toBe('coach-ask-skip@1.0.0');
  });

  it('shows the other meals after skipping and the day total', () => {
    expect(
      answerSkipMeal({
        slot: 'SNACK',
        consumedCalories: 600,
        othersAfterSkip: [{ slot: 'DINNER', calories: 900 }],
        floorCalories: 1400,
      }),
    ).toEqual({
      slot: 'SNACK',
      others: [{ slot: 'DINNER', calories: 900 }],
      dayCalories: 1500,
      belowFloor: false,
      lastMeal: false,
    });
  });

  it('warns when the day would end below the safe minimum', () => {
    const answer = answerSkipMeal({
      slot: 'DINNER',
      consumedCalories: 900,
      othersAfterSkip: [],
      floorCalories: 1400,
    });
    expect(answer).toMatchObject({ belowFloor: true, lastMeal: true, dayCalories: 900 });
  });

  it('a workout: done, moved (today or later), still ahead, or no room left', () => {
    const moves = [{ sessionKey: 's1', from: '2026-11-23', to: '2026-11-26' }];
    const base = { today: '2026-11-26', done: false, moves };
    expect(answerSkipWorkout({ ...base, date: '2026-11-23', done: true })).toEqual({
      kind: 'done',
    });
    expect(answerSkipWorkout({ ...base, date: '2026-11-23' })).toEqual({
      kind: 'moved',
      to: '2026-11-26',
      today: true,
    });
    expect(answerSkipWorkout({ ...base, date: '2026-11-27' })).toEqual({ kind: 'ahead' });
    expect(answerSkipWorkout({ ...base, date: '2026-11-25' })).toEqual({ kind: 'noRoom' });
  });
});
