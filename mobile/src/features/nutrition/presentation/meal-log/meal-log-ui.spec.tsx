import { fireEvent, render, screen } from '@testing-library/react-native';

import { PaidWriteDisabledProvider } from '@/shared/presentation';

import type { DietaryPreferenceState } from '../../application/dietary-preference.store';
import { getById } from '../../application/food-catalog.service';
import type { FoodLogState } from '../../application/food-log.store';
import { scaleFood, sumMacros } from '../../application/meal-portions';
import type { DietaryPreference } from '../../domain/dietary-preference';
import type { FoodItem } from '../../domain/food-catalog';
import type { LoggedMealItem } from '../../domain/food-log';
import type { MealSlot } from '../../domain/meal-plan';
import type { DayRebalance } from '../../domain/meal-rebalance';
import { MealPlanPanel, type PlanMeal, type ViewDay } from '../meal-plan-day';
import type { TodayRebalance } from '../use-today-rebalance';
import { MealLogScreen } from './MealLogScreen';

/** ADR-P053 Amendment 1: "Registrar lo que comí". */

const TODAY = '2026-12-04';
let mockLanguage: 'en' | 'es' = 'es';
let mockState: FoodLogState;
let mockPrefs: DietaryPreferenceState;
let mockToday: TodayRebalance | null = null;
const mockSaveMeal = jest.fn<Promise<boolean>, [unknown]>();
const mockBack = jest.fn();

