import { fireEvent, render, screen, within } from '@testing-library/react-native';

import { coachChangeText } from '@/features/weekly-plan/presentation/realtime-copy';

import { scaleFood, sumMacros } from '../application/meal-portions';
import { getById } from '../application/food-catalog.service';
import { rebalanceToday } from '../application/meal-rebalance.service';
import type { MealMacros, MealSlot } from '../domain/meal-plan';
import {
  GALLETA_DE_SODA,
  OWNER_DAY,
  OWNER_DAY_PROTEIN_G,
  OWNER_DAY_TARGET_KCAL,
} from '../domain/meal-rebalance.owner-day.fixture';
import { MealPlanPanel, type PlanMeal, type ViewDay } from './meal-plan-day';
import { withRebalance } from './use-nutrition-plan-view';
import { rebalanceCoachChange, type TodayRebalance } from './use-today-rebalance';

let mockLanguage: 'en' | 'es' = 'es';

jest.mock('@/shared/localization', () => {
  const { en } = jest.requireActual('@/shared/localization/resources/en') as {
    en: Record<string, string>;
  };
  const { es } = jest.requireActual('@/shared/localization/resources/es') as {
    es: Record<string, string>;
  };
  const format = jest.requireActual('@/shared/localization/format');
  return {
    formatNumber: (value: number, language: 'en' | 'es') =>
      new Intl.NumberFormat(language === 'es' ? 'es' : 'en-US').format(value),
    formatQuantity: format.formatQuantity,
    formatKcal: format.formatKcal,
    formatKcalQuantity: format.formatKcalQuantity,
    formatDate: format.formatDate,
    interpolate: format.interpolate,
    useLocalization: () => ({
      language: mockLanguage,
      t: (key: string) => (mockLanguage === 'es' ? es[key] : en[key]) ?? key,
    }),
  };
});

const TODAY = '2026-11-11';

function meal(slot: MealSlot, lines: [string, number][], dishId?: string): PlanMeal {
  const foods = lines.map(([key, servings]) => scaleFood(getById(`food.${key}`)!, servings));
  return { slot, ...(dishId ? { dishId } : {}), foods, totals: sumMacros(foods) };
}

const MEALS = [
  meal('BREAKFAST', [
    ['egg_whole', 2],
    ['plantain_boiled', 2],
    ['avocado_half', 1],
  ]),
  meal('LUNCH', [
    ['white_rice', 2],
    ['chicken_breast', 2],
    ['black_beans', 1],
    ['avocado_half', 1],
  ]),
  meal(
    'SNACK',
    [
      ['casabe', 1],
      ['avocado_half', 1],
    ],
    'casabe_aguacate',
  ),
  meal('DINNER', [
    ['cassava_cooked', 2],
    ['cod', 2],
    ['avocado_half', 1],
  ]),
];

const DAY: ViewDay = {
  index: 3,
  date: TODAY,
  preview: false,
  isToday: true,
  isFuture: false,
  meals: MEALS,
  targets: { calories: 2430, proteinG: 150, carbsG: 300, fatG: 70 },
  totals: sumMacros(MEALS.flatMap((m) => m.foods)),
  safetyFloorApplied: false,
};

/** The owner repro: three meals eaten (2.108) + Galleta de Soda (403). */
function repro(skipped: MealSlot[] = []): TodayRebalance {
  return {
    date: TODAY,
    carryOver: null,
    rebalance: rebalanceToday({
      meals: MEALS,
      closedSlots: new Set<MealSlot>(['BREAKFAST', 'LUNCH', 'DINNER', ...skipped]),
      targetCalories: 2430,
      proteinTargetG: 150,
      consumed: { calories: 2511, proteinG: 120, carbsG: 250, fatG: 80 },
      country: 'DO',
      preferences: [],
    }),
    trigger: {
      id: 'galleta',
      mealType: 'SNACK',
      foodId: 'x',
      catalogKey: null,
      name: 'Galleta de Soda',
      servingCount: 1,
      serving: { amount: 100, unit: 'g' },
      consumed: { calories: 403, proteinG: 9, carbsG: 70, fatG: 10, fiberG: null },
      syncState: 'pending',
      planned: false,
      loggedAt: '2026-11-11T19:30:00.000Z',
    },
    skipped,
    eaten: {},
  };
}

