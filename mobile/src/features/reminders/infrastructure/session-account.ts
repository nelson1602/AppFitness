import { getSession, getStatus } from '@/features/authentication';

/**
 * The account reminders are scheduled for (ADR-P050 item 3): the signed-in
 * user; `null` only once signed out. While the session is being restored
 * (every cold start, also one from a tapped reminder) or the biometric lock
 * screen is up, it is not known yet (`undefined`), so nothing is cancelled:
 * treating that as signed out wiped every reminder on the emulator
 * (2026-11-30).
 */
export function currentAccount(): string | null | undefined {
  const status = getStatus();
  if (status === 'unauthenticated') return null;
  if (status !== 'authenticated') return undefined;
  return getSession()?.user.id ?? undefined;
}
