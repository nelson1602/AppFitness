import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { StyleSheet } from 'react-native';

import { queryAll, queryFirst, run } from '@/shared/infrastructure/database';
import { lightTheme } from '@/shared/theme';

import type { CustomExercise } from '../domain/workout';
import type { WorkoutState } from '../application/workout.store';
import { ExerciseLibrary } from './ExerciseLibrary';

let mockState: WorkoutState;
let mockLanguage: 'en' | 'es' = 'en';

const load = jest.fn();
const createCustomExercise = jest.fn();
const updateCustomExercise = jest.fn();
const removeCustomExercise = jest.fn();
const countRoutineReferences = jest.fn();

jest.mock('../application/workout.store', () => ({
  useWorkoutStore: () => mockState,
}));

jest.mock('@/shared/localization', () => {
  const actual = jest.requireActual('@/shared/localization');
  const { en } = jest.requireActual('@/shared/localization/resources/en');
  const { es } = jest.requireActual('@/shared/localization/resources/es');
  return {
    ...actual,
    useLocalization: () => ({
      language: mockLanguage,
      t: (key: keyof typeof en) => (mockLanguage === 'es' ? es[key] : en[key]),
    }),
  };
});

// UI must route persistence through the workout store, never SQLite directly.
jest.mock('@/shared/infrastructure/database', () => ({
  queryAll: jest.fn(),
  queryFirst: jest.fn(),
  run: jest.fn(),
}));

function customExercise(o: Partial<CustomExercise> = {}): CustomExercise {
  return {
    id: 'ce1',
    name: 'Zercher Squat',
    muscleGroup: 'legs',
    category: 'STRENGTH',
    instructions: null,
    createdBy: 'u1',
    version: 1,
    syncStatus: 'pending',
    createdAt: '2026-07-21T00:00:00.000Z',
    updatedAt: '2026-07-21T00:00:00.000Z',
    ...o,
  };
}

function setStore(partial: Partial<WorkoutState>) {
  mockState = {
    status: 'ready',
    routines: [],
    workoutLogs: [],
    customExercises: [],
    routineExercises: [],
    workoutSets: [],
    activitySets: {},
    loadActivitySets: jest.fn(),
    saveWorkoutAsRoutine: jest.fn(),
    error: null,
    load,
    loadCustomExercises: jest.fn(),
    createCustomExercise,
    updateCustomExercise,
    removeCustomExercise,
    countRoutineReferences,
    createRoutine: jest.fn(),
    deactivateRoutine: jest.fn(),
    startWorkout: jest.fn(),
    finishWorkout: jest.fn(),
    removeWorkout: jest.fn(),
    loadRoutineExercises: jest.fn(),
    addRoutineExercise: jest.fn(),
    removeRoutineExercise: jest.fn(),
    loadWorkoutSets: jest.fn(),
    logWorkoutSet: jest.fn(),
    updateWorkoutSet: jest.fn(),
    removeWorkoutSet: jest.fn(),
    ...partial,
  };
}

