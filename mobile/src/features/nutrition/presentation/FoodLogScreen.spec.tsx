import { fireEvent, render, screen } from '@testing-library/react-native';
import { StyleSheet, type StyleProp, type TextStyle } from 'react-native';

import { lightTheme } from '@/shared/theme';

import type { FoodLogState } from '../application/food-log.store';
import type { DietaryPreferenceState } from '../application/dietary-preference.store';
import type { DietaryPreference } from '../domain/dietary-preference';
import type { LoggedMealItem } from '../domain/food-log';
import { FoodLogScreen } from './FoodLogScreen';
import { PaidWriteDisabledProvider } from '@/shared/presentation';

let mockState: FoodLogState;
let mockPrefs: DietaryPreferenceState;
let mockNutrition: { calories: number; proteinG: number; carbsG: number; fatG: number } | null;
let mockLanguage: 'en' | 'es' = 'en';

const loadPreferences = jest.fn();

jest.mock('../application/food-log.store', () => ({
  useFoodLogStore: (selector?: (s: FoodLogState) => unknown) =>
    selector ? selector(mockState) : mockState,
}));
jest.mock('../application/dietary-preference.store', () => ({
  useDietaryPreferenceStore: (selector?: (s: DietaryPreferenceState) => unknown) =>
    selector ? selector(mockPrefs) : mockPrefs,
}));
jest.mock('@/shared/localization', () => {
  const { en } = jest.requireActual('@/shared/localization/resources/en') as {
    en: Record<string, string>;
  };
  const { es } = jest.requireActual('@/shared/localization/resources/es') as {
    es: Record<string, string>;
  };
  // Only the hook is faked. `formatNumber` stays real, because what the user
  // reads is the formatter's output and these assertions are about that.
  return {
    ...jest.requireActual('@/shared/localization'),
    useLocalization: () => ({
      language: mockLanguage,
      t: (key: string) => (mockLanguage === 'es' ? es[key] : en[key]) ?? key,
    }),
  };
});

function setPrefs(
  preferences: DietaryPreference[] = [],
  status: DietaryPreferenceState['status'] = 'ready',
): void {
  mockPrefs = {
    status,
    preferences,
    error: null,
    load: loadPreferences,
    add: jest.fn(),
    remove: jest.fn(),
  } as unknown as DietaryPreferenceState;
}
jest.mock('@/features/dashboard/application/dashboard.store', () => ({
  useDashboardStore: (
    selector?: (
      s: { data: { assessment: { assessment: { nutrition: unknown } } } | null } | unknown,
    ) => unknown,
  ) => {
    const s = {
      data: mockNutrition ? { assessment: { assessment: { nutrition: mockNutrition } } } : null,
    };
    return selector ? selector(s) : s;
  },
}));

/**
 * Resolved text color. Tone is asserted as rendered behaviour rather than by
 * prop name, so BUG-007's "Conflict is warning, never error" cannot regress
 * silently through a renamed prop.
 */
function colorOf(node: { props: { style?: StyleProp<TextStyle> } }): TextStyle['color'] {
  return StyleSheet.flatten(node.props.style)?.color;
}

function item(overrides: Partial<LoggedMealItem> = {}): LoggedMealItem {
  return {
    id: 'i1',
    mealType: 'LUNCH',
    foodId: 'f1',
    catalogKey: 'food.chicken_breast',
    name: 'Chicken breast, cooked',
    servingCount: 2,
    serving: { amount: 100, unit: 'g' },
    consumed: { calories: 320, proteinG: 62, carbsG: 0, fatG: 8, fiberG: null },
    syncState: 'pending',
    ...overrides,
  };
}