const eaten = (slot: MealSlot) => slot !== 'SNACK';

/**
 * v11-A: this day plans more than 2.430, so today's Merienda is first fitted
 * to the target; 'antes' quotes that, not the saved week.
 */
const TODAYS_SNACK_KCAL = rebalanceToday({
  meals: MEALS,
  closedSlots: new Set<MealSlot>(),
  targetCalories: 2430,
  proteinTargetG: 150,
  consumed: { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
  country: 'DO',
  preferences: [],
}).meals.find((m) => m.slot === 'SNACK')!.totals.calories;

describe('rebalance on screen (ADR-P040 v10-B)', () => {
  beforeEach(() => {
    mockLanguage = 'es';
  });

  it('the repro: the pending Merienda changes at once and the day plans 2.430, not 2.511', () => {
    const [today] = withRebalance([DAY], repro());
    expect(today.totals.calories).toBe(2430);
    expect(today.rebalance).toEqual({
      status: 'covered',
      consumedCalories: 2511,
      targetCalories: 2430,
      unplacedCalories: 0,
    });
    const snack = today.meals.find((m) => m.slot === 'SNACK')!;
    expect(snack.rebalance?.status).toBe('covered');
    // Eaten meals are untouched.
    expect(today.meals.find((m) => m.slot === 'LUNCH')).toEqual(MEALS[1]);
  });

  it('shows "Ya cubriste…" with a light option and "Omitir" on the Merienda', async () => {
    const [today] = withRebalance([DAY], repro());
    const onLight = jest.fn();
    const onSkip = jest.fn();
    await render(
      <MealPlanPanel
        day={today}
        isDone={eaten}
        onEaten={jest.fn()}
        onLightOption={onLight}
        onSkip={onSkip}
      />,
    );

    expect(screen.getByTestId('plan-rebalance-day')).toHaveTextContent(
      'Llevas 2511 de 2430 kcal. Ya cubriste tus calorías de hoy.'.replace(/\d{4}/g, (n) =>
        new Intl.NumberFormat('es').format(Number(n)),
      ),
    );
    const covered = screen.getByTestId('plan-covered-3-SNACK');
    expect(within(covered).getByText('Ya cubriste tus calorías de hoy')).toBeOnTheScreen();
    // No "Lo comí" on a covered meal: the light option or skipping it.
    expect(screen.queryByTestId('plan-ate-3-SNACK')).toBeNull();
    await fireEvent.press(screen.getByTestId('plan-light-3-SNACK'));
    expect(onLight).toHaveBeenCalledWith('SNACK');
    await fireEvent.press(screen.getByTestId('plan-skip-3-SNACK'));
    expect(onSkip).toHaveBeenCalledWith('SNACK');
    expect(screen.queryByText(/médic|medical/i)).toBeNull();
  });

  it('marks a skipped meal "Omitida hoy" and offers nothing more on it', async () => {
    const [today] = withRebalance([DAY], repro(['SNACK']));
    await render(<MealPlanPanel day={today} isDone={eaten} onEaten={jest.fn()} />);
    expect(screen.getByTestId('plan-skipped-3-SNACK')).toHaveTextContent('Omitida hoy');
    expect(screen.queryByTestId('plan-covered-3-SNACK')).toBeNull();
    // Without an undo handler (read-only, another day) there is no "Deshacer".
    expect(screen.queryByTestId('plan-unskip-3-SNACK')).toBeNull();
  });

  // FEATURE-032: "Deshacer" reopens a skipped meal today; the rebalance includes it again.
  it('offers "Deshacer" on a meal skipped today, and only on it', async () => {
    const onUnskip = jest.fn();
    const [today] = withRebalance([DAY], repro(['SNACK']));
    await render(
      <MealPlanPanel day={today} isDone={eaten} onEaten={jest.fn()} onUnskip={onUnskip} />,
    );
    const undo = screen.getByTestId('plan-unskip-3-SNACK');
    expect(undo).toHaveTextContent('Deshacer');
    expect(undo).toHaveProp(
      'accessibilityLabel',
      'Deshacer omitir Merienda: vuelve a quedar pendiente',
    );
    await fireEvent.press(undo);
    expect(onUnskip).toHaveBeenCalledWith('SNACK');
    expect(screen.queryByTestId('plan-unskip-3-LUNCH')).toBeNull();

    // Reopened, the meal is back in the day's rebalance and offers "Omitir" again.
    const [reopened] = withRebalance([DAY], repro());
    await render(
      <MealPlanPanel
        day={reopened}
        isDone={eaten}
        onEaten={jest.fn()}
        onSkip={jest.fn()}
        onUnskip={onUnskip}
      />,
    );
    expect(screen.queryByTestId('plan-skipped-3-SNACK')).toBeNull();
    expect(screen.queryByTestId('plan-unskip-3-SNACK')).toBeNull();
    expect(screen.getByTestId('plan-skip-3-SNACK')).toBeOnTheScreen();
  });

  it.each([
    ['covered', [] as MealSlot[]],
    ['skipped', ['SNACK'] as MealSlot[]],
  ])(
    'a %s meal shows its plan kcal struck through as "antes", never as a suggestion',
    async (_state, skipped) => {
      const [today] = withRebalance([DAY], repro(skipped));
      const planKcal = new Intl.NumberFormat('es').format(TODAYS_SNACK_KCAL);
      await render(
        <MealPlanPanel
          day={today}
          isDone={eaten}
          onEaten={jest.fn()}
          onLightOption={jest.fn()}
          onSkip={jest.fn()}
        />,
      );

      const before = screen.getByTestId('plan-before-3-SNACK');
      expect(before).toHaveTextContent(`antes ${planKcal} kcal`);
      const struck = within(before).getByText(`${planKcal} kcal`);
      expect(struck).toHaveStyle({ textDecorationLine: 'line-through' });
      // The plan kcal never stands alone on the meal row any more.
      expect(screen.getByTestId('plan-meal-toggle-3-SNACK')).toHaveTextContent(
        new RegExp(`aguacateantes ${planKcal} kcal · `),
      );
      // An open meal keeps its kcal plain.
      expect(screen.queryByTestId('plan-before-3-LUNCH')).toBeNull();
      if (skipped.length === 0) {
        // The light option and Omitir stay.
        expect(screen.getByTestId('plan-light-3-SNACK')).toBeOnTheScreen();
        expect(screen.getByTestId('plan-skip-3-SNACK')).toBeOnTheScreen();
      }
    },
  );

  it('says "was" in English', async () => {
    mockLanguage = 'en';
    const [today] = withRebalance([DAY], repro());
    await render(<MealPlanPanel day={today} isDone={eaten} onEaten={jest.fn()} />);
    expect(screen.getByTestId('plan-before-3-SNACK')).toHaveTextContent(
      `was ${new Intl.NumberFormat('en-US').format(TODAYS_SNACK_KCAL)} kcal`,
    );
  });

  it('labels a re-portioned meal with what it was before', async () => {
    const adjusted: TodayRebalance = {
      ...repro(),
      rebalance: rebalanceToday({
        meals: MEALS,
        closedSlots: new Set<MealSlot>(['BREAKFAST']),
        targetCalories: 2430,
        proteinTargetG: 150,
        consumed: { calories: MEALS[0].totals.calories + 403, proteinG: 30, carbsG: 0, fatG: 0 },
        country: 'DO',
        preferences: [],
      }),
    };
    const [today] = withRebalance([DAY], adjusted);
    await render(
      <MealPlanPanel day={today} isDone={(slot) => slot === 'BREAKFAST'} onEaten={jest.fn()} />,
    );
    expect(screen.getByTestId('plan-rebalance-3-LUNCH')).toHaveTextContent(
      /^Ajustada por el iCoach · antes /,
    );
    expect(screen.getByTestId('plan-rebalance-day')).toHaveTextContent(
      /El iCoach ajustó tus comidas pendientes\.$/,
    );
  });

  it('shows an eaten meal with the portions "Lo comí" logged, not the planned ones', () => {
    const logged = {
      foods: MEALS[1].foods.slice(0, 2),
      totals: { calories: 632, proteinG: 40, carbsG: 60, fatG: 20 },
    };
    const [today] = withRebalance([DAY], { ...repro(), eaten: { LUNCH: logged } });
    const lunch = today.meals.find((m) => m.slot === 'LUNCH')!;
    expect(lunch.totals.calories).toBe(632);
    expect(lunch.foods).toBe(logged.foods);
    expect(lunch.rebalance).toBeUndefined();
  });

  it('leaves other days alone', () => {
    const tomorrow = { ...DAY, index: 4, date: '2026-11-12', isToday: false, isFuture: true };
    const [, next] = withRebalance([DAY, tomorrow], repro());
    expect(next).toBe(tomorrow);
  });

  it('explains the change on Inicio in one sentence, ES and EN', () => {
    const change = rebalanceCoachChange(repro());
    expect(change).toMatchObject({ kind: 'mealsRebalanced', meals: ['SNACK'], covered: true });
    const es = jest.requireActual('@/shared/localization/resources/es').es as Record<
      string,
      string
    >;
    const en = jest.requireActual('@/shared/localization/resources/en').en as Record<
      string,
      string
    >;
    expect(coachChangeText(change!, (key) => es[key] ?? key, 'es')).toBe(
      // v11-B item c: the logged name is shown in sentence case.
      'Con Galleta de soda ya cubriste tus calorías de hoy; tu merienda queda ligera u opcional.',
    );
    expect(coachChangeText(change!, (key) => en[key] ?? key, 'en')).toBe(
      "With the Galleta de soda you've covered today's calories; your snack is now light or optional.",
    );
    expect(rebalanceCoachChange(null)).toBeNull();
  });
});

describe('v11-A on screen: the owner day (target 2.711)', () => {
  const ownerDay: ViewDay = {
    ...DAY,
    meals: OWNER_DAY,
    targets: {
      calories: OWNER_DAY_TARGET_KCAL,
      proteinG: OWNER_DAY_PROTEIN_G,
      carbsG: 381,
      fatG: 75,
    },
    totals: sumMacros(OWNER_DAY.flatMap((m) => m.foods)),
  };
  const ownerToday = (consumed: MealMacros): TodayRebalance => ({
    ...repro(),
    trigger: consumed.calories > 0 ? repro().trigger : null,
    rebalance: rebalanceToday({
      meals: OWNER_DAY,
      closedSlots: new Set<MealSlot>(),
      targetCalories: OWNER_DAY_TARGET_KCAL,
      proteinTargetG: OWNER_DAY_PROTEIN_G,
      consumed,
      country: 'DO',
      preferences: [],
    }),
  });
  const es = (n: number) => new Intl.NumberFormat('es').format(n);

  beforeEach(() => {
    mockLanguage = 'es';
  });

  it('nothing logged: the meals are portioned to 2.711 with no "Ajustada" label', async () => {
    const [today] = withRebalance(
      [ownerDay],
      ownerToday({ calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }),
    );
    expect(today.totals.calories).toBe(2655);
    expect(today.meals.map((m) => [m.totals.calories, m.fitted, m.rebalance])).toEqual([
      [739, true, undefined],
      [851, true, undefined],
      [357, true, undefined],
      [708, true, undefined],
    ]);
    await render(<MealPlanPanel day={today} isDone={() => false} onEaten={jest.fn()} />);
    expect(screen.queryByText(/Ajustada por el iCoach/)).toBeNull();
    expect(screen.queryByTestId('plan-rebalance-day')).toBeNull();
  });

  it('after Galleta de Soda: "Ajustada · antes" quotes today’s plan and the day never passes 2.711', async () => {
    const [today] = withRebalance([ownerDay], ownerToday(GALLETA_DE_SODA));
    expect(today.totals.calories).toBe(403 + 642 + 702 + 281 + 612);
    expect(today.totals.calories).toBeLessThanOrEqual(OWNER_DAY_TARGET_KCAL);
    await render(<MealPlanPanel day={today} isDone={() => false} onEaten={jest.fn()} />);
    expect(screen.getByTestId('plan-rebalance-3-BREAKFAST')).toHaveTextContent(
      `Ajustada por el iCoach · antes ${es(739)} kcal`,
    );
    expect(screen.getByTestId('plan-rebalance-3-SNACK')).toHaveTextContent(
      `Ajustada por el iCoach · antes ${es(357)} kcal`,
    );
  });
});

describe('v11-B on screen: the carry-over sentence in the day header', () => {
  beforeEach(() => {
    mockLanguage = 'es';
  });

  it("today's header says what yesterday was and what the iCoach does today", async () => {
    const [today, other] = withRebalance([DAY, { ...DAY, index: 4, date: '2026-11-14' }], {
      ...repro(),
      date: DAY.date as string,
      carryOver: {
        carryOver: {
          ruleVersion: 'carry-over@1.1.0',
          adjustment: -189,
          yesterday: { date: '2026-11-12', consumed: 2900, target: 2711 },
          remaining: 0,
          cardio: [],
        },
        cardioMinutesToday: 0,
      },
    });
    expect(other.carryOver).toBeUndefined();
    await render(<MealPlanPanel day={today} isDone={() => false} onEaten={jest.fn()} />);
    expect(screen.getByTestId('plan-carry-over')).toHaveTextContent(
      /^Ayer llegaste a .+ de .+ kcal\. Hoy el iCoach reparte 189 kcal menos entre tus comidas\.$/,
    );
  });

  it('no sentence without a carry-over', async () => {
    const [today] = withRebalance([DAY], { ...repro(), date: DAY.date as string });
    await render(<MealPlanPanel day={today} isDone={() => false} onEaten={jest.fn()} />);
    expect(screen.queryByTestId('plan-carry-over')).toBeNull();
  });
});

describe('BUG-056 on screen: food logged off the plan closes its meal ("Registrado")', () => {
  beforeEach(() => {
    mockLanguage = 'es';
  });

  const BREAKFAST_KCAL = MEALS[0].totals.calories;

  /** Today with `slots` closed and `calories` logged (the rebalance input). */
  function today(closed: MealSlot[], calories: number, skipped: MealSlot[] = []): TodayRebalance {
    return {
      ...repro(skipped),
      rebalance: rebalanceToday({
        meals: MEALS,
        closedSlots: new Set<MealSlot>([...closed, ...skipped]),
        targetCalories: 2430,
        proteinTargetG: 150,
        consumed: { calories, proteinG: 20, carbsG: 60, fatG: 20 },
        country: 'DO',
        preferences: [],
      }),
    };
  }

  it('a different breakfast shows "Registrado" instead of "Lo comí", and only Desayuno', async () => {
    const [day] = withRebalance([DAY], today(['BREAKFAST'], BREAKFAST_KCAL + 300));
    await render(
      <MealPlanPanel
        day={day}
        isDone={() => false}
        isLogged={(slot) => slot === 'BREAKFAST'}
        onEaten={jest.fn()}
        onSkip={jest.fn()}
      />,
    );
    const badge = screen.getByTestId('plan-logged-3-BREAKFAST');
    expect(badge).toHaveTextContent('Registrado');
    expect(badge).toHaveProp('accessibilityLabel', 'Desayuno: registrado fuera del plan');
    expect(screen.queryByTestId('plan-ate-3-BREAKFAST')).toBeNull();
    expect(screen.queryByTestId('plan-rebalance-3-BREAKFAST')).toBeNull();
    // The other meals stay open: "Lo comí" and a rebalance line.
    for (const slot of ['LUNCH', 'SNACK', 'DINNER'] as const) {
      expect(screen.getByTestId(`plan-ate-3-${slot}`)).toBeOnTheScreen();
      expect(screen.queryByTestId(`plan-logged-3-${slot}`)).toBeNull();
    }
    expect(screen.getByTestId('plan-rebalance-3-LUNCH')).toBeOnTheScreen();
  });

  it('deleting the food reopens Desayuno: "Lo comí" again, no rebalance', async () => {
    const [day] = withRebalance([DAY], today([], 0));
    await render(
      <MealPlanPanel day={day} isDone={() => false} isLogged={() => false} onEaten={jest.fn()} />,
    );
    expect(screen.getByTestId('plan-ate-3-BREAKFAST')).toBeOnTheScreen();
    expect(screen.queryByTestId('plan-logged-3-BREAKFAST')).toBeNull();
    expect(screen.queryByTestId('plan-rebalance-day')).toBeNull();
  });

  it('"Comido" wins over "Registrado"; "Registrado" wins over "Omitida hoy"', async () => {
    const [day] = withRebalance([DAY], today(['BREAKFAST'], 2000, ['SNACK']));
    await render(
      <MealPlanPanel
        day={day}
        isDone={(slot) => slot === 'BREAKFAST'}
        isLogged={(slot) => slot === 'BREAKFAST' || slot === 'SNACK'}
        onEaten={jest.fn()}
      />,
    );
    expect(screen.getByTestId('plan-eaten-3-BREAKFAST')).toBeOnTheScreen();
    expect(screen.queryByTestId('plan-logged-3-BREAKFAST')).toBeNull();
    expect(screen.getByTestId('plan-logged-3-SNACK')).toBeOnTheScreen();
    expect(screen.queryByTestId('plan-skipped-3-SNACK')).toBeNull();
    expect(screen.queryByTestId('plan-before-3-SNACK')).toBeNull();
  });

  it('a past day shows "Registrado" too and offers no "Lo comí" there', async () => {
    const past: ViewDay = { ...DAY, index: 2, date: '2026-11-10', isToday: false };
    await render(
      <MealPlanPanel
        day={past}
        isDone={() => false}
        isLogged={(slot) => slot === 'LUNCH'}
        onEaten={jest.fn()}
      />,
    );
    expect(screen.getByTestId('plan-logged-2-LUNCH')).toBeOnTheScreen();
    expect(screen.queryByTestId('plan-ate-2-LUNCH')).toBeNull();
    expect(screen.getByTestId('plan-ate-2-DINNER')).toBeOnTheScreen();
  });

  it('says "Logged" in English', async () => {
    mockLanguage = 'en';
    const [day] = withRebalance([DAY], today(['BREAKFAST'], BREAKFAST_KCAL));
    await render(
      <MealPlanPanel
        day={day}
        isDone={() => false}
        isLogged={(slot) => slot === 'BREAKFAST'}
        onEaten={jest.fn()}
      />,
    );
    expect(screen.getByTestId('plan-logged-3-BREAKFAST')).toHaveTextContent('Logged');
    expect(screen.getByTestId('plan-logged-3-BREAKFAST')).toHaveProp(
      'accessibilityLabel',
      'Breakfast: logged outside the plan',
    );
  });
});

// Addendum BUG-060: dinner skipped, breakfast and lunch eaten — the snack is
// held at its ceiling and the day says what does not fit today.
describe('a meal held at its ceiling (meal-rebalance@1.4.0)', () => {
  const ate = MEALS[0].totals.calories + MEALS[1].totals.calories;
  const dinnerSkipped = (): TodayRebalance => ({
    date: TODAY,
    carryOver: null,
    rebalance: rebalanceToday({
      meals: MEALS,
      closedSlots: new Set<MealSlot>(['BREAKFAST', 'LUNCH', 'DINNER']),
      targetCalories: 2430,
      proteinTargetG: 150,
      consumed: { calories: ate, proteinG: 70, carbsG: 200, fatG: 50 },
      country: 'DO',
      preferences: [],
    }),
    trigger: null,
    skipped: ['DINNER'],
    eaten: {},
  });

  it('says how many kcal do not fit today, in Spanish and English', async () => {
    mockLanguage = 'es';
    const today = withRebalance([DAY], dinnerSkipped())[0];
    const unplaced = dinnerSkipped().rebalance.unplacedCalories;
    expect(unplaced).toBeGreaterThan(0);
    await render(<MealPlanPanel day={today} isDone={eaten} onEaten={jest.fn()} />);
    expect(screen.getByTestId('plan-rebalance-unplaced')).toHaveTextContent(
      new RegExp(`no caben hoy en tus comidas\\. Mañana el iCoach puede subir un poco tu meta\\.`),
    );
    mockLanguage = 'en';
    await screen.rerender(<MealPlanPanel day={today} isDone={eaten} onEaten={jest.fn()} />);
    expect(screen.getByTestId('plan-rebalance-unplaced')).toHaveTextContent(
      /don't fit in today's meals\. Tomorrow the iCoach may raise your target a little\./,
    );
  });

  it('shows no such line when everything fits', async () => {
    mockLanguage = 'es';
    await render(
      <MealPlanPanel day={withRebalance([DAY], repro())[0]} isDone={eaten} onEaten={jest.fn()} />,
    );
    expect(screen.queryByTestId('plan-rebalance-unplaced')).toBeNull();
  });
});