describe('ExerciseLibrary', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLanguage = 'en';
    createCustomExercise.mockResolvedValue(true);
    updateCustomExercise.mockResolvedValue(true);
    removeCustomExercise.mockResolvedValue(true);
    countRoutineReferences.mockResolvedValue(0);
  });

  it('loads workout data and renders the library surface', async () => {
    setStore({ status: 'loading', customExercises: [] });
    await render(<ExerciseLibrary />);

    await waitFor(() => expect(load).toHaveBeenCalledTimes(1));
    // v8 Block 3: the stack header names the screen; the page does not repeat it.
    expect(screen.queryByText('Exercise library')).toBeNull();
    expect(screen.getByText('Built-in exercises')).toBeOnTheScreen();
  });

  it('creates a custom exercise through the store with normalized copy preview', async () => {
    setStore({ customExercises: [] });
    await render(<ExerciseLibrary />);

    await fireEvent.changeText(screen.getByTestId('field-name'), '  Zercher   Squat  ');
    await fireEvent.changeText(screen.getByTestId('field-muscleGroup'), 'legs');
    expect(await screen.findByText('Will be saved as: Zercher Squat')).toBeOnTheScreen();

    await fireEvent.press(screen.getByTestId('custom-exercise-submit'));

    await waitFor(() =>
      expect(createCustomExercise).toHaveBeenCalledWith({
        name: 'Zercher Squat',
        muscleGroup: 'legs',
        category: 'STRENGTH',
        instructions: null,
      }),
    );
  });

  it('renders Spanish copy and labels while preserving custom and catalog identities', async () => {
    mockLanguage = 'es';
    setStore({ customExercises: [customExercise({ muscleGroup: 'mis piernas' })] });
    await render(<ExerciseLibrary />);

    // v8 Block 3: the stack header names the screen; the page does not repeat it.
    expect(screen.queryByText('Biblioteca de ejercicios')).toBeNull();
    expect(screen.getByText('Tus ejercicios personalizados')).toBeOnTheScreen();
    expect(screen.getByText('Zercher Squat')).toBeOnTheScreen();
    expect(screen.getByText('mis piernas · Fuerza')).toBeOnTheScreen();
    expect(screen.getByText('Pendiente de sincronizar')).toBeOnTheScreen();
    expect(screen.getByText('Ejercicios integrados')).toBeOnTheScreen();
    expect(screen.getByText('Sentadilla trasera')).toBeOnTheScreen();
    expect(screen.getAllByText('Cuádriceps · Fuerza').length).toBeGreaterThan(0);

    await fireEvent.press(screen.getByTestId('custom-edit-ce1'));
    await fireEvent.changeText(screen.getByDisplayValue('Zercher Squat'), 'Sentadilla personal');
    await fireEvent.press(screen.getAllByTestId('custom-exercise-submit')[1]);

    await waitFor(() =>
      expect(updateCustomExercise).toHaveBeenCalledWith('ce1', {
        name: 'Sentadilla personal',
        muscleGroup: 'mis piernas',
        category: 'STRENGTH',
        instructions: null,
      }),
    );
  });

  it('blocks duplicate owner-scoped custom names before submit', async () => {
    setStore({ customExercises: [customExercise()] });
    await render(<ExerciseLibrary />);

    await fireEvent.changeText(screen.getByTestId('field-name'), 'Zercher Squat');
    await fireEvent.changeText(screen.getByTestId('field-muscleGroup'), 'legs');
    await fireEvent.press(screen.getByTestId('custom-exercise-submit'));

    expect(
      await screen.findByText('You already have a custom exercise with that name.'),
    ).toBeOnTheScreen();
    expect(createCustomExercise).not.toHaveBeenCalled();
  });

  it('edits an existing custom exercise through the store', async () => {
    setStore({ customExercises: [customExercise()] });
    await render(<ExerciseLibrary />);

    await fireEvent.press(screen.getByTestId('custom-edit-ce1'));
    await fireEvent.changeText(screen.getByDisplayValue('Zercher Squat'), 'Safety Bar Squat');
    await fireEvent.press(screen.getAllByTestId('custom-exercise-submit')[1]);

    await waitFor(() =>
      expect(updateCustomExercise).toHaveBeenCalledWith('ce1', {
        name: 'Safety Bar Squat',
        muscleGroup: 'legs',
        category: 'STRENGTH',
        instructions: null,
      }),
    );
  });

  /**
   * BUG-026. The custom-exercise form's Save/Cancel row did not wrap, so at
   * 2.0× Spanish text "Cancelar" ran into the card border and lost its last
   * letter. The row must wrap, keep its `sm` gap and keep submit-then-cancel
   * order; cancelling an edit closes the form without saving or deleting.
   */
  it.each([
    ['en', 'Save changes', 'Cancel', 'Add exercise'],
    ['es', 'Guardar cambios', 'Cancelar', 'Agregar ejercicio'],
  ] as const)(
    'wraps the %s custom-exercise form actions without changing behaviour (BUG-026)',
    async (language, saveLabel, cancelLabel, addLabel) => {
      mockLanguage = language;
      setStore({ customExercises: [customExercise()] });
      await render(<ExerciseLibrary />);

      const actionRow = (fromTestID: string, index: number) => {
        let row = screen.getAllByTestId(fromTestID)[index].parent;
        while (row && StyleSheet.flatten(row.props.style)?.flexDirection !== 'row') {
          row = row.parent;
        }
        if (!row) throw new Error(`no row contains ${fromTestID}`);
        return row;
      };
      const wraps = { flexDirection: 'row', flexWrap: 'wrap', gap: lightTheme.spacing.sm };

      // Create mode: the same row, with its single submit action.
      const createRow = actionRow('custom-exercise-submit', 0);
      expect(StyleSheet.flatten(createRow.props.style)).toMatchObject(wraps);
      expect(screen.getByText(addLabel)).toBeOnTheScreen();

      // Edit mode: submit then cancel, both localized, in a wrapping row.
      await fireEvent.press(screen.getByTestId('custom-edit-ce1'));
      const cancel = screen.getByTestId('custom-exercise-cancel');
      const editRow = actionRow('custom-exercise-cancel', 0);
      expect(StyleSheet.flatten(editRow.props.style)).toMatchObject(wraps);
      expect(
        editRow
          .queryAll((child) =>
            ['custom-exercise-submit', 'custom-exercise-cancel'].includes(child.props.testID),
          )
          .map((child) => child.props.testID)
          .filter((id, i, all) => all.indexOf(id) === i),
      ).toEqual(['custom-exercise-submit', 'custom-exercise-cancel']);
      expect(screen.getByText(saveLabel)).toBeOnTheScreen();
      expect(screen.getByText(cancelLabel)).toBeOnTheScreen();

      await fireEvent.press(cancel);
      expect(screen.queryByTestId('custom-exercise-cancel')).toBeNull();
      expect(updateCustomExercise).not.toHaveBeenCalled();
      expect(createCustomExercise).not.toHaveBeenCalled();
      expect(removeCustomExercise).not.toHaveBeenCalled();
    },
  );

  it('selects prefilled text on focus so editing replaces the name cleanly', async () => {
    // Regression: without selectTextOnFocus, tapping a prefilled field in the
    // E2E landed a mid-text cursor and eraseText left trailing characters,
    // mangling the rename (e.g. "E2E landmine row" → "E2E landmine rowess").
    setStore({ customExercises: [customExercise()] });
    await render(<ExerciseLibrary />);

    await fireEvent.press(screen.getByTestId('custom-edit-ce1'));
    const nameFields = screen.getAllByTestId('field-name');
    // The inline edit form (last field-name match) prefills the value, so it
    // must select-all on focus.
    expect(nameFields[nameFields.length - 1].props.selectTextOnFocus).toBe(true);
  });

  it('warns before soft-deleting a referenced custom exercise', async () => {
    countRoutineReferences.mockResolvedValue(2);
    setStore({ customExercises: [customExercise()] });
    await render(<ExerciseLibrary />);

    await fireEvent.press(screen.getByTestId('custom-delete-ce1'));

    expect(await screen.findByText(/Used in 2 routines/)).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('custom-delete-confirm-ce1'));

    await waitFor(() => expect(removeCustomExercise).toHaveBeenCalledWith('ce1'));
  });

  /**
   * BUG-026. The delete-confirmation row did not wrap, so at 2.0× Spanish text
   * the safe choice "Cancelar" was clipped to "Canc" beside a fully legible
   * "Confirmar eliminación". The row must wrap, keep its `sm` gap and keep
   * confirm-then-cancel order; cancelling still dismisses without deleting.
   */
  it('wraps the delete confirmation so Cancel stays whole (BUG-026)', async () => {
    countRoutineReferences.mockResolvedValue(0);
    setStore({ customExercises: [customExercise()] });
    await render(<ExerciseLibrary />);

    await fireEvent.press(screen.getByTestId('custom-delete-ce1'));
    const cancel = await screen.findByTestId('custom-delete-cancel-ce1');
    const ids = ['custom-delete-confirm-ce1', 'custom-delete-cancel-ce1'];
    let row = cancel.parent;
    while (row && StyleSheet.flatten(row.props.style)?.flexDirection !== 'row') row = row.parent;
    if (!row) throw new Error('no row contains the confirmation actions');
    const found = row;
    expect(StyleSheet.flatten(found.props.style)).toMatchObject({
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: lightTheme.spacing.sm,
    });
    expect(
      found
        .queryAll((child) => ids.includes(child.props.testID))
        .map((child) => child.props.testID)
        .filter((id, i, all) => all.indexOf(id) === i),
    ).toEqual(ids);

    await fireEvent.press(cancel);
    expect(screen.queryByTestId('custom-delete-confirm-ce1')).toBeNull();
    expect(removeCustomExercise).not.toHaveBeenCalled();
  });

  it('shows sync state and custom-exercise neutrality copy', async () => {
    setStore({ customExercises: [customExercise({ syncStatus: 'pending' })] });
    await render(<ExerciseLibrary />);

    expect(screen.getByLabelText('Pending sync')).toBeOnTheScreen();
    expect(screen.getAllByText(/Custom exercises aren't checked/).length).toBeGreaterThan(0);
  });

  it('shows a localized stable error instead of the raw store error', async () => {
    setStore({ status: 'error', error: 'SQLITE_INTERNAL_SECRET_DETAIL' });
    await render(<ExerciseLibrary />);

    expect(screen.getByText('Something went wrong')).toBeOnTheScreen();
    expect(screen.getByText(/library could not be loaded/)).toBeOnTheScreen();
    expect(screen.queryByText('SQLITE_INTERNAL_SECRET_DETAIL')).not.toBeOnTheScreen();
  });

  it('never accesses SQLite directly from the screen', async () => {
    setStore({ customExercises: [customExercise()] });
    await render(<ExerciseLibrary />);

    await fireEvent.press(screen.getByTestId('custom-delete-ce1'));
    await fireEvent.press(await screen.findByTestId('custom-delete-confirm-ce1'));

    expect(jest.mocked(queryAll)).not.toHaveBeenCalled();
    expect(jest.mocked(queryFirst)).not.toHaveBeenCalled();
    expect(jest.mocked(run)).not.toHaveBeenCalled();
  });

  it('renders a distinct web-unavailable state in English with no controls or data (ADR-P019)', async () => {
    setStore({ status: 'web-unavailable', customExercises: [] });

    await render(<ExerciseLibrary />);

    expect(screen.getByText("The exercise library isn't available on the web")).toBeOnTheScreen();
    expect(
      screen.getByText('Use the AppFitnessRD mobile app to create and manage your exercises.'),
    ).toBeOnTheScreen();
    // Header preserved.
    // v8 Block 3: the stack header names the screen; the page does not repeat it.
    expect(screen.queryByText('Exercise library')).toBeNull();
    // No forms, lists, or catalog controls.
    expect(screen.queryByText('Add a custom exercise')).toBeNull();
    expect(screen.queryByText('Your custom exercises')).toBeNull();
    expect(screen.queryByText('Built-in exercises')).toBeNull();
  });

  it('renders the web-unavailable state in Spanish', async () => {
    mockLanguage = 'es';
    setStore({ status: 'web-unavailable', customExercises: [] });

    await render(<ExerciseLibrary />);

    expect(
      screen.getByText('La biblioteca de ejercicios no está disponible en la web'),
    ).toBeOnTheScreen();
    expect(
      screen.getByText('Usa la app móvil de AppFitnessRD para crear y gestionar tus ejercicios.'),
    ).toBeOnTheScreen();
    expect(screen.queryByText('Add a custom exercise')).toBeNull();
  });
});

