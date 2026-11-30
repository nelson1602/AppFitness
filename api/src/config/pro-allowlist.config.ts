/**
 * Owner and staff accounts with permanent full access (ADR-P034 Amendment A
 * item 11, FEATURE-023). The list lives only in the environment
 * (`PRO_ALLOWLIST_EMAILS`, comma-separated, case-insensitive) and is never
 * hardcoded. A listed account is treated as active by the paid-write guard and
 * the status endpoint, independent of RevenueCat and of the app trial.
 *
 * Unset or empty means nobody is listed. An entry that is not an email is
 * skipped (and counted in the boot log) instead of failing boot, so a typo in
 * one entry can never take the API down.
 */

export const PRO_ALLOWLIST = Symbol('PRO_ALLOWLIST');

export interface ProAllowlist {
  /** Normalized (trimmed, NFKC, lower-case) addresses. Never log them. */
  readonly emails: ReadonlySet<string>;
  /** Entries skipped because they were not an email address. */
  readonly skipped: number;
}

const EMAIL_SHAPE = /^[^\s@,]+@[^\s@,]+$/;

/** Same normalization as sign-up and sign-in (`normalizeEmail`). */
export function normalizeAllowlistEmail(email: string): string {
  return email.trim().normalize('NFKC').toLowerCase();
}

export function resolveProAllowlist(
  env: NodeJS.ProcessEnv = process.env,
): ProAllowlist {
  const emails = new Set<string>();
  let skipped = 0;
  for (const part of (env.PRO_ALLOWLIST_EMAILS ?? '').split(',')) {
    const email = normalizeAllowlistEmail(part);
    if (email === '') continue;
    if (EMAIL_SHAPE.test(email)) emails.add(email);
    else skipped += 1;
  }
  return { emails, skipped };
}

/** Whether the account's email is listed. A missing account never is. */
export function isProOwner(
  email: string | null | undefined,
  allowlist: ProAllowlist,
): boolean {
  if (!email || allowlist.emails.size === 0) return false;
  return allowlist.emails.has(normalizeAllowlistEmail(email));
}

/** A secret-free boot line: how many accounts, never which. */
export function describeProAllowlist(allowlist: ProAllowlist): string {
  const skipped =
    allowlist.skipped > 0
      ? `, ${allowlist.skipped} invalid entr${allowlist.skipped === 1 ? 'y' : 'ies'} skipped`
      : '';
  return `${allowlist.emails.size} owner account(s) with permanent access${skipped}`;
}
