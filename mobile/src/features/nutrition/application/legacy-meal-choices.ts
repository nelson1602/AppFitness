import { logWarn } from '@/shared/infrastructure/logging';

import { moveLegacyChoices } from '../infrastructure/meal-day-choices.repository';

/**
 * FEATURE-032: the skips and swaps an account kept only on this phone move to
 * the synced table once, the first time either store loads for that account.
 * One attempt at a time per account; a failure (read-only refuses the queued
 * write, so nothing moves) is retried on the next load, with every key kept.
 */
const attempts = new Map<string, Promise<void>>();

export function ensureLegacyChoicesMoved(userId: string): Promise<void> {
  const running = attempts.get(userId);
  if (running) return running;
  const attempt = moveLegacyChoices(userId)
    .then(() => undefined)
    .catch((error: unknown) => {
      attempts.delete(userId);
      // The message only: never a value from the keys.
      logWarn(
        'nutrition.mealChoices.legacyMove',
        error instanceof Error ? error.message : 'not moved yet',
      );
    });
  attempts.set(userId, attempt);
  return attempt;
}

/** Tests only: forget the attempts made in this process. */
export function resetLegacyChoicesMoveForTests(): void {
  attempts.clear();
}
