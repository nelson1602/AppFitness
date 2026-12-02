import { queryFirst, run } from '@/shared/infrastructure/database';

import { readCachedTrialEnd, writeCachedTrialEnd } from './app-trial-cache';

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
