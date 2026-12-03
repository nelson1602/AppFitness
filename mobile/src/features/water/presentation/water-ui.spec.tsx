import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { useDashboardStore } from '@/features/dashboard/application/dashboard.store';
import { useHealthConnectStore } from '@/features/health-connect/application/health-connect.store';
import type { WaterLogSource, WaterUnit } from '@/shared/infrastructure/database/types';

import { useWaterStore } from '../application/water.store';
import { WaterCard } from './WaterCard';
import { WaterGoalSettings } from './WaterGoalSettings';
import { WaterTodayScreen } from './WaterTodayScreen';

interface MockLog {
  id: string;
  date: string;
  ml: number;
  source: WaterLogSource;
  loggedAt: string;
  syncStatus: 'pending' | 'synced' | 'conflict';
}

let mockLanguage: 'en' | 'es' = 'es';
let mockAccess = 'active';
let mockTraining = false;
let mockLogs: MockLog[] = [];
let mockProfile: { waterGoalMl: number | null; waterUnit: WaterUnit } | null = null;
let mockLegacyGoal: number | null = null;
let mockNextId = 0;
const mockAdd = jest.fn();
const mockUpdate = jest.fn();
const mockDelete = jest.fn();
const mockSaveProfile = jest.fn();
const mockPush = jest.fn();

