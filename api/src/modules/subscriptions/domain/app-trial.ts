/**
 * The app trial (ADR-P034 Amendment A item 2, FEATURE-023 S-F): full access
 * for 30 days from the account's `trialStartedAt`, with no payment method.
 * Pure rules; the server is the authority, the app only caches the end.
 */
export const APP_TRIAL_DAYS = 30;

const DAY_MS = 86_400_000;

export function appTrialEndsAt(startedAt: Date): Date {
  return new Date(startedAt.getTime() + APP_TRIAL_DAYS * DAY_MS);
}

export function appTrialActive(
  startedAt: Date | null,
  nowMs: number = Date.now(),
): boolean {
  return startedAt !== null && nowMs < appTrialEndsAt(startedAt).getTime();
}

export interface AppTrialView {
  startedAt: string;
  endsAt: string;
  active: boolean;
}

export function appTrialView(
  startedAt: Date,
  nowMs: number = Date.now(),
): AppTrialView {
  return {
    startedAt: startedAt.toISOString(),
    endsAt: appTrialEndsAt(startedAt).toISOString(),
    active: appTrialActive(startedAt, nowMs),
  };
}
