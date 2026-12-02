import { getSession, getStatus } from '@/features/authentication';

import { currentAccount } from './session-account';

jest.mock('@/features/authentication', () => ({
  getStatus: jest.fn(),
  getSession: jest.fn(),
}));

const status = jest.mocked(getStatus);
const session = jest.mocked(getSession);

// ADR-P050 item 3: only a real sign-out cancels the reminders.
describe('reminder account', () => {
  it('signed in: the account', () => {
    status.mockReturnValue('authenticated');
    session.mockReturnValue({ user: { id: 'u1' } } as never);
    expect(currentAccount()).toBe('u1');
  });

  it('signed out: null, so everything is cancelled', () => {
    status.mockReturnValue('unauthenticated');
    expect(currentAccount()).toBeNull();
  });

  it.each(['unknown', 'locked'] as const)(
    'a session that is %s (cold start, lock screen) is not known yet',
    (value) => {
      status.mockReturnValue(value);
      session.mockReturnValue(null);
      expect(currentAccount()).toBeUndefined();
    },
  );
});