// FEATURE-033: search by name and filter chips by type, muscle and equipment.
describe('ExerciseLibrary search and filters', () => {
  const builtInNames = () =>
    screen.queryAllByLabelText(/^(Built-in exercise|Ejercicio integrado)/).length;

  beforeEach(() => {
    mockLanguage = 'es';
    setStore({ customExercises: [customExercise({ name: 'Sentadilla Zercher' })] });
  });

  it('finds an exercise by its Spanish or English name, ignoring accents and case', async () => {
    await render(<ExerciseLibrary />);
    const all = builtInNames();
    expect(all).toBe(65);
    await fireEvent.changeText(screen.getByTestId('library-search'), 'sentadilla TRASERA');
    expect(screen.getByText('Sentadilla trasera')).toBeTruthy();
    expect(screen.getByTestId('library-result-count')).toHaveTextContent('1 ejercicio');

    await fireEvent.changeText(screen.getByTestId('library-search'), 'back squat');
    expect(screen.getByText('Sentadilla trasera')).toBeTruthy();
    // Your own exercises are searched too.
    await fireEvent.changeText(screen.getByTestId('library-search'), 'zércher');
    expect(screen.getByText('Sentadilla Zercher')).toBeTruthy();
    expect(screen.queryByText('Sentadilla trasera')).toBeNull();
  });

  /** Opens a filter dropdown and picks one of its options. */
  const pick = async (group: string, value: string) => {
    await fireEvent.press(screen.getByTestId(`library-${group}`));
    await fireEvent.press(screen.getByTestId(`library-${group}-${value}`));
  };

  it('shows three dropdowns reading "Todos" until one is picked', async () => {
    await render(<ExerciseLibrary />);
    for (const group of ['type', 'muscle', 'equipment']) {
      expect(screen.getByTestId(`library-${group}-value`)).toHaveTextContent('Todos');
      expect(screen.queryByTestId(`library-${group}-clear`)).toBeNull();
      expect(screen.queryByTestId(`library-${group}-sheet`)).toBeNull();
    }
    expect(screen.getByTestId('library-type')).toHaveProp('accessibilityLabel', 'Tipo: Todos');
  });

  it('filters by type, and shows the type on each row', async () => {
    await render(<ExerciseLibrary />);
    await fireEvent.press(screen.getByTestId('library-type'));
    expect(screen.getByTestId('library-type-sheet')).toBeTruthy();
    expect(screen.getByTestId('library-type-all')).toHaveProp('accessibilityState', {
      checked: true,
      selected: true,
    });
    await fireEvent.press(screen.getByTestId('library-type-CORE'));
    // Picking closes the sheet and shows the value.
    expect(screen.queryByTestId('library-type-sheet')).toBeNull();
    expect(screen.getByTestId('library-type-value')).toHaveTextContent('Core');
    expect(screen.getByTestId('library-result-count')).toHaveTextContent('8 ejercicios');
    expect(screen.getByText('Plancha frontal')).toBeTruthy();
    expect(screen.queryByText('Sentadilla trasera')).toBeNull();

    await pick('type', 'MOBILITY');
    expect(screen.getByTestId('library-result-count')).toHaveTextContent('4 ejercicios');
    expect(screen.getAllByText(/· Movilidad\/Flexibilidad$/)).toHaveLength(4);
  });

  it('clears one dropdown with one tap on its ✕', async () => {
    await render(<ExerciseLibrary />);
    await pick('type', 'CORE');
    await pick('equipment', 'bodyweight');
    expect(screen.getByTestId('library-type-clear')).toHaveProp(
      'accessibilityLabel',
      'Quitar filtro: Tipo',
    );
    await fireEvent.press(screen.getByTestId('library-type-clear'));
    expect(screen.getByTestId('library-type-value')).toHaveTextContent('Todos');
    expect(screen.queryByTestId('library-type-clear')).toBeNull();
    // The other dropdown keeps its value.
    expect(screen.getByTestId('library-equipment-value')).toHaveTextContent('Sin equipo');
  });

  it('closes the sheet without changing the filter', async () => {
    await render(<ExerciseLibrary />);
    await fireEvent.press(screen.getByTestId('library-muscle'));
    await fireEvent.press(screen.getByTestId('library-muscle-close'));
    expect(screen.queryByTestId('library-muscle-sheet')).toBeNull();
    expect(screen.getByTestId('library-muscle-value')).toHaveTextContent('Todos');
    expect(builtInNames()).toBe(65);
  });

  it('combines type, muscle and equipment, then clears them', async () => {
    await render(<ExerciseLibrary />);
    await pick('type', 'STRENGTH');
    await pick('muscle', 'glutes');
    await pick('equipment', 'bodyweight');
    // Glute strength work with no equipment: lunges, bridges, hip thrust…
    expect(screen.getByText('Puente de glúteos')).toBeTruthy();
    // A muscle chip hides your own exercises (their muscle is free text).
    expect(screen.queryByText('Sentadilla Zercher')).toBeNull();
    expect(screen.queryByText('Sentadilla trasera')).toBeNull();

    await fireEvent.press(screen.getByTestId('library-clear-filters'));
    expect(builtInNames()).toBe(65);
    expect(screen.getByText('Sentadilla Zercher')).toBeTruthy();
    expect(screen.queryByTestId('library-result-count')).toBeNull();
  });

  it('says so when nothing matches', async () => {
    await render(<ExerciseLibrary />);
    await fireEvent.changeText(screen.getByTestId('library-search'), 'natación');
    expect(screen.getByTestId('library-result-count')).toHaveTextContent(
      'Ningún ejercicio coincide. Prueba otro nombre o quita filtros.',
    );
    expect(builtInNames()).toBe(0);
  });

  it('reads in English', async () => {
    mockLanguage = 'en';
    await render(<ExerciseLibrary />);
    expect(screen.getByTestId('library-type-value')).toHaveTextContent('All');
    await fireEvent.press(screen.getByTestId('library-equipment'));
    expect(screen.getByTestId('library-equipment-bodyweight')).toHaveTextContent('No equipment');
    await fireEvent.press(screen.getByTestId('library-equipment-close'));
    await pick('type', 'CARDIO');
    expect(screen.getByTestId('library-type-value')).toHaveTextContent('Cardio');
    expect(screen.getByTestId('library-result-count')).toHaveTextContent('5 exercises');
    expect(screen.getByTestId('library-type-clear')).toHaveProp(
      'accessibilityLabel',
      'Clear filter: Type',
    );
  });
});
