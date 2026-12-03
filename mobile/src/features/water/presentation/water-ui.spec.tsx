import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { useDashboardStore } from '@/features/dashboard/application/dashboard.store';
import { useHealthConnectStore } from '@/features/health-connect/application/health-connect.store';

import { useWaterStore } from '../application/water.store';
import { WaterCard } from './WaterCard';
import { WaterGoalSettings } from './WaterGoalSettings';

let mockLanguage: 'en' | 'es' = 'es';
let mockAccess = 'active';
let mockTraining = false;
let mockLoggedMl = 0;
let mockGoalMl: number | null = null;
const mockWriteGoal = jest.fn((_user: string, ml: number | null) => {
  mockGoalMl = ml;
  return Promise.resolve();
});

jest.mock('@/features/authentication', () => ({
  ...jest.requireActual('@/features/authentication'),
  useSession: () => ({ session: { user: { id: 'u1' } } }),
  requireSessionSnapshot: () => ({ userId: 'u1', accessToken: 't', generation: 1 }),
  isSessionCurrent: () => true,
}));
jest.mock('@/shared/application/view-clock', () => ({ useViewDay: () => '2026-12-03' }));
jest.mock('@/shared/application/use-entitlement-access', () => ({
  useEntitlementAccess: () => ({ mode: mockAccess, userId: 'u1' }),
}));
jest.mock('@/features/weekly-plan/domain/adherence', () => ({
  effectivePlanDay: () =>
    mockTraining
      ? { day: { workout: { kind: 'TRAINING' } } }
      : { day: { workout: { kind: 'RECOVERY' } } },
}));
jest.mock('../infrastructure/water-log.repository', () => ({
  loggedWaterMl: () => Promise.resolve(mockLoggedMl),
  addGlass: () => {
    mockLoggedMl += 250;
    return Promise.resolve();
  },
  removeLatestGlass: () => {
    mockLoggedMl = Math.max(0, mockLoggedMl - 250);
    return Promise.resolve();
  },
}));
jest.mock('../infrastructure/water-goal.repository', () => ({
  readWaterGoal: () => Promise.resolve(mockGoalMl),
  writeWaterGoal: (user: string, ml: number | null) => mockWriteGoal(user, ml),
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

function setSex(sex: 'MALE' | 'FEMALE' | null) {
  useDashboardStore.setState({
    data: sex ? { assessment: { engineInput: { subject: { sex } } } } : null,
  } as never);
}

async function renderCard() {
  await render(<WaterCard />);
  // The store loads today's glasses and the goal on mount.
  await act(async () => {
    await Promise.resolve();
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  mockLanguage = 'es';
  mockAccess = 'active';
  mockTraining = false;
  mockLoggedMl = 0;
  mockGoalMl = null;
  setSex('MALE');
  useWaterStore.setState({ userId: null, date: null, loggedMl: 0, goalOverrideMl: null });
  // No Health Connect at all on this phone.
  useHealthConnectStore.setState({ userId: null, status: 'off', granted: [], totals: null });
});

// ADR-P048 amendment 3: water in glasses for everyone, with or without a watch.
describe('Inicio water card', () => {
  it('shows without Health Connect: glasses toward the suggested goal, and the ml', async () => {
    await renderCard();
    expect(screen.getByTestId('home-water')).toBeOnTheScreen();
    expect(screen.getByTestId('home-water-count')).toHaveTextContent('0 de 8 vasos');
    expect(screen.getByTestId('home-water-ml')).toHaveTextContent(/^\(0\sml\)$/);
    expect(screen.queryByTestId('home-water-health')).toBeNull();
  });

  it('+1 vaso and −1 change the count; −1 is off at zero', async () => {
    await renderCard();
    expect(screen.getByTestId('home-water-remove')).toBeDisabled();
    await fireEvent.press(screen.getByTestId('home-water-add'));
    await fireEvent.press(screen.getByTestId('home-water-add'));
    await fireEvent.press(screen.getByTestId('home-water-add'));
    expect(screen.getByTestId('home-water-count')).toHaveTextContent('3 de 8 vasos');
    expect(screen.getByTestId('home-water-ml')).toHaveTextContent(/^\(750\sml\)$/);
    await fireEvent.press(screen.getByTestId('home-water-remove'));
    expect(screen.getByTestId('home-water-count')).toHaveTextContent('2 de 8 vasos');
  });

  it('names its buttons for screen readers', async () => {
    await renderCard();
    expect(screen.getByTestId('home-water-add')).toHaveProp(
      'accessibilityLabel',
      'Añadir un vaso de agua',
    );
    expect(screen.getByTestId('home-water-remove')).toHaveProp(
      'accessibilityLabel',
      'Quitar un vaso de agua',
    );
    expect(screen.getByTestId('home-water-ring')).toHaveProp(
      'accessibilityLabel',
      'Agua de hoy: 0 de 8 vasos',
    );
  });

  it('suggests 7 glasses for women and 2 more on a training day', async () => {
    setSex('FEMALE');
    mockTraining = true;
    await renderCard();
    expect(screen.getByTestId('home-water-count')).toHaveTextContent('0 de 9 vasos');
    expect(screen.getByTestId('home-water-training')).toHaveTextContent(
      'Hoy entrenas: la meta sugerida suma 2 vasos.',
    );
  });

  it("uses the person's own goal when set", async () => {
    mockGoalMl = 3000;
    mockTraining = true;
    await renderCard();
    expect(screen.getByTestId('home-water-count')).toHaveTextContent('0 de 12 vasos');
    expect(screen.queryByTestId('home-water-training')).toBeNull();
  });

  it("adds Health Connect's hydration to what was logged by hand", async () => {
    mockLoggedMl = 250;
    useHealthConnectStore.setState({
      userId: 'u1',
      status: 'connected',
      granted: ['Hydration'],
      totals: { steps: null, activeKcal: null, hydrationMl: 500 },
    });
    await renderCard();
    expect(screen.getByTestId('home-water-count')).toHaveTextContent('3 de 8 vasos');
    expect(screen.getByTestId('home-water-ml')).toHaveTextContent(/^\(750\sml\)$/);
    expect(screen.getByTestId('home-water-health')).toHaveTextContent(
      /^Incluye 500\sml de Health Connect$/,
    );
  });

  it('read-only: shows the total, hides +1 / −1', async () => {
    mockAccess = 'read-only';
    mockLoggedMl = 500;
    await renderCard();
    expect(screen.getByTestId('home-water-count')).toHaveTextContent('2 de 8 vasos');
    expect(screen.queryByTestId('home-water-add')).toBeNull();
    expect(screen.queryByTestId('home-water-remove')).toBeNull();
  });

  it('English: same card', async () => {
    mockLanguage = 'en';
    await renderCard();
    expect(screen.getByTestId('home-water-count')).toHaveTextContent('0 of 8 glasses');
    expect(screen.getByTestId('home-water-add')).toHaveTextContent('+1 glass');
  });
});

describe('Perfil water goal', () => {
  async function renderGoal() {
    await render(<WaterGoalSettings />);
    await act(async () => {
      await Promise.resolve();
    });
  }

  it('shows the suggested goal in glasses and ml, and where it comes from', async () => {
    await renderGoal();
    expect(screen.getByTestId('profile-water-goal-line')).toHaveTextContent(
      /^Meta: 8 vasos \(2000\sml\) — sugerida$/,
    );
    expect(
      screen.getByText(
        'Sugerida según recomendaciones generales de hidratación (EFSA). Puedes ajustarla.',
      ),
    ).toBeOnTheScreen();
    expect(JSON.stringify(screen.toJSON())).not.toMatch(/no es una recomendación/);
    expect(screen.queryByTestId('profile-water-goal-suggested')).toBeNull();
  });

  it('sets an own goal in glasses (saved in ml), then goes back to the suggestion', async () => {
    await renderGoal();
    await fireEvent.press(screen.getByTestId('profile-water-goal-stepper-more'));
    await fireEvent.press(screen.getByTestId('profile-water-goal-stepper-more'));
    await fireEvent.press(screen.getByTestId('profile-water-goal-save'));
    expect(mockWriteGoal).toHaveBeenLastCalledWith('u1', 2500);
    // The confirmation survives the form re-seeding with the new goal.
    expect(screen.getByTestId('profile-water-goal-message')).toHaveTextContent(
      'Meta guardada: 10 vasos',
    );
    expect(screen.getByTestId('profile-water-goal-line')).toHaveTextContent(
      /^Meta: 10 vasos \(2500\sml\)$/,
    );
    await fireEvent.press(screen.getByTestId('profile-water-goal-suggested'));
    expect(mockWriteGoal).toHaveBeenLastCalledWith('u1', null);
    expect(screen.getByTestId('profile-water-goal-line')).toHaveTextContent(/— sugerida$/);
  });

  it('keeps the stepper between 4 and 20 glasses', async () => {
    mockGoalMl = 1000;
    await renderGoal();
    expect(screen.getByTestId('profile-water-goal-stepper')).toHaveTextContent('4');
    expect(screen.getByTestId('profile-water-goal-stepper-less')).toBeDisabled();
    mockGoalMl = 5000;
    await act(async () => {
      await useWaterStore.getState().load('2026-12-03');
    });
    expect(screen.getByTestId('profile-water-goal-stepper')).toHaveTextContent('20');
    expect(screen.getByTestId('profile-water-goal-stepper-more')).toBeDisabled();
  });
});