jest.mock('expo-router', () => ({ router: { push: (href: string) => mockPush(href) } }));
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
jest.mock('@/features/profile', () => ({
  getMyProfile: () => Promise.resolve(mockProfile),
  saveMyProfile: (input: { waterGoalMl?: number | null; waterUnit?: WaterUnit }) => {
    mockSaveProfile(input);
    mockProfile = { waterGoalMl: null, waterUnit: 'GLASS', ...mockProfile, ...input };
    return Promise.resolve(mockProfile);
  },
}));
jest.mock('../infrastructure/water-log.repository', () => ({
  listWaterLogs: (_user: string, date: string) =>
    Promise.resolve(mockLogs.filter((log) => log.date === date)),
  addWaterLog: (_user: string, input: { date: string; ml: number; source: WaterLogSource }) => {
    mockAdd(input);
    if (mockAccess === 'read-only') return Promise.reject(new Error('Subscription required'));
    mockNextId += 1;
    mockLogs.push({
      id: `w${mockNextId}`,
      ...input,
      loggedAt: `2026-12-03T1${mockNextId}:00:00.000Z`,
      syncStatus: 'pending',
    });
    return Promise.resolve();
  },
  updateWaterLog: (_user: string, id: string, ml: number) => {
    mockUpdate(id, ml);
    mockLogs = mockLogs.map((log) => (log.id === id ? { ...log, ml } : log));
    return Promise.resolve();
  },
  deleteWaterLog: (_user: string, id: string) => {
    mockDelete(id);
    mockLogs = mockLogs.filter((log) => log.id !== id);
    return Promise.resolve();
  },
}));
jest.mock('../infrastructure/water-goal.repository', () => ({
  readLegacyWaterGoal: () => Promise.resolve(mockLegacyGoal),
  clearLegacyWaterGoal: () => {
    mockLegacyGoal = null;
    return Promise.resolve();
  },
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

const log = (id: string, ml: number, hour: number, source: WaterLogSource = 'QUICK'): MockLog => ({
  id,
  date: '2026-12-03',
  ml,
  source,
  loggedAt: `2026-12-03T${String(hour).padStart(2, '0')}:00:00.000Z`,
  syncStatus: 'synced',
});

function setSex(sex: 'MALE' | 'FEMALE' | null) {
  useDashboardStore.setState({
    data: sex
      ? { assessment: { engineInput: { subject: { sex } } }, sync: { lastSyncedAt: null } }
      : null,
  } as never);
}

async function settle() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

async function show(ui: React.ReactElement) {
  await render(ui);
  // The store loads today's drinks, the goal and the unit on mount.
  await settle();
}

beforeEach(() => {
  jest.clearAllMocks();
  mockLanguage = 'es';
  mockAccess = 'active';
  mockTraining = false;
  mockLogs = [];
  mockProfile = { waterGoalMl: null, waterUnit: 'GLASS' };
  mockLegacyGoal = null;
  mockNextId = 0;
  setSex('MALE');
  useWaterStore.setState({
    userId: null,
    date: null,
    logs: [],
    goalOverrideMl: null,
    unit: 'GLASS',
    ready: false,
  });
  // No Health Connect at all on this phone.
  useHealthConnectStore.setState({ userId: null, status: 'off', granted: [], totals: null });
});

// ADR-P048 amendment 3: water synced, in the person's unit, with or without a watch.
describe('Inicio water card', () => {
  it('shows without Health Connect: glasses toward the suggested goal, and the ml', async () => {
    await show(<WaterCard />);
    expect(screen.getByTestId('home-water-count')).toHaveTextContent('0 de 8 vasos');
    expect(screen.getByTestId('home-water-ml')).toHaveTextContent(/^\(0\sml\)$/);
    expect(screen.queryByTestId('home-water-health')).toBeNull();
    await fireEvent.press(screen.getByTestId('home-water-entries'));
    expect(mockPush).toHaveBeenCalledWith('/water');
  });

  it('+1 vaso logs a 250 ml QUICK drink and −1 removes the latest, at once', async () => {
    await show(<WaterCard />);
    expect(screen.getByTestId('home-water-remove')).toBeDisabled();
    await fireEvent.press(screen.getByTestId('home-water-add'));
    await fireEvent.press(screen.getByTestId('home-water-add'));
    await fireEvent.press(screen.getByTestId('home-water-add'));
    expect(mockAdd).toHaveBeenLastCalledWith({ date: '2026-12-03', ml: 250, source: 'QUICK' });
    expect(screen.getByTestId('home-water-count')).toHaveTextContent('3 de 8 vasos');
    expect(screen.getByTestId('home-water-ml')).toHaveTextContent(/^\(750\sml\)$/);
    await fireEvent.press(screen.getByTestId('home-water-remove'));
    expect(mockDelete).toHaveBeenCalledWith('w3');
    expect(screen.getByTestId('home-water-count')).toHaveTextContent('2 de 8 vasos');
  });

  it('names its buttons for screen readers', async () => {
    await show(<WaterCard />);
    expect(screen.getByTestId('home-water-add')).toHaveProp(
      'accessibilityLabel',
      'Añadir un vaso de agua (250 ml)',
    );
    expect(screen.getByTestId('home-water-remove')).toHaveProp(
      'accessibilityLabel',
      'Quitar el último registro de agua',
    );
    expect(screen.getByTestId('home-water-ring')).toHaveProp(
      'accessibilityLabel',
      'Agua de hoy: 0 de 8 vasos',
    );
  });

  it('in ml: "+250 ml", the count in ml and no extra ml caption', async () => {
    mockProfile = { waterGoalMl: null, waterUnit: 'ML' };
    await show(<WaterCard />);
    expect(screen.getByTestId('home-water-add')).toHaveTextContent(/^\+250\sml$/);
    await fireEvent.press(screen.getByTestId('home-water-add'));
    expect(mockAdd).toHaveBeenLastCalledWith({ date: '2026-12-03', ml: 250, source: 'QUICK' });
    expect(screen.getByTestId('home-water-count')).toHaveTextContent(/^250 de 2000\sml$/);
    expect(screen.queryByTestId('home-water-ml')).toBeNull();
  });

  it('in US fl oz: "+8 oz" logs 237 ml, read back as 8 oz', async () => {
    mockProfile = { waterGoalMl: null, waterUnit: 'OZ' };
    await show(<WaterCard />);
    expect(screen.getByTestId('home-water-add')).toHaveTextContent(/^\+8\soz$/);
    await fireEvent.press(screen.getByTestId('home-water-add'));
    expect(mockAdd).toHaveBeenLastCalledWith({ date: '2026-12-03', ml: 237, source: 'QUICK' });
    expect(screen.getByTestId('home-water-count')).toHaveTextContent(/^8 de 67,5\soz$/);
    expect(screen.getByTestId('home-water-ml')).toHaveTextContent(/^\(237\sml\)$/);
  });

  it('suggests 7 glasses for women and 2 more on a training day', async () => {
    setSex('FEMALE');
    mockTraining = true;
    await show(<WaterCard />);
    expect(screen.getByTestId('home-water-count')).toHaveTextContent('0 de 9 vasos');
    expect(screen.getByTestId('home-water-training')).toBeOnTheScreen();
  });

  it("uses the person's own goal (from the synced profile) when set", async () => {
    mockProfile = { waterGoalMl: 3000, waterUnit: 'GLASS' };
    mockTraining = true;
    await show(<WaterCard />);
    expect(screen.getByTestId('home-water-count')).toHaveTextContent('0 de 12 vasos');
    expect(screen.queryByTestId('home-water-training')).toBeNull();
  });

  it("adds Health Connect's water live, without storing it (no double count)", async () => {
    mockLogs = [log('a', 250, 9)];
    useHealthConnectStore.setState({
      userId: 'u1',
      status: 'connected',
      granted: ['Hydration'],
      totals: { steps: null, activeKcal: null, hydrationMl: 500 },
    });
    await show(<WaterCard />);
    expect(screen.getByTestId('home-water-count')).toHaveTextContent('3 de 8 vasos');
    expect(screen.getByTestId('home-water-health')).toHaveTextContent(
      /^Incluye 500\sml de Health Connect$/,
    );
    expect(mockAdd).not.toHaveBeenCalled();
    // −1 removes the person's own drink only; Health Connect's water stays.
    await fireEvent.press(screen.getByTestId('home-water-remove'));
    expect(screen.getByTestId('home-water-count')).toHaveTextContent('2 de 8 vasos');
  });

  it('updates when a finished sync brings drinks from another phone', async () => {
    await show(<WaterCard />);
    mockLogs = [log('srv-1', 250, 8), log('srv-2', 500, 9)];
    await act(async () => {
      useDashboardStore.setState({
        data: {
          assessment: { engineInput: { subject: { sex: 'MALE' } } },
          sync: { lastSyncedAt: '2026-12-03T12:00:00.000Z' },
        },
      } as never);
    });
    await settle();
    expect(screen.getByTestId('home-water-count')).toHaveTextContent('3 de 8 vasos');
  });

  it('read-only: shows the total and the entries link, hides +1 / −1', async () => {
    mockAccess = 'read-only';
    mockLogs = [log('a', 250, 9), log('b', 250, 10)];
    await show(<WaterCard />);
    expect(screen.getByTestId('home-water-count')).toHaveTextContent('2 de 8 vasos');
    expect(screen.queryByTestId('home-water-add')).toBeNull();
    expect(screen.queryByTestId('home-water-remove')).toBeNull();
    expect(screen.getByTestId('home-water-entries')).toBeOnTheScreen();
  });

  it('English: same card', async () => {
    mockLanguage = 'en';
    await show(<WaterCard />);
    expect(screen.getByTestId('home-water-count')).toHaveTextContent('0 of 8 glasses');
    expect(screen.getByTestId('home-water-add')).toHaveTextContent('+1 glass');
  });
});

describe("Today's water (edit or delete any entry)", () => {
  it('lists each drink in the unit; edits one to a typed amount', async () => {
    mockLogs = [log('a', 250, 9), log('b', 500, 11, 'MANUAL')];
    await show(<WaterTodayScreen />);
    expect(screen.getByTestId('water-today-total')).toHaveTextContent('3 vasos de 8 vasos');
    // Each row: "<time> · <amount>", then its buttons.
    expect(screen.getByTestId('water-entry-a')).toHaveTextContent(/· 1 vaso(?!s)/);
    expect(screen.getByTestId('water-entry-b')).toHaveTextContent(/· 2 vasos/);

    await fireEvent.press(screen.getByTestId('water-entry-a-edit'));
    await fireEvent.changeText(screen.getByTestId('water-entry-a-amount'), '1,5');
    await fireEvent.press(screen.getByTestId('water-entry-a-save'));
    expect(mockUpdate).toHaveBeenCalledWith('a', 375);
    expect(screen.getByTestId('water-entry-a')).toHaveTextContent(/· 1,5 vasos/);
  });

  it('deletes any entry, not only the latest', async () => {
    mockLogs = [log('a', 250, 9), log('b', 500, 11)];
    await show(<WaterTodayScreen />);
    await fireEvent.press(screen.getByTestId('water-entry-a-delete'));
    expect(mockDelete).toHaveBeenCalledWith('a');
    expect(screen.queryByTestId('water-entry-a')).toBeNull();
    expect(screen.getByTestId('water-entry-b')).toBeOnTheScreen();
  });

  it('adds a typed amount in the unit as a MANUAL drink, and refuses a bad one', async () => {
    mockProfile = { waterGoalMl: null, waterUnit: 'ML' };
    await show(<WaterTodayScreen />);
    await fireEvent.changeText(screen.getByTestId('water-today-amount'), '9000');
    await fireEvent.press(screen.getByTestId('water-today-add-save'));
    expect(mockAdd).not.toHaveBeenCalled();
    expect(screen.getByText(/hasta 5000\sml por registro/)).toBeOnTheScreen();

    await fireEvent.changeText(screen.getByTestId('water-today-amount'), '330');
    await fireEvent.press(screen.getByTestId('water-today-add-save'));
    expect(mockAdd).toHaveBeenCalledWith({ date: '2026-12-03', ml: 330, source: 'MANUAL' });
    expect(screen.getByTestId('water-entry-w1')).toHaveTextContent(/· 330\sml/);
  });

  it('names edit and delete for screen readers with the time and amount', async () => {
    mockLogs = [log('a', 250, 9)];
    await show(<WaterTodayScreen />);
    expect(screen.getByTestId('water-entry-a-delete').props.accessibilityLabel).toMatch(
      /^Eliminar el registro de las .+ \(1 vaso\)$/,
    );
  });

  it('read-only: entries stay visible, locked, under the notice', async () => {
    mockAccess = 'read-only';
    mockLogs = [log('a', 250, 9)];
    await show(<WaterTodayScreen />);
    expect(screen.getByTestId('subscription-access-notice')).toBeOnTheScreen();
    expect(screen.getByTestId('water-entry-a')).toBeOnTheScreen();
    expect(screen.queryByTestId('water-entry-a-edit')).toBeNull();
    expect(screen.queryByTestId('water-entry-a-delete')).toBeNull();
    expect(screen.queryByTestId('water-today-add')).toBeNull();
  });
});

describe('Perfil water goal and unit', () => {
  it('shows the suggested goal in glasses and ml, and where it comes from', async () => {
    await show(<WaterGoalSettings />);
    expect(screen.getByTestId('profile-water-goal-line')).toHaveTextContent(
      /^Meta: 8 vasos \(2000\sml\) — sugerida$/,
    );
    expect(
      screen.getByText(
        'Sugerida según recomendaciones generales de hidratación (EFSA). Puedes ajustarla.',
      ),
    ).toBeOnTheScreen();
    expect(screen.getByTestId('profile-water-unit-GLASS').props.accessibilityState).toMatchObject({
      checked: true,
    });
    expect(screen.queryByTestId('profile-water-goal-suggested')).toBeNull();
  });

  it('saves an own goal to the synced profile (in ml), then goes back to the suggestion', async () => {
    await show(<WaterGoalSettings />);
    await fireEvent.press(screen.getByTestId('profile-water-goal-stepper-more'));
    await fireEvent.press(screen.getByTestId('profile-water-goal-stepper-more'));
    await fireEvent.press(screen.getByTestId('profile-water-goal-save'));
    expect(mockSaveProfile).toHaveBeenLastCalledWith({ waterGoalMl: 2500 });
    expect(screen.getByTestId('profile-water-goal-message')).toHaveTextContent(
      'Meta guardada: 10 vasos',
    );
    expect(screen.getByTestId('profile-water-goal-line')).toHaveTextContent(
      /^Meta: 10 vasos \(2500\sml\)$/,
    );
    await fireEvent.press(screen.getByTestId('profile-water-goal-suggested'));
    expect(mockSaveProfile).toHaveBeenLastCalledWith({ waterGoalMl: null });
    expect(screen.getByTestId('profile-water-goal-line')).toHaveTextContent(/— sugerida$/);
  });

  it('switches the unit to oz: goal and stepper read in oz, the goal stays in ml', async () => {
    await show(<WaterGoalSettings />);
    await fireEvent.press(screen.getByTestId('profile-water-unit-OZ'));
    expect(mockSaveProfile).toHaveBeenLastCalledWith({ waterUnit: 'OZ' });
    expect(screen.getByTestId('profile-water-goal-line')).toHaveTextContent(
      /^Meta: 67,5\soz \(2000\sml\) — sugerida$/,
    );
    expect(screen.getByTestId('profile-water-goal-stepper')).toHaveTextContent(/68\soz/);
    await fireEvent.press(screen.getByTestId('profile-water-goal-stepper-more'));
    await fireEvent.press(screen.getByTestId('profile-water-goal-save'));
    // 72 oz, stored as whole ml.
    expect(mockSaveProfile).toHaveBeenLastCalledWith({ waterGoalMl: 2129 });
  });

  it('in ml: the stepper moves 250 ml at a time within 1000–5000', async () => {
    mockProfile = { waterGoalMl: 5000, waterUnit: 'ML' };
    await show(<WaterGoalSettings />);
    expect(screen.getByTestId('profile-water-goal-line')).toHaveTextContent(/^Meta: 5000\sml$/);
    expect(screen.getByTestId('profile-water-goal-stepper-more')).toBeDisabled();
    await fireEvent.press(screen.getByTestId('profile-water-goal-stepper-less'));
    await fireEvent.press(screen.getByTestId('profile-water-goal-save'));
    expect(mockSaveProfile).toHaveBeenLastCalledWith({ waterGoalMl: 4750 });
  });

  it('moves a goal an older build kept on this phone onto the synced profile, once', async () => {
    mockLegacyGoal = 2750;
    await show(<WaterGoalSettings />);
    expect(mockSaveProfile).toHaveBeenCalledWith({ waterGoalMl: 2750 });
    expect(mockLegacyGoal).toBeNull();
    expect(screen.getByTestId('profile-water-goal-line')).toHaveTextContent(
      /^Meta: 11 vasos \(2750\sml\)$/,
    );
  });
});
