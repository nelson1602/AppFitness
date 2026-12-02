import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { TrialBanner, TrialPrompt } from './TrialNotices';

const mockPush = jest.fn();
let mockTrial: { daysLeft: number | null; subscribed: boolean };
let mockDismissedOn: string | null = null;
let mockReadFails = false;
const mockLogError = jest.fn();
const mockWriteDismissed = jest.fn(async (_userId: string, _day: string) => undefined);

jest.mock('expo-router', () => ({ router: { push: (href: string) => mockPush(href) } }));
jest.mock('@/features/authentication', () => ({
  getSession: () => ({ user: { id: 'user-1' } }),
}));
jest.mock('../subscription-store', () => ({ useAppTrial: () => mockTrial }));
jest.mock('../infrastructure/trial-prompt.repository', () => ({
  readTrialPromptDismissedOn: async () => {
    if (mockReadFails) throw new Error('db closed');
    return mockDismissedOn;
  },
  writeTrialPromptDismissedOn: (userId: string, day: string) => mockWriteDismissed(userId, day),
}));
jest.mock('@/shared/infrastructure/logging', () => ({
  logError: (...args: unknown[]) => mockLogError(...args),
}));
jest.mock('@/shared/application/local-day', () => ({
  ...jest.requireActual('@/shared/application/local-day'),
  useLocalDay: (select: (s: { today: string }) => unknown) => select({ today: '2027-01-20' }),
}));
jest.mock('@/shared/localization', () => {
  const actual = jest.requireActual('@/shared/localization');
  const { en } = jest.requireActual('@/shared/localization/resources/en');
  return {
    ...actual,
    useLocalization: () => ({ t: (key: keyof typeof en) => en[key], language: 'en' }),
  };
});

beforeEach(() => {
  jest.clearAllMocks();
  mockDismissedOn = null;
  mockReadFails = false;
});

/** Lets the stored "dismissed on" read settle inside act. */
async function flushRead(): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

// ADR-P034 Amendment A item 2 (FEATURE-023 S-F): from day 20 of the app trial.
describe('trial banner (Inicio)', () => {
  it.each([
    [null, false],
    [11, false],
    [5, true],
  ] as const)('with %s days left: shown = %s', async (daysLeft, shown) => {
    mockTrial = { daysLeft, subscribed: false };
    await render(<TrialBanner />);
    expect(screen.queryByTestId('trial-banner') !== null).toBe(shown);
  });

  it('counts down in words and opens the subscription screen', async () => {
    mockTrial = { daysLeft: 10, subscribed: false };
    await render(<TrialBanner />);
    expect(screen.getByText('10 days left in your trial')).toBeOnTheScreen();
    await fireEvent.press(screen.getByTestId('trial-banner-open'));
    expect(mockPush).toHaveBeenCalledWith('/subscription');
  });

  it('says "1 day" on the last day', async () => {
    mockTrial = { daysLeft: 1, subscribed: false };
    await render(<TrialBanner />);
    expect(screen.getByText('1 day left in your trial')).toBeOnTheScreen();
  });

  it('shows nothing once subscribed', async () => {
    mockTrial = { daysLeft: 3, subscribed: true };
    await render(<TrialBanner />);
    expect(screen.queryByTestId('trial-banner')).toBeNull();
  });
});

describe('trial prompt', () => {
  it('shows once a day from day 20, and "Not now" hides it until tomorrow', async () => {
    mockTrial = { daysLeft: 8, subscribed: false };
    await render(<TrialPrompt />);
    await flushRead();
    expect(await screen.findByText('Your trial ends soon')).toBeOnTheScreen();
    expect(screen.getByText(/8 days of full Pro left/)).toBeOnTheScreen();

    await fireEvent.press(screen.getByRole('button', { name: 'Not now' }));
    expect(screen.queryByText('Your trial ends soon')).toBeNull();
    expect(mockWriteDismissed).toHaveBeenCalledWith('user-1', '2027-01-20');
  });

  it('stays hidden on a day it was already dismissed', async () => {
    mockTrial = { daysLeft: 8, subscribed: false };
    mockDismissedOn = '2027-01-20';
    await render(<TrialPrompt />);
    await flushRead();
    expect(screen.queryByText('Your trial ends soon')).toBeNull();
  });

  it('"See plans" opens the subscription screen', async () => {
    mockTrial = { daysLeft: 2, subscribed: false };
    await render(<TrialPrompt />);
    await flushRead();
    await fireEvent.press(screen.getByRole('button', { name: 'See plans' }));
    expect(mockPush).toHaveBeenCalledWith('/subscription');
  });

  it.each([
    ['before day 20', { daysLeft: 15, subscribed: false }],
    ['for a subscriber', { daysLeft: 4, subscribed: true }],
  ])('never shows %s', async (_case, trial) => {
    mockTrial = trial;
    await render(<TrialPrompt />);
    await flushRead();
    expect(screen.queryByText('Your trial ends soon')).toBeNull();
  });

  it('says "1 day" on the last day', async () => {
    mockTrial = { daysLeft: 1, subscribed: false };
    await render(<TrialPrompt />);
    await flushRead();
    expect(screen.getByTestId('trial-prompt')).toBeOnTheScreen();
    expect(screen.queryByText(/days of full Pro left/)).toBeNull();
  });

  it('still shows when the stored dismissal cannot be read, and logs it', async () => {
    mockTrial = { daysLeft: 6, subscribed: false };
    mockReadFails = true;
    await render(<TrialPrompt />);
    await flushRead();
    expect(screen.getByText('Your trial ends soon')).toBeOnTheScreen();
    expect(mockLogError).toHaveBeenCalledWith('subscriptions.trialPrompt', expect.any(Error));
  });

  it('logs a dismissal that cannot be stored and still hides', async () => {
    mockTrial = { daysLeft: 6, subscribed: false };
    mockWriteDismissed.mockRejectedValueOnce(new Error('db closed'));
    await render(<TrialPrompt />);
    await flushRead();
    await fireEvent.press(screen.getByRole('button', { name: 'Not now' }));
    await flushRead();
    expect(screen.queryByText('Your trial ends soon')).toBeNull();
    expect(mockLogError).toHaveBeenCalledWith('subscriptions.trialPrompt', expect.any(Error));
  });
});
