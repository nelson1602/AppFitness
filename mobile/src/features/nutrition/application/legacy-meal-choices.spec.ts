import { moveLegacyChoices } from '../infrastructure/meal-day-choices.repository';
import { ensureLegacyChoicesMoved, resetLegacyChoicesMoveForTests } from './legacy-meal-choices';

jest.mock('../infrastructure/meal-day-choices.repository', () => ({
  moveLegacyChoices: jest.fn(),
}));
jest.mock('@/shared/infrastructure/logging', () => ({ logWarn: jest.fn() }));

const mockMove = jest.mocked(moveLegacyChoices);

beforeEach(() => {
  jest.clearAllMocks();
  resetLegacyChoicesMoveForTests();
});

// FEATURE-032: the phone-only skips and swaps move once per account.
describe('ensureLegacyChoicesMoved', () => {
  it('moves once per account, however many stores ask at the same time', async () => {
    mockMove.mockResolvedValue(2);
    await Promise.all([
      ensureLegacyChoicesMoved('a'),
      ensureLegacyChoicesMoved('a'),
      ensureLegacyChoicesMoved('b'),
    ]);
    await ensureLegacyChoicesMoved('a');
    expect(mockMove.mock.calls.map(([user]) => user)).toEqual(['a', 'b']);
  });

  it('never throws; a failed move (read-only) is tried again on the next load', async () => {
    const { logWarn } = jest.requireMock('@/shared/infrastructure/logging');
    mockMove.mockRejectedValueOnce(new Error('Subscription required')).mockResolvedValueOnce(1);
    await expect(ensureLegacyChoicesMoved('a')).resolves.toBeUndefined();
    expect(logWarn).toHaveBeenCalledWith(
      'nutrition.mealChoices.legacyMove',
      'Subscription required',
    );
    await ensureLegacyChoicesMoved('a');
    expect(mockMove).toHaveBeenCalledTimes(2);
  });
});
