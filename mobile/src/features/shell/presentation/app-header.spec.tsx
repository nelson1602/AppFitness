import { fireEvent, render, screen } from '@testing-library/react-native';
import { Platform } from 'react-native';

import type { AppNotification } from '@/features/notifications';

import { AppHeader } from './app-header';
import { notificationTime } from './notification-list';

let mockLanguage: 'en' | 'es' = 'en';
let mockNotifications: AppNotification[] = [];
let mockReadIds: string[] = [];
const mockMarkRead = jest.fn();
let mockFontScale = 1;

jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({
  __esModule: true,
  default: () => ({ fontScale: mockFontScale, height: 800, scale: 1, width: 400 }),
}));
jest.mock('expo-router', () => ({ router: { navigate: jest.fn() } }));
jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 20, bottom: 0, left: 0, right: 0 }),
}));
jest.mock('@/features/authentication', () => ({
  useSession: () => ({
    status: 'authenticated',
    session: { user: { id: 'user-1', username: 'Nelson' } },
  }),
}));
jest.mock('@/features/dashboard/application/use-home-data', () => ({
  useHomeData: () => ({ summary: null, notifications: mockNotifications }),
}));
jest.mock('@/features/notifications/application/notifications.store', () => ({
  useNotificationsStore: (
    select: (state: { readIds: string[]; markRead: typeof mockMarkRead }) => unknown,
  ) => select({ readIds: mockReadIds, markRead: mockMarkRead }),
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

const TODAY: AppNotification = {
  id: 'today-training:2026-10-23',
  kind: 'today-training',
  target: 'workouts',
  ageDays: 0,
};
const WEIGH: AppNotification = {
  id: 'weigh-in:2026-10-19',
  kind: 'weigh-in',
  target: 'progress',
  ageDays: 9,
};

function header(name: string) {
  return { routeName: name };
}

function navigate() {
  return jest.requireMock<{ router: { navigate: jest.Mock } }>('expo-router').router.navigate;
}

beforeEach(() => {
  jest.clearAllMocks();
  mockLanguage = 'en';
  mockNotifications = [TODAY, WEIGH];
  mockReadIds = [];
  mockFontScale = 1;
});

describe('AppHeader at large text (v8 Block 5)', () => {
  it('keeps the title beside the avatar and bell at default text size', async () => {
    await render(<AppHeader {...header('workouts')} />);

    expect(screen.getByTestId('header-titles')).toHaveStyle({ flex: 1 });
    expect(screen.getByTestId('app-header')).not.toHaveStyle({ flexWrap: 'wrap' });
  });

  it('gives the date and title a full-width line at 200% so no word breaks', async () => {
    mockFontScale = 2;
    await render(<AppHeader {...header('workouts')} />);

    expect(screen.getByTestId('app-header')).toHaveStyle({ flexWrap: 'wrap' });
    expect(screen.getByTestId('header-titles')).toHaveStyle({ flexBasis: '100%' });
    expect(screen.getByRole('header', { name: 'Workouts' })).toBeOnTheScreen();
    expect(screen.getByTestId('header-bell')).toBeOnTheScreen();
  });
});

describe('AppHeader (ADR-P039)', () => {
  it('greets the person by name on Inicio, under the date', async () => {
    mockLanguage = 'es';
    await render(<AppHeader {...header('dashboard')} />);

    expect(screen.getByRole('header', { name: 'Hola, Nelson' })).toBeOnTheScreen();
  });

  it('names the tab on every other tab', async () => {
    await render(<AppHeader {...header('progress')} />);

    expect(screen.getByRole('header', { name: 'Progress' })).toBeOnTheScreen();
  });

  it('counts the unread notifications in the bell, in words and as a badge', async () => {
    mockReadIds = [WEIGH.id];
    await render(<AppHeader {...header('dashboard')} />);

    expect(screen.getByRole('button', { name: 'Notifications, 1 unread' })).toBeOnTheScreen();
    // The badge is hidden from assistive technology: the bell's name says it.
    expect(
      screen.getByTestId('header-bell-badge', { includeHiddenElements: true }),
    ).toHaveTextContent('1');
  });

  it('shows no badge once everything is read', async () => {
    mockReadIds = [TODAY.id, WEIGH.id];
    await render(<AppHeader {...header('dashboard')} />);

    expect(screen.getByRole('button', { name: 'Notifications, 0 unread' })).toBeOnTheScreen();
    expect(screen.queryByTestId('header-bell-badge', { includeHiddenElements: true })).toBeNull();
  });

  it('has no bell on Web, where the read state cannot be stored (D2)', async () => {
    const os = jest.replaceProperty(Platform, 'OS', 'web');
    await render(<AppHeader {...header('dashboard')} />);

    expect(screen.queryByTestId('header-bell')).toBeNull();
    os.restore();
  });
});

describe('NotificationList (ADR-P039 D4)', () => {
  async function open() {
    await render(<AppHeader {...header('dashboard')} />);
    await fireEvent.press(screen.getByTestId('header-bell'));
  }

  it('lists each notification with its unread state spoken, not only shown', async () => {
    mockReadIds = [WEIGH.id];
    await open();

    expect(screen.getByRole('header', { name: 'Notifications' })).toBeOnTheScreen();
    const unread = screen.getByTestId('notification-today-training');
    expect(unread.props.accessibilityHint).toBe('Unread');
    expect(
      screen.getByTestId('notification-today-training-unread', { includeHiddenElements: true }),
    ).toBeOnTheScreen();
    const read = screen.getByTestId('notification-weigh-in');
    expect(read.props.accessibilityHint).toBeUndefined();
    expect(
      screen.queryByTestId('notification-weigh-in-unread', { includeHiddenElements: true }),
    ).toBeNull();
  });

  it('opens the notification’s tab and marks it read', async () => {
    await open();
    await fireEvent.press(screen.getByTestId('notification-weigh-in'));

    expect(mockMarkRead).toHaveBeenCalledWith([WEIGH.id]);
    expect(navigate()).toHaveBeenCalledWith('/progress');
    expect(screen.queryByTestId('notifications-list')).toBeNull();
  });

  it("marks every unread one read with 'Mark all as read'", async () => {
    await open();
    await fireEvent.press(screen.getByTestId('notifications-mark-all'));

    expect(mockMarkRead).toHaveBeenCalledWith([TODAY.id, WEIGH.id]);
    expect(navigate()).not.toHaveBeenCalled();
  });

  it("offers no 'Mark all as read' when nothing is unread, and closes", async () => {
    mockReadIds = [TODAY.id, WEIGH.id];
    await open();

    expect(screen.queryByTestId('notifications-mark-all')).toBeNull();
    await fireEvent.press(screen.getByTestId('notifications-close'));
    expect(screen.queryByTestId('notifications-list')).toBeNull();
  });

  it('dates each notification like the design (Hoy, Hace N días), in Spanish', async () => {
    mockLanguage = 'es';
    await open();

    expect(screen.getByTestId('notification-today-training-time')).toHaveTextContent('Hoy');
    expect(screen.getByTestId('notification-weigh-in-time')).toHaveTextContent('Hace 9 días');
    expect(screen.getByTestId('notification-weigh-in').props.accessibilityLabel).toBe(
      'Registra tu peso. Hace 9 días. Pésate en ayunas para ver tu progreso de la semana.',
    );
  });

  it('says so when there is nothing, in Spanish', async () => {
    mockLanguage = 'es';
    mockNotifications = [];
    await open();

    expect(screen.getByText('No tienes notificaciones.')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Cerrar' })).toBeOnTheScreen();
  });

  // ADR-P034 Amendment A item 6 (FEATURE-023 S-B): read-only's single item.
  it('read-only: one undated "Activa Pro" item that opens the subscription screen', async () => {
    mockLanguage = 'es';
    mockNotifications = [
      { id: 'activate-pro', kind: 'activate-pro', target: 'subscription', ageDays: null },
    ];
    await open();

    const item = screen.getByTestId('notification-activate-pro');
    expect(item.props.accessibilityLabel).toBe(
      'Activa Pro para seguir registrando. Tus datos siguen guardados. Con Pro vuelves a registrar y tu plan se actualiza.',
    );
    expect(screen.queryByTestId('notification-activate-pro-time')).toBeNull();
    await fireEvent.press(item);
    expect(mockMarkRead).toHaveBeenCalledWith(['activate-pro']);
    expect(navigate()).toHaveBeenCalledWith('/subscription');
  });
});

describe('notificationTime', () => {
  const { es } = jest.requireActual('@/shared/localization/resources/es');
  const t = (key: keyof typeof es) => es[key];

  it.each([
    [0, 'Hoy'],
    [1, 'Ayer'],
    [12, 'Hace 12 días'],
    [null, null],
  ] as const)('words %s days as %s', (ageDays, expected) => {
    expect(notificationTime(ageDays, t, 'es')).toBe(expected);
  });
});
