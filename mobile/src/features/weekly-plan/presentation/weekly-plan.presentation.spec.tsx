import { fireEvent, render, screen } from '@testing-library/react-native';

import { PlanChangePrompt } from './PlanChangePrompt';

const mockConfirm = jest.fn().mockResolvedValue(true);
const mockDismiss = jest.fn();
let mockPending: string[] = [];
let mockCurrent: unknown = null;

jest.mock('../application/weekly-plan.store', () => ({
  useWeeklyPlanStore: (select: (state: Record<string, unknown>) => unknown) =>
    select({
      pendingChanges: mockPending,
      current: mockCurrent,
      confirmRegenerate: mockConfirm,
      dismissChanges: mockDismiss,
    }),
}));
jest.mock('@/shared/localization', () => {
  const { es } = jest.requireActual('@/shared/localization/resources/es') as {
    es: Record<string, string>;
  };
  const format = jest.requireActual('@/shared/localization/format');
  return {
    formatNumber: format.formatNumber,
    formatQuantity: format.formatQuantity,
    formatKcal: format.formatKcal,
    formatKcalQuantity: format.formatKcalQuantity,
    formatDate: format.formatDate,
    interpolate: format.interpolate,
    useLocalization: () => ({ language: 'es', t: (key: string) => es[key] ?? key }),
  };
});

beforeEach(() => {
  mockConfirm.mockClear();
  mockDismiss.mockClear();
  mockPending = [];
});

describe('PlanChangePrompt (ADR-P042 D3)', () => {
  it('renders nothing without pending changes', async () => {
    await render(<PlanChangePrompt />);
    expect(screen.queryByTestId('plan-change-prompt')).toBeNull();
  });

  it('names the changes and confirms or dismisses', async () => {
    mockPending = ['trainingDays', 'injuries'];
    await render(<PlanChangePrompt />);
    expect(
      screen.getByText(
        'Cambiaste tus días de entrenamiento, tus lesiones. Puedes rehacer el plan desde hoy o mantenerlo hasta el lunes.',
      ),
    ).toBeTruthy();
    await fireEvent.press(screen.getByTestId('plan-change-confirm'));
    expect(mockConfirm).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByTestId('plan-change-dismiss'));
    expect(mockDismiss).toHaveBeenCalledTimes(1);
  });

  // v8.1 round 2 (item 7): the Dominican dish plan is offered, not blamed on the person.
  it('offers the dish plan without saying the country changed', async () => {
    mockPending = ['dishPlan'];
    await render(<PlanChangePrompt />);
    expect(screen.getByTestId('plan-change-dish-plan')).toHaveTextContent(
      'Tu plan ya puede usar platos dominicanos. Puedes rehacerlo desde hoy o mantenerlo hasta el lunes.',
    );
    expect(screen.queryByText(/Cambiaste|tu país/)).toBeNull();
  });

  // ADR-P040 Addendum v10-A R6: a weigh-in or evaluation change moved the targets.
  it('offers new targets in its own sentence, never as an input the person changed', async () => {
    mockPending = ['targets'];
    await render(<PlanChangePrompt />);
    expect(screen.getByTestId('plan-change-targets')).toHaveTextContent(
      'Tu último peso o tu evaluación cambiaron tus objetivos de calorías y macros.',
    );
    expect(screen.queryByText(/Cambiaste/)).toBeNull();
  });

  // ADR-P040 D11: two strong weeks earned one more training day.
  it('offers one more training day with its number', async () => {
    mockPending = ['moreDays'];
    mockCurrent = {
      notes: [{ code: 'plan.days.proposal', params: { days: 4 } }],
      plan: { inputs: { trainingDays: 3 } },
    };
    await render(<PlanChangePrompt />);
    expect(screen.getByTestId('plan-change-more-days')).toHaveTextContent(
      /dos semanas seguidas. ¿Subimos a 4 entrenamientos por semana desde hoy?/,
    );
    expect(screen.queryByText(/^Cambiaste/)).toBeNull();
    await fireEvent.press(screen.getByTestId('plan-change-confirm'));
    expect(mockConfirm).toHaveBeenCalledTimes(1);
    mockCurrent = null;
  });
});
