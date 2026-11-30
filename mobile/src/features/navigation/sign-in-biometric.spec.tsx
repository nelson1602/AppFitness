import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import SignInScreen from '@/app/sign-in';

const mockReplace = jest.fn();
const mockSignIn = jest.fn();

jest.mock('expo-router', () => ({
  router: { replace: (href: string) => mockReplace(href), push: jest.fn() },
  Stack: { Screen: () => null },
}));

jest.mock('@/features/authentication', () => {
  // Plain field assignment: a TS parameter property trips babel-jest-hoist.
  class MockAuthError extends Error {
    reason: string;
    constructor(reason: string) {
      super(reason);
      this.reason = reason;
    }
  }
  return {
    AuthError: MockAuthError,
    signIn: (...args: unknown[]) => mockSignIn(...args),
    signUp: jest.fn(),
    getSession: () => mockSession,
    isBiometricLinked: () => Promise.resolve(mockLinked),
    useSession: () => ({ status: mockSessionStatus, session: null }),
    useBiometricCapability: () => mockCapability,
    unlockWithBiometrics: (...args: unknown[]) => mockUnlock(...args),
    BiometricLinkSheet: ({ onDone }: { onDone: () => void }) => {
      const { Pressable, Text } = jest.requireActual('react-native');
      return (
        <Pressable accessibilityRole="button" onPress={onDone} testID="mock-link-sheet">
          <Text>link sheet</Text>
        </Pressable>
      );
    },
  };
});

let mockSessionStatus: 'unauthenticated' | 'locked' = 'unauthenticated';
let mockCapability: { available: boolean; kind: 'face' | 'fingerprint' } | null = null;
const mockUnlock = jest.fn();
const VERIFIED = { user: { emailVerifiedAt: '2026-11-01T00:00:00.000Z' } };
let mockSession: typeof VERIFIED | null = null;
let mockLinked = false;

