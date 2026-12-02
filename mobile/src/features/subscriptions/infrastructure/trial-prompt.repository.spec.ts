import { queryFirst, run } from '@/shared/infrastructure/database';

import { readTrialPromptDismissedOn, writeTrialPromptDismissedOn } from './trial-prompt.repository';

jest.mock('@/shared/infrastructure/database', () => ({
  queryFirst: jest.fn(),
  run: jest.fn(() => Promise.resolve()),
}));

beforeEach(() => jest.clearAllMocks());

// ADR-P034 Amendment A item 2: "Ahora no" hides the trial prompt for the rest of that local day.
describe('trial prompt dismissal (device-local, per account, never synced)', () => {
  it("reads the account's own dismissal day, or none", async () => {
    jest.mocked(queryFirst).mockResolvedValueOnce({ value: '2027-01-20' });
    await expect(readTrialPromptDismissedOn('u1')).resolves.toBe('2027-01-20');
    expect(queryFirst).toHaveBeenCalledWith(expect.stringContaining('app_metadata'), [
      'trial-prompt-dismissed:u1',
    ]);

    jest.mocked(queryFirst).mockResolvedValueOnce(null);
    await expect(readTrialPromptDismissedOn('u1')).resolves.toBeNull();
  });

  it('stores the dismissal day for the account', async () => {
    await writeTrialPromptDismissedOn('u1', '2027-01-20');
    expect(run).toHaveBeenCalledWith(expect.stringContaining('INSERT OR REPLACE'), [
      'trial-prompt-dismissed:u1',
      '2027-01-20',
    ]);
  });
});
