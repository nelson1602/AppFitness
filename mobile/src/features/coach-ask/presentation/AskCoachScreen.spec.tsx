import { fireEvent, render, screen } from '@testing-library/react-native';

import type { CoachAccess } from '../application/coach-access';
import type { CoachToday } from '../application/use-coach-today';
import type { SkipMealAnswer } from '../domain/skip';
import { AskCoachEntry } from './AskCoachEntry';
import { AskCoachScreen } from './AskCoachScreen';

let mockLanguage: 'en' | 'es' = 'es';
let mockAccess: CoachAccess = 'allowed';
let mockToday: CoachToday | null = null;
const mockPush = jest.fn();
const mockNavigate = jest.fn();
const mockMarkMealEaten = jest.fn(async () => true);
const mockSkip = jest.fn(async () => undefined);
const mockSwap = jest.fn(async () => undefined);

jest.mock('expo-router', () => ({
  router: {
    push: (...args: unknown[]) => mockPush(...args),
    navigate: (...args: unknown[]) => mockNavigate(...args),
  },
}));
jest.mock('../application/coach-access', () => ({ useCoachAccess: () => mockAccess }));
jest.mock('../application/use-coach-today', () => ({ useCoachToday: () => mockToday }));
jest.mock('@/features/weekly-plan/application/weekly-plan.store', () => ({
  useWeeklyPlanStore: (select: (s: { markMealEaten: typeof mockMarkMealEaten }) => unknown) =>
    select({ markMealEaten: mockMarkMealEaten }),
}));
jest.mock('@/features/nutrition/application/skipped-meals.store', () => ({
  useSkippedMealsStore: { getState: () => ({ skip: mockSkip }) },
}));
jest.mock('@/features/nutrition/application/meal-swaps.store', () => ({
  useMealSwapsStore: { getState: () => ({ swap: mockSwap }) },
}));
jest.mock('@/shared/localization', () => {
  const { en } = jest.requireActual('@/shared/localization/resources/en') as {
    en: Record<string, string>;
  };
  const { es } = jest.requireActual('@/shared/localization/resources/es') as {
    es: Record<string, string>;
  };
  return {
    ...jest.requireActual('@/shared/localization'),
    useLocalization: () => ({
      language: mockLanguage,
      t: (key: string) => (mockLanguage === 'es' ? es[key] : en[key]) ?? key,
    }),
  };
});

const FOODS = [
  {
    foodId: 'food.plantain_boiled',
    name: 'Green plantain, boiled',
    servings: 1.5,
    serving: { amount: 150, unit: 'g' as const },
    macros: { calories: 180, proteinG: 2, carbsG: 45, fatG: 0 },
  },
];

const skipAnswer = (over: Partial<SkipMealAnswer> = {}): SkipMealAnswer => ({
  slot: 'SNACK',
  others: [{ slot: 'DINNER', calories: 820 }],
  dayCalories: 1700,
  belowFloor: false,
  lastMeal: false,
  ...over,
});

const today = (over: Partial<CoachToday> = {}): CoachToday => ({
  today: '2026-12-01',
  remaining: {
    kind: 'options',
    slot: 'LUNCH',
    budgetCalories: 600,
    remainingCalories: 1300,
    options: [
      {
        dishId: 'do-mangu',
        dishNameKey: 'nutrition.dish.do-mangu',
        foods: FOODS,
        totals: { calories: 560, proteinG: 24, carbsG: 70, fatG: 18 },
      },
    ],
  },
  openSlots: ['LUNCH', 'SNACK', 'DINNER'],
  skipMeal: () => skipAnswer(),
  missedWorkouts: [
    {
      date: '2026-11-30',
      sessionKey: 'session.full_body_1',
      answer: { kind: 'moved', to: '2026-12-02', today: false },
    },
  ],
  floorCalories: 1500,
  swapMeal: (slot) => ({
    slot,
    currentCalories: 640,
    options: [
      {
        dishId: 'moro_guandules_pollo',
        dishNameKey: 'nutrition.dish.moro_guandules_pollo',
        foods: FOODS,
        totals: { calories: 610, proteinG: 30, carbsG: 70, fatG: 15 },
      },
    ],
  }),
  swappedTo: () => undefined,
  ...over,
});

beforeEach(() => {
  jest.clearAllMocks();
  mockLanguage = 'es';
  mockAccess = 'allowed';
  mockToday = today();
});

