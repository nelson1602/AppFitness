import { fireEvent, render, screen } from '@testing-library/react-native';
import { Linking } from 'react-native';

import { DEFAULT_REMINDER_SETTINGS, type ReminderSettings } from '../domain/reminder-plan';
import { ReminderSettingsScreen } from './ReminderSettingsScreen';

let mockLanguage: 'en' | 'es' = 'es';
let mockMode = 'active';
let mockState: {
  status: string;
  settings: ReminderSettings;
  permission: string | null;
};
const mockLoad = jest.fn();
const mockSetEnabled = jest.fn();
const mockUpdate = jest.fn();

jest.mock('../reminders-runtime', () => ({
  useReminderSettingsStore: () => ({
    ...mockState,
    load: mockLoad,
    setEnabled: mockSetEnabled,
    update: mockUpdate,
  }),
}));
jest.mock('@/shared/application/use-entitlement-access', () => ({
  useEntitlementAccess: () => ({ mode: mockMode, userId: 'u1' }),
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

const ON: ReminderSettings = {
  ...DEFAULT_REMINDER_SETTINGS,
  mealsEnabled: true,
  trainingEnabled: true,
};

beforeEach(() => {
  jest.clearAllMocks();
  mockLanguage = 'es';
  mockMode = 'active';
  mockState = { status: 'ready', settings: DEFAULT_REMINDER_SETTINGS, permission: 'undetermined' };
});

// ADR-P050 items 4 to 7.
describe('Perfil → Recordatorios', () => {
  it('loads on open; both switches off by default, with the permission explained', async () => {
    await render(<ReminderSettingsScreen />);
    expect(mockLoad).toHaveBeenCalledTimes(1);
    const meals = screen.getByTestId('reminders-meals-switch');
    expect(meals.props.accessibilityRole).toBe('switch');
    expect(meals.props.accessibilityState).toEqual({ checked: false, disabled: false });
    expect(screen.getByText(/Te pediremos permiso para enviar notificaciones/)).toBeOnTheScreen();
    expect(screen.queryByTestId('reminders-time-LUNCH')).toBeNull();
  });

  it('a switch turns its reminders on', async () => {
    await render(<ReminderSettingsScreen />);
    await fireEvent.press(screen.getByTestId('reminders-meals-switch'));
    expect(mockSetEnabled).toHaveBeenCalledWith('meals', true);
    await fireEvent.press(screen.getByTestId('reminders-training-switch'));
    expect(mockSetEnabled).toHaveBeenCalledWith('training', true);
  });

  it('on: the default times, editable, saved when valid', async () => {
    mockState = { ...mockState, settings: ON, permission: 'granted' };
    await render(<ReminderSettingsScreen />);
    expect(screen.getByTestId('reminders-time-BREAKFAST').props.value).toBe('07:30');
    expect(screen.getByTestId('reminders-time-DINNER').props.value).toBe('19:30');
    expect(screen.getByTestId('reminders-time-training').props.value).toBe('17:30');

    const lunch = screen.getByTestId('reminders-time-LUNCH');
    await fireEvent.changeText(lunch, '13:15');
    await fireEvent(lunch, 'blur');
    expect(mockUpdate).toHaveBeenCalledWith({
      mealTimes: { ...ON.mealTimes, LUNCH: '13:15' },
    });
  });

  it('an invalid time is not saved and says how to write it', async () => {
    mockState = { ...mockState, settings: ON, permission: 'granted' };
    await render(<ReminderSettingsScreen />);
    const training = screen.getByTestId('reminders-time-training');
    await fireEvent.changeText(training, '7.30');
    await fireEvent(training, 'blur');
    expect(mockUpdate).not.toHaveBeenCalled();
    expect(screen.getByTestId('reminders-time-training-error')).toHaveTextContent(
      'Usa el formato HH:MM, por ejemplo 07:30.',
    );
  });

  it('quiet hours: off by default; turning them on offers 22:00 to 07:00', async () => {
    await render(<ReminderSettingsScreen />);
    await fireEvent.press(screen.getByTestId('reminders-quiet-switch'));
    expect(mockUpdate).toHaveBeenCalledWith({ quietHours: { start: '22:00', end: '07:00' } });
  });

  it('permission denied: says so and offers the phone settings', async () => {
    const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
    mockState = { ...mockState, permission: 'denied' };
    await render(<ReminderSettingsScreen />);
    expect(screen.getByText('Las notificaciones están desactivadas')).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('reminders-open-settings'));
    expect(openSettings).toHaveBeenCalledTimes(1);
  });

  it('read-only: says reminders are part of Pro, and the switches are off and disabled', async () => {
    mockMode = 'read-only';
    mockState = { ...mockState, settings: ON };
    await render(<ReminderSettingsScreen />);
    expect(screen.getByText('Los recordatorios son parte de Pro')).toBeOnTheScreen();
    expect(screen.getByTestId('reminders-meals-switch').props.accessibilityState).toEqual({
      checked: false,
      disabled: true,
    });
  });

  it('English', async () => {
    mockLanguage = 'en';
    await render(<ReminderSettingsScreen />);
    expect(screen.getByText('Meals')).toBeOnTheScreen();
    expect(screen.getByText('Quiet hours')).toBeOnTheScreen();
    expect(
      screen.getByText('Reminders are created on this phone. Nothing is sent to our servers.'),
    ).toBeOnTheScreen();
  });
});
