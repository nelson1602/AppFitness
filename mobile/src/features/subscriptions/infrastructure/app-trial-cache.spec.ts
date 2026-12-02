import { queryFirst, run } from '@/shared/infrastructure/database';

import {
  readCachedEnforced,
  readCachedOwner,
  readCachedTrialEnd,
  writeCachedEnforced,
  writeCachedOwner,
  writeCachedTrialEnd,
} from './app-trial-cache';

jest.mock('@/shared/infrastructure/database', () => ({
  queryFirst: jest.fn(),
  run: jest.fn(() => Promise.resolve()),
}));

beforeEach(() => jest.clearAllMocks());

// ADR-P034 Amendment A item 2: the last server-reported trial end, for offline use.
describe('app trial cache (device-local, per account, never synced)', () => {
  it("reads the account's own end, ignoring anything that is not a date", async () => {
    jest.mocked(queryFirst).mockResolvedValueOnce({ value: '2027-01-30T10:00:00.000Z' });
    await expect(readCachedTrialEnd('u1')).resolves.toBe('2027-01-30T10:00:00.000Z');
    expect(queryFirst).toHaveBeenCalledWith(expect.stringContaining('app_metadata'), [
      'app-trial-ends:u1',
    ]);

    jest.mocked(queryFirst).mockResolvedValueOnce({ value: 'soon' });
    await expect(readCachedTrialEnd('u1')).resolves.toBeNull();
    jest.mocked(queryFirst).mockResolvedValueOnce(null);
    await expect(readCachedTrialEnd('u1')).resolves.toBeNull();
  });

  it('stores the end, and clears it when the server reports no trial', async () => {
    await writeCachedTrialEnd('u1', '2027-01-30T10:00:00.000Z');
    expect(run).toHaveBeenLastCalledWith(expect.stringContaining('INSERT OR REPLACE'), [
      'app-trial-ends:u1',
      '2027-01-30T10:00:00.000Z',
    ]);
    await writeCachedTrialEnd('u1', null);
    expect(run).toHaveBeenLastCalledWith(expect.stringContaining('DELETE'), ['app-trial-ends:u1']);
  });
});

// ADR-P034 Amendment A item 11: the last server-reported owner access.
describe('owner access cache (device-local, per account, never synced)', () => {
  it("reads the account's own flag; anything else is not an owner", async () => {
    jest.mocked(queryFirst).mockResolvedValueOnce({ value: '1' });
    await expect(readCachedOwner('u1')).resolves.toBe(true);
    expect(queryFirst).toHaveBeenCalledWith(expect.stringContaining('app_metadata'), [
      'pro-owner:u1',
    ]);
    jest.mocked(queryFirst).mockResolvedValueOnce({ value: 'yes' });
    await expect(readCachedOwner('u1')).resolves.toBe(false);
    jest.mocked(queryFirst).mockResolvedValueOnce(null);
    await expect(readCachedOwner('u1')).resolves.toBe(false);
  });

  it('stores the flag, and clears it once the server no longer lists the account', async () => {
    await writeCachedOwner('u1', true);
    expect(run).toHaveBeenLastCalledWith(expect.stringContaining('INSERT OR REPLACE'), [
      'pro-owner:u1',
      '1',
    ]);
    await writeCachedOwner('u1', false);
    expect(run).toHaveBeenLastCalledWith(expect.stringContaining('DELETE'), ['pro-owner:u1']);
  });
});

describe('paywall switch cache (device-wide, never synced)', () => {
  it('reads the last reported switch; anything else is off', async () => {
    jest.mocked(queryFirst).mockResolvedValueOnce({ value: '1' });
    await expect(readCachedEnforced()).resolves.toBe(true);
    expect(queryFirst).toHaveBeenCalledWith(expect.stringContaining('app_metadata'), [
      'paywall-enforced',
    ]);
    jest.mocked(queryFirst).mockResolvedValueOnce({ value: 'yes' });
    await expect(readCachedEnforced()).resolves.toBe(false);
    jest.mocked(queryFirst).mockResolvedValueOnce(null);
    await expect(readCachedEnforced()).resolves.toBe(false);
  });

  it('stores the switch when on, and clears it when off', async () => {
    await writeCachedEnforced(true);
    expect(run).toHaveBeenLastCalledWith(expect.stringContaining('INSERT OR REPLACE'), [
      'paywall-enforced',
      '1',
    ]);
    await writeCachedEnforced(false);
    expect(run).toHaveBeenLastCalledWith(expect.stringContaining('DELETE'), ['paywall-enforced']);
  });
});