// ADR-P036 (Amendment A) on the sign-in screen.
describe('SignInScreen biometric sign-in', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSessionStatus = 'unauthenticated';
    mockCapability = null;
    mockSession = null;
    mockLinked = false;
    mockSignIn.mockResolvedValue({ status: 'authenticated', session: VERIFIED });
  });

  it('shows the hint, with the owner sentence, only while biometrics are not linked', async () => {
    mockCapability = { available: true, kind: 'fingerprint' };
    await render(<SignInScreen />);

    expect(
      screen.getByText('You can turn on Face ID or fingerprint when you sign in.'),
    ).toBeOnTheScreen();
    expect(screen.queryByTestId('button-biometric-unlock')).toBeNull();

    await fireEvent.press(screen.getByRole('button', { name: 'Create an account' }));
    expect(screen.queryByTestId('biometric-hint')).toBeNull();
  });

  it('shows no biometric hint or button where biometrics are unavailable', async () => {
    mockCapability = { available: false, kind: 'fingerprint' };
    mockSessionStatus = 'locked';
    await render(<SignInScreen />);

    expect(screen.queryByTestId('biometric-hint')).toBeNull();
    expect(screen.queryByTestId('button-biometric-unlock')).toBeNull();
    // Biometrics removed since linking: the password is the way in, and the screen says so.
    expect(screen.getByText('Sign in with your password')).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeOnTheScreen();
  });

  it('sends an unverified account to "Verifica tu correo" after an unlock', async () => {
    mockCapability = { available: true, kind: 'fingerprint' };
    mockSessionStatus = 'locked';
    mockUnlock.mockImplementation(async () => {
      mockSession = { user: { emailVerifiedAt: null } } as unknown as typeof VERIFIED;
      return 'unlocked';
    });
    await render(<SignInScreen />);

    await fireEvent.press(screen.getByTestId('button-biometric-unlock'));

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/verify-pending'));
  });

  it('does not offer linking after creating an account', async () => {
    mockCapability = { available: true, kind: 'fingerprint' };
    await render(<SignInScreen />);

    await fireEvent.press(screen.getByRole('button', { name: 'Create an account' }));
    expect(screen.queryByTestId('biometric-hint')).toBeNull();
    expect(screen.queryByTestId('mock-link-sheet')).toBeNull();
  });

  it.each([
    ['face', 'Sign in with Face ID'],
    ['fingerprint', 'Sign in with fingerprint'],
  ] as const)('offers the %s unlock on a locked device', async (kind, name) => {
    mockCapability = { available: true, kind };
    mockSessionStatus = 'locked';
    await render(<SignInScreen />);

    expect(screen.getByRole('button', { name })).toBeOnTheScreen();
    expect(screen.queryByTestId('biometric-hint')).toBeNull();
    // Password sign-in stays available while locked.
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeOnTheScreen();
  });

  it('goes to the dashboard after a successful unlock', async () => {
    mockCapability = { available: true, kind: 'fingerprint' };
    mockSessionStatus = 'locked';
    mockUnlock.mockImplementation(async () => {
      mockSession = VERIFIED;
      return 'unlocked';
    });
    await render(<SignInScreen />);

    await fireEvent.press(screen.getByTestId('button-biometric-unlock'));

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/dashboard'));
    expect(mockUnlock).toHaveBeenCalledWith('Unlock AppFitnessRD');
  });

  it('explains the fail-safe reset and stays on sign-in', async () => {
    mockCapability = { available: true, kind: 'fingerprint' };
    mockSessionStatus = 'locked';
    mockUnlock.mockResolvedValue('reset');
    await render(<SignInScreen />);

    await fireEvent.press(screen.getByTestId('button-biometric-unlock'));

    expect(await screen.findByText('Sign in with your password')).toBeOnTheScreen();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  // BUG-058 / ADR-P036 Amendment C: five failures or an OS lockout.
  it('shows the password form, without the unlock button, when biometrics pause', async () => {
    mockCapability = { available: true, kind: 'fingerprint' };
    mockSessionStatus = 'locked';
    mockUnlock.mockResolvedValue('password');
    await render(<SignInScreen />);

    await fireEvent.press(screen.getByTestId('button-biometric-unlock'));

    expect(
      await screen.findByText('Too many biometric attempts. Enter your password to sign in.'),
    ).toBeOnTheScreen();
    expect(screen.getByText('Sign in with your password')).toBeOnTheScreen();
    // Not the reset notice: biometrics were not turned off.
    expect(screen.queryByText(/biometric sign-in was turned off/)).toBeNull();
    expect(screen.queryByTestId('button-biometric-unlock')).toBeNull();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeOnTheScreen();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('does nothing visible when the person cancels the prompt', async () => {
    mockCapability = { available: true, kind: 'fingerprint' };
    mockSessionStatus = 'locked';
    mockUnlock.mockResolvedValue('cancelled');
    await render(<SignInScreen />);

    await fireEvent.press(screen.getByTestId('button-biometric-unlock'));

    await waitFor(() => expect(mockUnlock).toHaveBeenCalledTimes(1));
    expect(screen.queryByText('Sign in with your password')).toBeNull();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('offers linking after a password sign-in, then continues to the dashboard', async () => {
    mockCapability = { available: true, kind: 'fingerprint' };
    await render(<SignInScreen />);

    await fireEvent.changeText(screen.getByTestId('input-email'), 'user@example.test');
    await fireEvent.changeText(screen.getByTestId('input-password'), 'password12345');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));

    const sheet = await screen.findByTestId('mock-link-sheet');
    expect(mockReplace).not.toHaveBeenCalled();

    await fireEvent.press(sheet);
    expect(mockReplace).toHaveBeenCalledWith('/dashboard');
  });

  // BUG-058 / ADR-P036 Amendment C5: a password sign-in on the locked screen
  // keeps the link, so there is nothing to offer.
  it('goes straight on, without the link offer, when the sign-in kept the link', async () => {
    mockCapability = { available: true, kind: 'fingerprint' };
    mockSessionStatus = 'locked';
    mockLinked = true;
    await render(<SignInScreen />);

    await fireEvent.changeText(screen.getByTestId('input-email'), 'user@example.test');
    await fireEvent.changeText(screen.getByTestId('input-password'), 'password12345');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/dashboard'));
    expect(screen.queryByTestId('mock-link-sheet')).toBeNull();
  });
});
