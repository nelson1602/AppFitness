import {
  describeProAllowlist,
  isProOwner,
  resolveProAllowlist,
} from './pro-allowlist.config';

describe('PRO_ALLOWLIST_EMAILS (ADR-P034 Amendment A item 11)', () => {
  it('lists nobody when unset or empty', () => {
    for (const raw of [undefined, '', ' , ,']) {
      const allowlist = resolveProAllowlist({ PRO_ALLOWLIST_EMAILS: raw });
      expect(allowlist.emails.size).toBe(0);
      expect(isProOwner('owner@example.com', allowlist)).toBe(false);
    }
  });

  it('trims, lower-cases and de-duplicates comma-separated addresses', () => {
    const allowlist = resolveProAllowlist({
      PRO_ALLOWLIST_EMAILS:
        ' Owner@Example.com,staff@example.com ,OWNER@example.COM',
    });
    expect([...allowlist.emails].sort()).toEqual([
      'owner@example.com',
      'staff@example.com',
    ]);
  });

  it('matches listed accounts case-insensitively and nobody else', () => {
    const allowlist = resolveProAllowlist({
      PRO_ALLOWLIST_EMAILS: 'owner@example.com',
    });
    expect(isProOwner('OWNER@example.com', allowlist)).toBe(true);
    expect(isProOwner(' owner@example.com ', allowlist)).toBe(true);
    expect(isProOwner('owner@example.co', allowlist)).toBe(false);
    expect(isProOwner('other@example.com', allowlist)).toBe(false);
    expect(isProOwner(null, allowlist)).toBe(false);
    expect(isProOwner(undefined, allowlist)).toBe(false);
  });

  it('skips entries that are not an address instead of failing boot', () => {
    const allowlist = resolveProAllowlist({
      PRO_ALLOWLIST_EMAILS: 'owner@example.com,not-an-email,a b@example.com',
    });
    expect([...allowlist.emails]).toEqual(['owner@example.com']);
    expect(allowlist.skipped).toBe(2);
  });

  it('describes the list by count only, never by address', () => {
    const allowlist = resolveProAllowlist({
      PRO_ALLOWLIST_EMAILS: 'owner@example.com,typo',
    });
    const line = describeProAllowlist(allowlist);
    expect(line).toBe(
      '1 owner account(s) with permanent access, 1 invalid entry skipped',
    );
    expect(line).not.toContain('@');
  });
});