describe('Pregúntale al Coach (ADR-P053)', () => {
  it('answers "¿Qué como con las kcal que me quedan?" with dishes that fit, and logs one', async () => {
    await render(<AskCoachScreen />);
    await fireEvent.press(screen.getByTestId('ask-coach-q-remaining-toggle'));
    expect(screen.getByTestId('ask-coach-remaining')).toHaveTextContent(
      /Para tu almuerzo tienes 600 kcal\. Estas opciones caben:/,
    );
    expect(screen.getByTestId('ask-coach-option-do-mangu')).toHaveTextContent(
      /560 kcal · 24 g de proteína/,
    );
    await fireEvent.press(screen.getByTestId('ask-coach-log-do-mangu'));
    expect(mockMarkMealEaten).toHaveBeenCalledWith('2026-12-01', 'LUNCH', [
      { foodId: 'food.plantain_boiled', servings: 1.5 },
    ]);
    expect(screen.getByTestId('ask-coach-remaining-logged')).toHaveTextContent(
      'Registrado en tu almuerzo.',
    );
  });

  // Emulator 2026-12-01: once logged, the answer moved on to the next meal and
  // the confirmation named that meal instead of the one logged.
  it('confirms the meal it logged to, after the answer moves on', async () => {
    mockMarkMealEaten.mockImplementationOnce(async () => {
      mockToday = today({
        remaining: {
          kind: 'options',
          slot: 'DINNER',
          budgetCalories: 700,
          remainingCalories: 740,
          options: [],
        },
      });
      return true;
    });
    await render(<AskCoachScreen />);
    await fireEvent.press(screen.getByTestId('ask-coach-q-remaining-toggle'));
    await fireEvent.press(screen.getByTestId('ask-coach-log-do-mangu'));
    expect(screen.getByTestId('ask-coach-remaining-logged')).toHaveTextContent(
      'Registrado en tu almuerzo.',
    );
  });

  it('keeps the rule under "¿Por qué?"', async () => {
    await render(<AskCoachScreen />);
    await fireEvent.press(screen.getByTestId('ask-coach-q-remaining-toggle'));
    expect(screen.queryByText(/coach-ask-remaining@1\.0\.0/)).toBeNull();
    await fireEvent.press(screen.getByTestId('ask-coach-remaining-why'));
    expect(screen.getByTestId('ask-coach-remaining-why-body')).toHaveTextContent(
      /Te quedan 1300 kcal hoy.*Regla: coach-ask-remaining@1\.0\.0/,
    );
  });

  it('says the day is covered', async () => {
    mockToday = today({ remaining: { kind: 'covered', remainingCalories: -20 } });
    await render(<AskCoachScreen />);
    await fireEvent.press(screen.getByTestId('ask-coach-q-remaining-toggle'));
    expect(screen.getByTestId('ask-coach-remaining-covered')).toHaveTextContent(
      /Ya cubriste tu meta de hoy/,
    );
  });

  it('"Cambia este plato": equivalent dishes for a meal, applied as today’s swap', async () => {
    await render(<AskCoachScreen />);
    await fireEvent.press(screen.getByTestId('ask-coach-q-swap-toggle'));
    await fireEvent.press(screen.getByTestId('ask-coach-swap-slot-LUNCH'));
    expect(screen.getByTestId('ask-coach-swap-answer')).toHaveTextContent(
      /Tu almuerzo de hoy tiene 640 kcal\. Platos equivalentes:.*Moro de guandules con pollo guisado/,
    );
    await fireEvent.press(screen.getByTestId('ask-coach-swap-apply-moro_guandules_pollo'));
    expect(mockSwap).toHaveBeenCalledWith('2026-12-01', 'LUNCH', 'moro_guandules_pollo');
    expect(screen.getByTestId('ask-coach-swap-applied')).toHaveTextContent(
      'Listo: hoy tu almuerzo es Moro de guandules con pollo guisado. Las otras comidas se ajustan.',
    );
    await fireEvent.press(screen.getByTestId('ask-coach-swap-why'));
    expect(screen.getByTestId('ask-coach-swap-why-body')).toHaveTextContent(
      /Regla: coach-ask-swap@1\.0\.0 · meal-rebalance@1\.3\.0/,
    );
  });

  it('opens on the meal a "Cambiar plato" came from, and offers to undo a swap', async () => {
    mockToday = today({
      swappedTo: (slot) => (slot === 'DINNER' ? 'moro_habichuelas_pechuga' : undefined),
    });
    await render(<AskCoachScreen initialQuestion="swap" initialSlot="DINNER" />);
    expect(screen.getByTestId('ask-coach-swap-current')).toHaveTextContent(
      'Hoy cambiaste tu cena por Moro de habichuelas con pechuga a la plancha.',
    );
    await fireEvent.press(screen.getByTestId('ask-coach-swap-undo'));
    expect(mockSwap).toHaveBeenCalledWith('2026-12-01', 'DINNER', null);
  });

  it('says so when no dish is equivalent', async () => {
    mockToday = today({ swapMeal: (slot) => ({ slot, currentCalories: 640, options: [] }) });
    await render(<AskCoachScreen initialQuestion="swap" initialSlot="LUNCH" />);
    expect(screen.getByTestId('ask-coach-swap-answer')).toHaveTextContent(
      /No hay otro plato equivalente a tu almuerzo de hoy \(640 kcal\)\./,
    );
  });

  it('previews skipping a meal and applies "Omitir"', async () => {
    await render(<AskCoachScreen />);
    await fireEvent.press(screen.getByTestId('ask-coach-q-skip-toggle'));
    await fireEvent.press(screen.getByTestId('ask-coach-skip-slot-SNACK'));
    expect(screen.getByTestId('ask-coach-skip-meal-answer')).toHaveTextContent(
      /Si omites tu merienda, el resto del día queda así:.*Cena: 820 kcal/,
    );
    await fireEvent.press(screen.getByTestId('ask-coach-skip-omit'));
    expect(mockSkip).toHaveBeenCalledWith('2026-12-01', 'SNACK');
    expect(screen.getByTestId('ask-coach-skip-omitted')).toHaveTextContent(
      'Listo: omitiste tu merienda.',
    );
  });

  it('does not offer to skip when the day would end below the safe minimum', async () => {
    mockToday = today({
      skipMeal: () =>
        skipAnswer({
          slot: 'DINNER',
          others: [],
          dayCalories: 900,
          belowFloor: true,
          lastMeal: true,
        }),
    });
    await render(<AskCoachScreen />);
    await fireEvent.press(screen.getByTestId('ask-coach-q-skip-toggle'));
    await fireEvent.press(screen.getByTestId('ask-coach-skip-slot-DINNER'));
    expect(screen.getByTestId('ask-coach-skip-below-floor')).toHaveTextContent(
      /quedarías en 900 kcal, por debajo de tu mínimo seguro de 1500 kcal/,
    );
    expect(screen.queryByTestId('ask-coach-skip-omit')).toBeNull();
  });

  it('says where a missed workout went', async () => {
    await render(<AskCoachScreen />);
    await fireEvent.press(screen.getByTestId('ask-coach-q-skip-toggle'));
    await fireEvent.press(screen.getByTestId('ask-coach-skip-workout'));
    expect(screen.getByTestId('ask-coach-missed-2026-11-30')).toHaveTextContent(
      'Tu entrenamiento del lunes pasó al miércoles.',
    );
    await fireEvent.press(screen.getByTestId('ask-coach-open-workouts'));
    expect(mockNavigate).toHaveBeenCalledWith('/workouts');
  });

  it('in English', async () => {
    mockLanguage = 'en';
    await render(<AskCoachScreen />);
    await fireEvent.press(screen.getByTestId('ask-coach-q-remaining-toggle'));
    expect(screen.getByTestId('ask-coach-remaining')).toHaveTextContent(
      /For your lunch you have 600 kcal\. These fit:/,
    );
  });

  describe('read-only (ADR-P034 Amendment A)', () => {
    it('keeps the questions visible but disabled, with one "Activar Pro"', async () => {
      mockAccess = 'locked';
      await render(<AskCoachScreen />);
      expect(screen.getByTestId('ask-coach-locked')).toHaveTextContent(
        /Pregúntale al Coach es parte de Pro\./,
      );
      const toggle = screen.getByTestId('ask-coach-q-remaining-toggle');
      expect(toggle.props.accessibilityState).toMatchObject({ disabled: true });
      await fireEvent.press(toggle);
      expect(screen.queryByTestId('ask-coach-remaining')).toBeNull();
      expect(screen.getAllByText('Activar Pro')).toHaveLength(1);
      await fireEvent.press(screen.getByTestId('ask-coach-activate-pro'));
      expect(mockPush).toHaveBeenCalledWith('/subscription');
    });

    it('on Inicio: the entry disabled, one "Activar Pro"', async () => {
      mockAccess = 'locked';
      await render(<AskCoachEntry />);
      expect(screen.getByTestId('home-ask-coach-open').props.accessibilityState).toMatchObject({
        disabled: true,
      });
      await fireEvent.press(screen.getByTestId('home-ask-coach-pro'));
      expect(mockPush).toHaveBeenCalledWith('/subscription');
    });

    it('with access, the entry opens the questions', async () => {
      await render(<AskCoachEntry />);
      expect(screen.queryByTestId('home-ask-coach-pro')).toBeNull();
      await fireEvent.press(screen.getByTestId('home-ask-coach-open'));
      expect(mockPush).toHaveBeenCalledWith('/ask-coach');
    });
  });
});