jest.mock('@/shared/application/local-day', () => ({
  localDayOf: () => '2026-12-04',
}));
jest.mock('expo-router', () => ({
  router: { back: () => mockBack(), canGoBack: () => true, push: jest.fn(), replace: jest.fn() },
}));
jest.mock('../../application/food-log.store', () => ({
  useFoodLogStore: Object.assign(
    (selector?: (s: FoodLogState) => unknown) => (selector ? selector(mockState) : mockState),
    { getState: () => mockState },
  ),
}));
jest.mock('../../application/dietary-preference.store', () => ({
  useDietaryPreferenceStore: Object.assign(
    (selector?: (s: DietaryPreferenceState) => unknown) =>
      selector ? selector(mockPrefs) : mockPrefs,
    { getState: () => mockPrefs },
  ),
}));
jest.mock('../use-today-rebalance', () => ({ useTodayRebalance: () => mockToday }));
jest.mock('../food-log/use-food-search', () => ({
  useFoodSearch: (query: string) => {
    const keys: Record<string, string[]> = {
      guineo: ['food.green_banana_raw'],
      huevo: ['food.egg_whole'],
      queso: ['food.queso_blanco'],
      almendra: ['food.almonds'],
    };
    const catalog = jest.requireActual('../../application/food-catalog.service') as {
      getById: (id: string) => FoodItem | undefined;
    };
    const local = (keys[query.trim().toLowerCase()] ?? []).map((id) => catalog.getById(id));
    return { local, brands: {}, remote: [], remoteStatus: 'idle' };
  },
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

function food(key: string): FoodItem {
  const item = getById(`food.${key}`);
  if (!item) throw new Error(`missing food.${key}`);
  return item;
}

/** A saved meal item as the repository reads it back. */
function saved(id: string, key: string, servingCount: number, slot: MealSlot): LoggedMealItem {
  const item = food(key);
  return {
    id,
    mealType: slot,
    foodId: `uuid-${key}`,
    catalogKey: item.id,
    name: item.name,
    servingCount,
    serving: { amount: item.servingSize.amount, unit: item.servingSize.unit },
    gramsPerServing: item.servingSize.grams ?? null,
    perServing: {
      calories: item.calories,
      proteinG: item.proteinG,
      carbsG: item.carbsG,
      fatG: item.fatG,
      fiberG: null,
    },
    consumed: {
      calories: Math.round(item.calories * servingCount),
      proteinG: 0,
      carbsG: 0,
      fatG: 0,
      fiberG: null,
    },
    syncState: 'synced',
    planned: false,
  };
}

function setStore(items: LoggedMealItem[] = []) {
  mockState = {
    status: 'ready',
    date: TODAY,
    items,
    totals: { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: null },
    sync: { state: 'idle', pending: 0, actionRequired: 0, conflicts: 0 },
    error: null,
    writeError: null,
    load: jest.fn(),
    addFood: jest.fn(),
    editServing: jest.fn(),
    removeItem: jest.fn(),
    saveMeal: mockSaveMeal as unknown as FoodLogState['saveMeal'],
    syncNow: jest.fn(),
    applyPlannedItems: jest.fn(),
  };
}

function setPrefs(preferences: DietaryPreference[] = []) {
  mockPrefs = {
    status: 'ready',
    preferences,
    error: null,
    load: jest.fn(),
  } as unknown as DietaryPreferenceState;
}

function planMeal(slot: MealSlot, lines: [string, number][], dishId?: string): PlanMeal {
  const foods = lines.map(([key, servings]) => scaleFood(food(key), servings));
  return { slot, ...(dishId ? { dishId } : {}), foods, totals: sumMacros(foods) };
}

const BREAKFAST = planMeal(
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
const LUNCH = planMeal('LUNCH', [
  ['white_rice', 2],
  ['chicken_breast', 2],
]);
const DINNER = planMeal('DINNER', [
  ['cassava_cooked', 2],
  ['cod', 2],
]);

function rebalanceToday(over: Partial<DayRebalance>, closed: MealSlot[]): TodayRebalance {
  return {
    date: TODAY,
    carryOver: null,
    trigger: null,
    skipped: [],
    eaten: {},
    rebalance: {
      ruleVersion: 'meal-rebalance@1.4.0',
      status: 'unchanged',
      targetCalories: 2000,
      consumedCalories: 0,
      remainingCalories: 2000,
      scale: 1,
      meals: [],
      fittedPlan: [],
      plannedTotalCalories: 0,
      unplacedCalories: 0,
      ...over,
    } as DayRebalance,
    input: {
      meals: [BREAKFAST, LUNCH, DINNER],
      closedSlots: new Set(closed),
      targetCalories: 2000,
      proteinTargetG: 120,
      consumed: { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 },
      country: 'DO',
      preferences: [],
    },
  };
}

const renderScreen = (slot: MealSlot = 'BREAKFAST', disabled = false) =>
  render(
    <PaidWriteDisabledProvider disabled={disabled}>
      <MealLogScreen slot={slot} />
    </PaidWriteDisabledProvider>,
  );

async function addFood(query: string, id: string) {
  await fireEvent.changeText(screen.getByTestId('meal-log-search'), query);
  await fireEvent.press(screen.getByTestId(`food-option-${id}`));
}

beforeEach(() => {
  jest.clearAllMocks();
  mockLanguage = 'es';
  mockSaveMeal.mockResolvedValue(true);
  mockToday = rebalanceToday({}, []);
  setStore();
  setPrefs();
});

describe('MealLogScreen', () => {
  it('shows the suggested dish and starts empty', async () => {
    await renderScreen();
    expect(screen.getByText('Desayuno: lo que comí')).toBeTruthy();
    expect(screen.getByTestId('meal-log-suggested')).toHaveTextContent(
      /^El Coach sugería: Tortilla de espinaca/,
    );
    expect(screen.getByTestId('meal-log-empty')).toBeTruthy();
    expect(screen.getByTestId('meal-log-save')).toBeDisabled();
  });

  it('adds guineos verdes and huevos food by food, with the running total', async () => {
    await renderScreen();
    await addFood('guineo', 'food.green_banana_raw');
    // A counted food starts at one piece; grams are offered too.
    expect(screen.getByTestId('meal-log-amount-new-1').props.value).toBe('1');
    expect(screen.getByTestId('meal-log-mode-new-1-household')).toBeTruthy();
    expect(screen.getByTestId('meal-log-mode-new-1-grams')).toBeTruthy();
    await fireEvent.changeText(screen.getByTestId('meal-log-amount-new-1'), '2');

    await addFood('huevo', 'food.egg_whole');
    await fireEvent.changeText(screen.getByTestId('meal-log-amount-new-2'), '2');

    const banana = food('green_banana_raw');
    const egg = food('egg_whole');
    const kcal = Math.round(banana.calories * 2.36 + egg.calories * 2);
    expect(screen.getByTestId('meal-log-totals')).toHaveTextContent(new RegExp(`Total: ${kcal}`));

    await fireEvent.press(screen.getByTestId('meal-log-save'));
    expect(mockSaveMeal).toHaveBeenCalledWith({
      mealType: 'BREAKFAST',
      add: [
        { catalogKey: 'food.green_banana_raw', servingCount: 2.36 },
        { catalogKey: 'food.egg_whole', servingCount: 2 },
      ],
      update: [],
      remove: [],
    });
    expect(screen.getByText('Comida registrada')).toBeTruthy();
  });

  it('reads a portion in grams or in the household unit', async () => {
    await renderScreen();
    await addFood('queso', 'food.queso_blanco');
    // Queso blanco is weighed: grams only, one serving to start.
    expect(screen.queryByTestId('meal-log-mode-new-1-household')).toBeNull();
    expect(screen.getByTestId('meal-log-amount-new-1').props.value).toBe('100');
    await fireEvent.changeText(screen.getByTestId('meal-log-amount-new-1'), '50');

    await addFood('huevo', 'food.egg_whole');
    await fireEvent.press(screen.getByTestId('meal-log-mode-new-2-grams'));
    // One egg is 50 g.
    expect(screen.getByTestId('meal-log-amount-new-2').props.value).toBe('50');
    await fireEvent.changeText(screen.getByTestId('meal-log-amount-new-2'), '75');

    await fireEvent.press(screen.getByTestId('meal-log-save'));
    expect(mockSaveMeal).toHaveBeenCalledWith(
      expect.objectContaining({
        add: [
          { catalogKey: 'food.queso_blanco', servingCount: 0.5 },
          { catalogKey: 'food.egg_whole', servingCount: 1.5 },
        ],
      }),
    );
  });

  it('refuses an amount out of range and saves nothing', async () => {
    await renderScreen();
    await addFood('queso', 'food.queso_blanco');
    await fireEvent.changeText(screen.getByTestId('meal-log-amount-new-1'), '9000');
    expect(screen.getByTestId('meal-log-invalid-new-1')).toHaveTextContent(
      'Escribe entre 1 y 2000 g.',
    );
    expect(screen.getByTestId('meal-log-save')).toBeDisabled();
    await fireEvent.changeText(screen.getByTestId('meal-log-amount-new-1'), 'abc');
    expect(screen.getByTestId('meal-log-save')).toBeDisabled();
  });

  it('never adds a food marked as an allergy', async () => {
    setPrefs([
      {
        id: 'p1',
        userId: 'u1',
        exclusionType: 'avoid_tag',
        avoidTag: 'nut_allergy',
        catalogKey: null,
        kind: 'allergy',
        hasNote: false,
        version: 1,
        syncStatus: 'synced',
        updatedAt: TODAY,
      },
    ]);
    await renderScreen();
    await addFood('almendra', 'food.almonds');
    expect(screen.queryByTestId('meal-log-line-new-1')).toBeNull();
    expect(screen.getByText('Marcaste este alimento como alergia')).toBeTruthy();
    expect(screen.getByTestId('meal-log-save')).toBeDisabled();
  });

  it('edits and deletes saved foods, and adds one, in one save', async () => {
    setStore([
      saved('egg', 'egg_whole', 2, 'BREAKFAST'),
      saved('bread', 'whole_wheat_bread', 2, 'BREAKFAST'),
      saved('rice', 'white_rice', 1, 'LUNCH'),
    ]);
    await renderScreen();
    // Only this meal's foods, each in the unit that shows it exactly.
    expect(screen.getByTestId('meal-log-amount-egg').props.value).toBe('2');
    expect(screen.queryByTestId('meal-log-line-rice')).toBeNull();
    // Untouched, nothing to save.
    expect(screen.getByTestId('meal-log-save')).toBeDisabled();

    await fireEvent.changeText(screen.getByTestId('meal-log-amount-egg'), '3');
    await fireEvent.press(screen.getByTestId('meal-log-remove-bread'));
    await addFood('queso', 'food.queso_blanco');
    await fireEvent.press(screen.getByTestId('meal-log-save'));
    expect(mockSaveMeal).toHaveBeenCalledWith({
      mealType: 'BREAKFAST',
      add: [{ catalogKey: 'food.queso_blanco', servingCount: 1 }],
      update: [{ id: 'egg', servingCount: 3 }],
      remove: ['bread'],
    });
  });

  it('says the meal opens again when every food is removed', async () => {
    setStore([saved('egg', 'egg_whole', 2, 'BREAKFAST')]);
    await renderScreen();
    await fireEvent.press(screen.getByTestId('meal-log-remove-egg'));
    expect(screen.getByTestId('meal-log-empties')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('meal-log-save'));
    expect(mockSaveMeal).toHaveBeenCalledWith({
      mealType: 'BREAKFAST',
      add: [],
      update: [],
      remove: ['egg'],
    });
  });

  it('tells what the Coach adjusted after saving', async () => {
    mockToday = rebalanceToday(
      {
        status: 'adjusted',
        meals: [
          { ...LUNCH, status: 'scaled', plannedCalories: LUNCH.totals.calories },
          { ...DINNER, status: 'scaled', plannedCalories: DINNER.totals.calories },
        ],
      },
      ['BREAKFAST'],
    );
    await renderScreen();
    await addFood('huevo', 'food.egg_whole');
    await fireEvent.press(screen.getByTestId('meal-log-save'));
    expect(screen.getByTestId('meal-log-outcome-adjusted')).toHaveTextContent(
      'El Coach ajustó almuerzo y cena a lo que te queda hoy.',
    );
  });

  it('after the last meal, says the day over moves to the next days', async () => {
    mockToday = rebalanceToday({ consumedCalories: 2600 }, ['BREAKFAST', 'LUNCH', 'DINNER']);
    await renderScreen('DINNER');
    await addFood('huevo', 'food.egg_whole');
    await fireEvent.press(screen.getByTestId('meal-log-save'));
    expect(screen.getByTestId('meal-log-outcome-dayOver')).toHaveTextContent(
      /^Pasaste tu meta de hoy por 600 kcal\./,
    );
  });

  it('reports a failed save and keeps the draft', async () => {
    mockSaveMeal.mockResolvedValueOnce(false);
    await renderScreen();
    await addFood('huevo', 'food.egg_whole');
    await fireEvent.press(screen.getByTestId('meal-log-save'));
    expect(screen.getByText('No pudimos guardar la comida. Inténtalo de nuevo.')).toBeTruthy();
    expect(screen.getByTestId('meal-log-line-new-1')).toBeTruthy();
  });

  it('read-only: the saved foods stay visible, locked, with nothing to add or save', async () => {
    setStore([saved('egg', 'egg_whole', 2, 'BREAKFAST')]);
    await renderScreen('BREAKFAST', true);
    expect(screen.getByTestId('meal-log-amount-egg')).toHaveTextContent('2 unidades');
    expect(screen.queryByTestId('meal-log-add')).toBeNull();
    expect(screen.queryByTestId('meal-log-remove-egg')).toBeNull();
    expect(screen.getByTestId('meal-log-save')).toBeDisabled();
  });

  it('reads in English', async () => {
    mockLanguage = 'en';
    await renderScreen();
    expect(screen.getByText('Breakfast: what I ate')).toBeTruthy();
    expect(screen.getByText('Save meal')).toBeTruthy();
  });
});

// ─── The meal card ───────────────────────────────────────────────────────────

const DAY: ViewDay = {
  index: 1,
  date: TODAY,
  preview: false,
  isToday: true,
  isFuture: false,
  meals: [BREAKFAST, LUNCH, DINNER],
  targets: { calories: 2000, proteinG: 120, carbsG: 250, fatG: 60 },
  totals: sumMacros([BREAKFAST, LUNCH, DINNER].flatMap((m) => m.foods)),
  safetyFloorApplied: false,
};

describe('meal card "Cambiar plato"', () => {
  it('offers the Coach’s dishes or what I ate', async () => {
    const onChangeDish = jest.fn();
    const onLogWhatIAte = jest.fn();
    await render(
      <MealPlanPanel
        day={DAY}
        isDone={() => false}
        onChangeDish={onChangeDish}
        onEaten={null}
        onLogWhatIAte={onLogWhatIAte}
      />,
    );
    expect(screen.queryByTestId('plan-log-ate-1-BREAKFAST')).toBeNull();
    await fireEvent.press(screen.getByTestId('plan-change-dish-1-BREAKFAST'));
    expect(screen.getByTestId('plan-pick-dish-1-BREAKFAST')).toHaveTextContent('Elegir otro plato');
    await fireEvent.press(screen.getByTestId('plan-log-ate-1-BREAKFAST'));
    expect(onLogWhatIAte).toHaveBeenCalledWith('BREAKFAST');
    expect(onChangeDish).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByTestId('plan-change-dish-1-LUNCH'));
    await fireEvent.press(screen.getByTestId('plan-pick-dish-1-LUNCH'));
    expect(onChangeDish).toHaveBeenCalledWith('LUNCH');
  });

  it('read-only: "Cambiar plato" stays visible, disabled, and opens nothing', async () => {
    await render(
      <MealPlanPanel
        changeDishDisabled
        day={DAY}
        isDone={() => false}
        onChangeDish={jest.fn()}
        onEaten={null}
        onLogWhatIAte={jest.fn()}
      />,
    );
    expect(screen.getByTestId('plan-change-dish-1-BREAKFAST')).toBeDisabled();
    expect(screen.queryByTestId('plan-log-ate-1-BREAKFAST')).toBeNull();
  });

  it('a logged meal offers "Ver / editar" instead', async () => {
    const onViewEdit = jest.fn();
    await render(
      <MealPlanPanel
        day={DAY}
        isDone={() => false}
        isLogged={(slot) => slot === 'BREAKFAST'}
        onChangeDish={jest.fn()}
        onEaten={null}
        onLogWhatIAte={jest.fn()}
        onViewEdit={onViewEdit}
      />,
    );
    expect(screen.queryByTestId('plan-change-dish-1-BREAKFAST')).toBeNull();
    expect(screen.getByTestId('plan-logged-1-BREAKFAST')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('plan-view-edit-1-BREAKFAST'));
    expect(onViewEdit).toHaveBeenCalledWith('BREAKFAST');
    expect(screen.queryByTestId('plan-view-edit-1-LUNCH')).toBeNull();
  });
});