function setState(overrides: Partial<FoodLogState> = {}): void {
  mockState = {
    status: 'ready',
    date: '2026-07-13',
    items: [],
    totals: { calories: 0, proteinG: 0, carbsG: 0, fatG: 0, fiberG: null },
    sync: { state: 'idle', pending: 0, actionRequired: 0, conflicts: 0 },
    error: null,
    writeError: null,
    load: jest.fn(),
    addFood: jest.fn(),
    editServing: jest.fn(),
    removeItem: jest.fn(),
    saveMeal: jest.fn(),
    syncNow: jest.fn(),
    applyPlannedItems: jest.fn(),
    ...overrides,
  };
}

beforeEach(() => {
  jest.clearAllMocks();
  mockLanguage = 'en';
  mockNutrition = { calories: 2000, proteinG: 150, carbsG: 200, fatG: 60 };
  setState();
  setPrefs();
});

describe('FoodLogScreen (Slice 4C)', () => {
  it('loads the log on mount', async () => {
    await render(<FoodLogScreen />);
    expect(mockState.load).toHaveBeenCalledTimes(1);
  });

  it('loads active dietary preferences on mount (ADR-P014 Slice 4)', async () => {
    await render(<FoodLogScreen />);
    expect(loadPreferences).toHaveBeenCalledTimes(1);
  });

  it('surfaces a dietary-preference warning when a matching food is selected', async () => {
    setPrefs([
      {
        id: 'dp-1',
        userId: 'u1',
        exclusionType: 'avoid_tag',
        avoidTag: 'nut_allergy',
        catalogKey: null,
        kind: 'allergy',
        hasNote: false,
        version: 1,
        syncStatus: 'pending',
        updatedAt: '2026-07-16T00:00:00.000Z',
      },
    ]);
    await render(<FoodLogScreen />);

    await fireEvent.changeText(screen.getByTestId('food-search-input'), 'almonds');
    await fireEvent.press(await screen.findByText('Almonds'));

    expect(screen.getByText('You marked this food as an allergy')).toBeOnTheScreen();
  });

  it('renders a loading state', async () => {
    setState({ status: 'loading' });
    await render(<FoodLogScreen />);
    expect(screen.getByLabelText('Loading food log')).toBeOnTheScreen();
  });

  it('renders the empty state when nothing is logged', async () => {
    await render(<FoodLogScreen />);
    expect(screen.getByText('Nothing logged yet')).toBeOnTheScreen();
  });

  it('renders logged entries with derived totals versus targets', async () => {
    setState({
      items: [item()],
      totals: { calories: 320, proteinG: 62, carbsG: 0, fatG: 8, fiberG: null },
      sync: { state: 'pending', pending: 1, actionRequired: 0, conflicts: 0 },
    });
    await render(<FoodLogScreen />);
    expect(screen.getByTestId('logged-item-i1')).toBeOnTheScreen();
    expect(screen.getByText('Chicken breast, cooked')).toBeOnTheScreen();
    // Grouped, exactly as the dashboard assessment card and Nutrition targets
    // render the same target — `2000` here against `2,500` there was the
    // cross-surface disagreement this slice closed.
    expect(screen.getByText('320 / 2,000 kcal')).toBeOnTheScreen();
  });

  it('groups the day as Breakfast, Lunch, Snack, Dinner (v8.1 round 2)', async () => {
    // The repository returns rows by their synced order_index: dinner (2) before snack (3).
    setState({
      items: [
        item({ id: 'd1', mealType: 'DINNER' }),
        item({ id: 's1', mealType: 'SNACK' }),
        item({ id: 'b1', mealType: 'BREAKFAST' }),
        item({ id: 'l1', mealType: 'LUNCH' }),
      ],
    });
    await render(<FoodLogScreen />);
    expect(screen.getAllByTestId(/^logged-item-/).map((node) => node.props.testID)).toEqual([
      'logged-item-b1',
      'logged-item-l1',
      'logged-item-s1',
      'logged-item-d1',
    ]);
  });

  it('presents a logged catalog item in Spanish without changing its stored snapshot', async () => {
    mockLanguage = 'es';
    const logged = item();
    setState({ items: [logged] });

    await render(<FoodLogScreen />);

    // v8 Block 3: the stack header names the screen; the page does not repeat it.
    expect(screen.queryByText('Registro de alimentos')).toBeNull();
    expect(screen.getByText('Pechuga de pollo, cocida')).toBeOnTheScreen();
    expect(screen.getByText('Eliminar')).toBeOnTheScreen();
    expect(logged.catalogKey).toBe('food.chicken_breast');
    expect(logged.name).toBe('Chicken breast, cooked');
  });

  it('renders the serving unit as a label, not the stored token', async () => {
    setState({ items: [item({ servingCount: 1, serving: { amount: 1, unit: 'piece' } })] });
    await render(<FoodLogScreen />);

    expect(screen.getByText(/1 piece/)).toBeOnTheScreen();
  });

  it('localizes the serving unit of a logged row in Spanish', async () => {
    // `g` and `ml` read the same in both languages, so the regression this
    // pins is only visible on a unit that is actually a word.
    mockLanguage = 'es';
    setState({ items: [item({ servingCount: 1, serving: { amount: 1, unit: 'piece' } })] });
    await render(<FoodLogScreen />);

    expect(screen.getByText(/1 unidad/)).toBeOnTheScreen();
    expect(screen.queryByText(/piece/)).toBeNull();
  });

  it('edits a serving count via the stepper', async () => {
    setState({ items: [item({ servingCount: 2 })] });
    await render(<FoodLogScreen />);
    fireEvent.press(screen.getByTestId('edit-serving-i1-inc'));
    expect(mockState.editServing).toHaveBeenCalledWith('i1', 2.25);
  });

  it('writes a fractional serving count with the Spanish decimal separator', async () => {
    // Serving counts step by 0.25, so a fraction is the normal case rather than
    // an edge one, and `0.25` reached every Spanish reader unchanged.
    mockLanguage = 'es';
    setState({ items: [item({ servingCount: 0.25 })] });
    await render(<FoodLogScreen />);

    // v8: the stepper says "porciones", never a "×" multiplier.
    expect(screen.getByTestId('edit-serving-i1-value')).toHaveTextContent(/^0,25\sporciones$/);
    expect(screen.queryByText(/0\.25/)).toBeNull();
  });

  it('announces the same formatted serving count it shows', async () => {
    // The visible label and the announced one are the same datum, so they must
    // not be able to disagree — ADR-P023/ADR-P024 accessibility parity.
    mockLanguage = 'es';
    setState({ items: [item({ servingCount: 1.5 })] });
    await render(<FoodLogScreen />);

    const value = screen.getByTestId('edit-serving-i1-value');
    expect(value).toHaveTextContent(/^1,5\sporciones$/);
    expect(value.props.accessibilityLabel).toBe('1,5 porciones');
    expect(screen.getByTestId('logged-item-i1').props.accessibilityLabel).toContain(
      '1,5 porciones',
    );
  });

  it('says "1 porción" / "1 serving" and shows whole grams like Inicio (v10 Block C review)', async () => {
    mockLanguage = 'es';
    setState({
      items: [
        item({
          servingCount: 1,
          consumed: { calories: 540.7, proteinG: 61.7, carbsG: 0.4, fatG: 32.7, fiberG: null },
        }),
      ],
      totals: { calories: 860.7, proteinG: 67.7, carbsG: 58, fatG: 39.7, fiberG: null },
    });
    const { rerender } = await render(<FoodLogScreen />);

    expect(screen.getByTestId('edit-serving-i1-value')).toHaveTextContent(/^1\sporción$/);
    expect(screen.getByText(/Proteína 62g/)).toBeOnTheScreen();
    expect(screen.getByText(/Proteína 68 \/ 150g/)).toBeOnTheScreen();
    expect(screen.queryByText(/67,7|61,7|32,7|39,7/)).toBeNull();

    mockLanguage = 'en';
    await rerender(<FoodLogScreen />);
    expect(screen.getByTestId('edit-serving-i1-value')).toHaveTextContent(/^1\sserving$/);
  });

  it('keeps the stored serving count out of the presentation change', async () => {
    mockLanguage = 'es';
    const logged = item({ servingCount: 1.5 });
    setState({ items: [logged] });
    await render(<FoodLogScreen />);

    expect(logged.servingCount).toBe(1.5);
  });

  it('removes an entry', async () => {
    setState({ items: [item()] });
    await render(<FoodLogScreen />);
    fireEvent.press(screen.getByTestId('remove-item-i1'));
    expect(mockState.removeItem).toHaveBeenCalledWith('i1');
  });

  // BUG-023: the 44×44 touch-target floor (`.ai/08_UI_UX.md`), met at 48.
  it('gives the remove control at least a 48×48 touch target', async () => {
    setState({ items: [item()] });
    await render(<FoodLogScreen />);

    const remove = StyleSheet.flatten(screen.getByTestId('remove-item-i1').props.style);
    expect(remove.minHeight).toBeGreaterThanOrEqual(48);
    expect(remove.minWidth).toBeGreaterThanOrEqual(48);
    expect(remove.padding).toBe(8);
  });

  it('shows a sync-pending banner and a per-item pending chip', async () => {
    setState({
      items: [item()],
      sync: { state: 'pending', pending: 1, actionRequired: 0, conflicts: 0 },
    });
    await render(<FoodLogScreen />);
    expect(screen.getByText('Changes pending')).toBeOnTheScreen();
    expect(screen.getByLabelText('Pending sync')).toBeOnTheScreen();
  });

  // v10: a 402 keeps the log on the phone and offers Suscripción — never "offline".
  it('shows the subscription-required notice when sync answers 402', async () => {
    setState({
      items: [item()],
      sync: { state: 'subscription', pending: 1, actionRequired: 0, conflicts: 0 },
    });
    await render(<FoodLogScreen />);
    expect(screen.getByText('You need an active subscription to save this')).toBeOnTheScreen();
    expect(screen.getByTestId('food-log-subscription-open')).toBeOnTheScreen();
    expect(screen.queryByText(/offline|connection/i)).toBeNull();
  });

  it('shows an action-required (failed) banner when a food is unsupported server-side', async () => {
    setState({
      items: [item({ syncState: 'action_required' })],
      sync: { state: 'action_required', pending: 0, actionRequired: 1, conflicts: 0 },
    });
    await render(<FoodLogScreen />);
    expect(screen.getByText(/cannot sync because the food is not available/)).toBeOnTheScreen();
    expect(screen.getByLabelText('Sync action required')).toBeOnTheScreen();
    // The catalog cause is a genuine failure and keeps `error` (BUG-007).
    // "Action needed" is both the banner title and the row chip; both are error.
    for (const node of screen.getAllByText('Action needed')) {
      expect(colorOf(node)).toBe(lightTheme.colors.error);
    }
  });

  // BUG-007 — a conflict preserves both versions, so it is `warning`, never
  // `error` (.ai/08_UI_UX.md distinction 5), and it carries its own copy.
  it('renders a sync conflict as warning, not error (BUG-007)', async () => {
    setState({
      items: [item({ syncState: 'conflict' })],
      sync: { state: 'conflict', pending: 0, actionRequired: 0, conflicts: 1 },
    });
    await render(<FoodLogScreen />);

    const title = screen.getByText('Food log conflict');
    expect(title).toBeOnTheScreen();
    expect(colorOf(title)).toBe(lightTheme.colors.warning);
    expect(colorOf(title)).not.toBe(lightTheme.colors.error);
    expect(
      screen.getByText(/has changes from another device. Both versions are preserved./),
    ).toBeOnTheScreen();
  });

  it('gives the conflict row chip its own label and warning tone (BUG-007)', async () => {
    setState({
      items: [item({ syncState: 'conflict' })],
      sync: { state: 'conflict', pending: 0, actionRequired: 0, conflicts: 1 },
    });
    await render(<FoodLogScreen />);

    const chip = screen.getByLabelText('Food log sync conflict');
    expect(chip).toBeOnTheScreen();
    expect(colorOf(chip)).toBe(lightTheme.colors.warning);
    // The catalog-incompatibility copy must not appear for a conflict.
    expect(screen.queryByLabelText('Sync action required')).toBeNull();
    expect(screen.queryByText(/cannot sync because the food is not available/)).toBeNull();
  });

  it('reports the conflict without offering a resolution (BUG-012 stays open)', async () => {
    setState({
      items: [item({ syncState: 'conflict' })],
      sync: { state: 'conflict', pending: 0, actionRequired: 0, conflicts: 1 },
    });
    await render(<FoodLogScreen />);

    // BUG-007 reports the conflict; it does not resolve it. The body is exactly
    // the deck copy — a bare statement with the count, no action sentence and
    // no CTA, because no resolution flow is authorized (BUG-012).
    expect(
      screen.getByText(
        '1 food log item has changes from another device. Both versions are preserved.',
      ),
    ).toBeOnTheScreen();
  });

  it('localizes the conflict banner and chip in Spanish (BUG-007)', async () => {
    mockLanguage = 'es';
    setState({
      items: [item({ syncState: 'conflict' })],
      sync: { state: 'conflict', pending: 0, actionRequired: 0, conflicts: 1 },
    });
    await render(<FoodLogScreen />);

    expect(screen.getByText('Conflicto en el registro de alimentos')).toBeOnTheScreen();
    expect(
      screen.getByText(/tiene cambios de otro dispositivo. Ambas versiones se conservan./),
    ).toBeOnTheScreen();
    expect(
      screen.getByLabelText('Conflicto de sincronización del registro de alimentos'),
    ).toBeOnTheScreen();
  });

  it('surfaces a load error', async () => {
    setState({ status: 'error', error: 'Your food log could not be loaded right now.' });
    await render(<FoodLogScreen />);
    expect(screen.getByText('Food log unavailable')).toBeOnTheScreen();
  });

  it('renders a distinct web-unavailable state in English with no sync, form, entries, or controls (ADR-P019)', async () => {
    setState({ status: 'web-unavailable', items: [], error: null });
    await render(<FoodLogScreen />);

    expect(screen.getByText("Food logging isn't available on the web")).toBeOnTheScreen();
    expect(
      screen.getByText(
        'Use the AppFitnessRD mobile app to log meals and track your daily nutrition.',
      ),
    ).toBeOnTheScreen();
    // Header preserved.
    // v8 Block 3: the stack header names the screen; the page does not repeat it.
    expect(screen.queryByText('Food log')).toBeNull();
    // No sync banner, add form, entries, empty state, sync/write controls, or disclaimer.
    expect(screen.queryByText('Log up to date')).toBeNull();
    expect(screen.queryByTestId('food-search-input')).toBeNull();
    expect(screen.queryByText('Nothing logged yet')).toBeNull();
    expect(screen.queryByTestId('food-log-sync-now')).toBeNull();
    expect(screen.queryByText('Food log unavailable')).toBeNull();
    expect(screen.queryByText(/not medical or dietary advice/)).toBeNull();
  });

  it('degrades to web-unavailable when the dietary-preference store is web-unavailable (ADR-P019)', async () => {
    setState({ status: 'ready', items: [] });
    setPrefs([], 'web-unavailable');
    await render(<FoodLogScreen />);

    expect(screen.getByText("Food logging isn't available on the web")).toBeOnTheScreen();
    expect(screen.queryByTestId('food-log-sync-now')).toBeNull();
    expect(screen.queryByTestId('food-search-input')).toBeNull();
  });

  it('renders the web-unavailable state in Spanish', async () => {
    mockLanguage = 'es';
    setState({ status: 'web-unavailable', items: [], error: null });
    await render(<FoodLogScreen />);

    expect(
      screen.getByText('El registro de alimentos no está disponible en la web'),
    ).toBeOnTheScreen();
    expect(
      screen.getByText(
        'Usa la app móvil de AppFitnessRD para registrar tus comidas y seguir tu nutrición diaria.',
      ),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId('food-log-sync-now')).toBeNull();
  });
  // BUG-008: write failures were silent. They now surface per-operation, ALONGSIDE
  // the content — a failed write does not take the day off the screen.
  it('reports a failed add without hiding the log (BUG-008)', async () => {
    setState({ writeError: 'add', items: [item()] });
    await render(<FoodLogScreen />);

    expect(screen.getByText("Couldn't add food")).toBeOnTheScreen();
    expect(
      screen.getByText("Your food wasn't added. Your selections are still here. Try again."),
    ).toBeOnTheScreen();
    // The logged day is still rendered underneath the banner.
    expect(screen.getByText('Chicken breast, cooked')).toBeOnTheScreen();
  });

  it('reports a failed serving change (BUG-008)', async () => {
    setState({ writeError: 'servings', items: [item()] });
    await render(<FoodLogScreen />);

    expect(screen.getByText("Couldn't update servings")).toBeOnTheScreen();
    expect(screen.getByText("Your serving change wasn't saved. Try again.")).toBeOnTheScreen();
  });

  it('reports a failed removal and says the food is still logged (BUG-008)', async () => {
    setState({ writeError: 'remove', items: [item()] });
    await render(<FoodLogScreen />);

    expect(screen.getByText("Couldn't remove food")).toBeOnTheScreen();
    expect(screen.getByText('The food is still in your log. Try again.')).toBeOnTheScreen();
  });

  it('localizes the write-failure banner in Spanish (BUG-008)', async () => {
    mockLanguage = 'es';
    setState({ writeError: 'add', items: [item()] });
    await render(<FoodLogScreen />);

    expect(screen.getByText('No se pudo agregar el alimento')).toBeOnTheScreen();
    expect(
      screen.getByText(
        'El alimento no se agregó. Tus selecciones siguen aquí. Inténtalo de nuevo.',
      ),
    ).toBeOnTheScreen();
  });

  it('shows no write-failure banner when no write has failed (BUG-008)', async () => {
    setState({ items: [item()] });
    await render(<FoodLogScreen />);

    expect(screen.queryByText("Couldn't add food")).toBeNull();
    expect(screen.queryByText("Couldn't update servings")).toBeNull();
    expect(screen.queryByText("Couldn't remove food")).toBeNull();
  });
});

describe('S-4 read-only write boundary', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('keeps the log visible and Sync now usable while serving and remove stay disabled', async () => {
    setState({
      items: [item()],
      sync: { state: 'pending', pending: 1, actionRequired: 0, conflicts: 0 },
    });
    await render(
      <PaidWriteDisabledProvider disabled>
        <FoodLogScreen />
      </PaidWriteDisabledProvider>,
    );

    expect(screen.getByTestId('logged-item-i1')).toBeOnTheScreen();
    const sync = screen.getByTestId('food-log-sync-now');
    expect(sync.props.accessibilityState).toMatchObject({ disabled: false });
    await fireEvent.press(sync);
    expect(mockState.syncNow).toHaveBeenCalledTimes(1);
    expect(mockState.syncNow).toHaveBeenCalledWith({ retryFailedNow: true });

    const remove = screen.getByTestId('remove-item-i1');
    expect(remove.props.accessibilityState).toMatchObject({ disabled: true });
    await fireEvent.press(remove);
    expect(mockState.removeItem).not.toHaveBeenCalled();
  });
});
