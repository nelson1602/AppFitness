import { HttpException, HttpStatus } from '@nestjs/common';

import {
  type ProAllowlist,
  resolveProAllowlist,
} from '../../../config/pro-allowlist.config';
import type { RevenueCatConfig } from '../../../config/revenuecat.config';
import type { PrismaService } from '../../database/prisma.service';
import {
  EntitlementAuthorizationService as RealEntitlementAuthorizationService,
  SUBSCRIPTION_REQUIRED_CODE,
} from './entitlement-authorization.service';

/** No owner accounts listed: the case every older test here describes. */
const NO_OWNERS = resolveProAllowlist({});

/** The real service; the owner allowlist defaults to empty in these tests. */
class EntitlementAuthorizationService extends RealEntitlementAuthorizationService {
  constructor(
    prisma: PrismaService,
    config: RevenueCatConfig,
    allowlist: ProAllowlist = NO_OWNERS,
  ) {
    super(prisma, config, allowlist);
  }
}

const USER_ID = '00000000-0000-4000-8000-00000000aaaa';
const ENTITLEMENT = 'appfitness_pro';
const FUTURE = new Date('2026-10-01T00:00:00.001Z');
/** A trial that ended long ago, so only the mirror can decide. */
const PAST_TRIAL = { trialStartedAt: new Date('2025-01-01T00:00:00.000Z') };

describe('EntitlementAuthorizationService', () => {
  const findUnique = jest.fn();
  const findAccount = jest.fn();
  const prisma = {
    subscriptionEntitlement: { findUnique },
    user: { findUnique: findAccount },
  } as unknown as PrismaService;

  beforeEach(() => {
    jest.clearAllMocks();
    findAccount.mockResolvedValue(PAST_TRIAL);
  });

  // ADR-P034 Amendment A (FEATURE-023 S-F): the server-recorded app trial.
  describe('app trial', () => {
    const NOW = new Date('2026-12-15T12:00:00.000Z');

    beforeEach(() => {
      jest.useFakeTimers().setSystemTime(NOW);
      findUnique.mockResolvedValue(null);
    });
    afterEach(() => jest.useRealTimers());

    it('allows paid writes during the 30 days, with no mirror at all', async () => {
      findAccount.mockResolvedValue({
        trialStartedAt: new Date('2026-11-16T12:00:00.001Z'),
      });
      const service = new EntitlementAuthorizationService(
        prisma,
        enabledConfig(),
      );
      await expect(
        service.assertPaidMutationAllowed(USER_ID),
      ).resolves.toBeUndefined();
      expect(findAccount).toHaveBeenCalledWith({
        where: { id: USER_ID },
        select: { email: true, trialStartedAt: true },
      });
    });

    it.each([
      [
        'ended exactly 30 days later',
        { trialStartedAt: new Date('2026-11-15T12:00:00.000Z') },
      ],
      ['long over', PAST_TRIAL],
      ['of a missing account', null],
    ])('refuses with 402 once the trial is %s', async (_label, account) => {
      findAccount.mockResolvedValue(account);
      const service = new EntitlementAuthorizationService(
        prisma,
        enabledConfig(),
      );
      await expect(
        service.assertPaidMutationAllowed(USER_ID),
      ).rejects.toMatchObject({ status: HttpStatus.PAYMENT_REQUIRED });
    });

    it('never reads the trial when an active mirror already decides', async () => {
      findUnique.mockResolvedValue({
        entitlementId: ENTITLEMENT,
        isActive: true,
        expiresAt: null,
      });
      const service = new EntitlementAuthorizationService(
        prisma,
        enabledConfig(),
      );
      await service.assertPaidMutationAllowed(USER_ID);
      expect(findAccount).not.toHaveBeenCalled();
    });
  });

  // ADR-P034 Amendment A item 11: PRO_ALLOWLIST_EMAILS owner/staff accounts.
  describe('owner access', () => {
    const OWNERS = resolveProAllowlist({
      PRO_ALLOWLIST_EMAILS: ' Owner@Example.com ,staff@example.com,',
    });
    const NOW = new Date('2026-12-15T12:00:00.000Z');

    beforeEach(() => {
      jest.useFakeTimers().setSystemTime(NOW);
      // No subscription and a trial that ended long ago.
      findUnique.mockResolvedValue(null);
    });
    afterEach(() => jest.useRealTimers());

    it.each(['owner@example.com', 'OWNER@EXAMPLE.COM', 'staff@example.com'])(
      'allows paid writes for a listed account (%s), whatever the case',
      async (email) => {
        findAccount.mockResolvedValue({ ...PAST_TRIAL, email });
        const service = new EntitlementAuthorizationService(
          prisma,
          enabledConfig(),
          OWNERS,
        );
        await expect(
          service.assertPaidMutationAllowed(USER_ID),
        ).resolves.toBeUndefined();
      },
    );

    it('allows a listed account even with an expired store entitlement', async () => {
      findUnique.mockResolvedValue({
        entitlementId: ENTITLEMENT,
        isActive: false,
        expiresAt: new Date('2026-01-01T00:00:00.000Z'),
      });
      findAccount.mockResolvedValue({
        ...PAST_TRIAL,
        email: 'staff@example.com',
      });
      const service = new EntitlementAuthorizationService(
        prisma,
        enabledConfig(),
        OWNERS,
      );
      await expect(
        service.assertPaidMutationAllowed(USER_ID),
      ).resolves.toBeUndefined();
    });

    it.each([
      ['an unlisted account', { ...PAST_TRIAL, email: 'someone@example.com' }],
      ['a look-alike address', { ...PAST_TRIAL, email: 'owner@example.co' }],
      ['a missing account', null],
    ])('still refuses %s with 402', async (_label, account) => {
      findAccount.mockResolvedValue(account);
      const service = new EntitlementAuthorizationService(
        prisma,
        enabledConfig(),
        OWNERS,
      );
      await expect(
        service.assertPaidMutationAllowed(USER_ID),
      ).rejects.toMatchObject({ status: HttpStatus.PAYMENT_REQUIRED });
    });

    it('lists nobody when the variable is unset', async () => {
      findAccount.mockResolvedValue({
        ...PAST_TRIAL,
        email: 'owner@example.com',
      });
      const service = new EntitlementAuthorizationService(
        prisma,
        enabledConfig(),
      );
      await expect(
        service.assertPaidMutationAllowed(USER_ID),
      ).rejects.toMatchObject({ status: HttpStatus.PAYMENT_REQUIRED });
    });
  });

  it('keeps paid-write enforcement dormant while the provider is disabled', async () => {
    const service = new EntitlementAuthorizationService(prisma, {
      provider: 'disabled',
    });

    await expect(
      service.assertPaidMutationAllowed(USER_ID),
    ).resolves.toBeUndefined();
    expect(findUnique).not.toHaveBeenCalled();
  });

  it.each([
    ['missing', null],
    [
      'inactive',
      { entitlementId: ENTITLEMENT, isActive: false, expiresAt: null },
    ],
    [
      'expired',
      {
        entitlementId: ENTITLEMENT,
        isActive: true,
        expiresAt: new Date('2026-09-30T23:59:59.000Z'),
      },
    ],
    // An active, unexpired mirror for a different entitlement never authorizes.
    [
      'foreign-entitlement',
      {
        entitlementId: 'some_other_entitlement',
        isActive: true,
        expiresAt: FUTURE,
      },
    ],
    [
      'foreign-entitlement non-expiring',
      {
        entitlementId: 'some_other_entitlement',
        isActive: true,
        expiresAt: null,
      },
    ],
  ])(
    'fails closed for an enabled provider with a %s mirror',
    async (_label, row) => {
      jest.useFakeTimers().setSystemTime(new Date('2026-10-01T00:00:00.000Z'));
      findUnique.mockResolvedValue(row);
      const service = new EntitlementAuthorizationService(
        prisma,
        enabledConfig(),
      );

      const failure: unknown = await service
        .assertPaidMutationAllowed(USER_ID)
        .catch((error: unknown) => error);

      expect(failure).toBeInstanceOf(HttpException);
      const refusal = failure as HttpException;
      expect(refusal.getStatus()).toBe(HttpStatus.PAYMENT_REQUIRED);
      expect(refusal.getResponse()).toMatchObject({
        code: SUBSCRIPTION_REQUIRED_CODE,
      });
      expect(findUnique).toHaveBeenCalledWith({
        where: { userId: USER_ID },
        select: {
          entitlementId: true,
          isActive: true,
          expiresAt: true,
          environment: true,
        },
      });
      jest.useRealTimers();
    },
  );

  it.each([
    { entitlementId: ENTITLEMENT, isActive: true, expiresAt: null },
    { entitlementId: ENTITLEMENT, isActive: true, expiresAt: FUTURE },
  ])('allows a currently active server mirror', async (row) => {
    jest.useFakeTimers().setSystemTime(new Date('2026-10-01T00:00:00.000Z'));
    findUnique.mockResolvedValue(row);
    const service = new EntitlementAuthorizationService(
      prisma,
      enabledConfig(),
    );

    await expect(
      service.assertPaidMutationAllowed(USER_ID),
    ).resolves.toBeUndefined();
    jest.useRealTimers();
  });
});

describe('ADR-P046: sandbox purchases in production', () => {
  const TESTER = '00000000-0000-4000-8000-00000000bbbb';
  const findUnique = jest.fn();
  const prisma = {
    subscriptionEntitlement: { findUnique },
    user: { findUnique: jest.fn().mockResolvedValue(PAST_TRIAL) },
  } as unknown as PrismaService;
  const sandboxRow = {
    entitlementId: ENTITLEMENT,
    isActive: true,
    expiresAt: null,
    environment: 'SANDBOX',
  };
  const production = (): RevenueCatConfig => ({
    ...(enabledConfig() as Extract<
      RevenueCatConfig,
      { provider: 'revenuecat' }
    >),
    rejectSandbox: true,
    sandboxAllowedUserIds: new Set([TESTER]),
  });

  it('a sandbox entitlement grants nothing in production', async () => {
    findUnique.mockResolvedValue(sandboxRow);
    const service = new EntitlementAuthorizationService(prisma, production());
    await expect(
      service.assertPaidMutationAllowed(USER_ID),
    ).rejects.toMatchObject({
      status: HttpStatus.PAYMENT_REQUIRED,
    });
  });

  it('an allow-listed tester keeps access with a sandbox purchase', async () => {
    findUnique.mockResolvedValue(sandboxRow);
    const service = new EntitlementAuthorizationService(prisma, production());
    await expect(
      service.assertPaidMutationAllowed(TESTER),
    ).resolves.toBeUndefined();
  });

  it('a real (PRODUCTION) purchase is unaffected', async () => {
    findUnique.mockResolvedValue({ ...sandboxRow, environment: 'PRODUCTION' });
    const service = new EntitlementAuthorizationService(prisma, production());
    await expect(
      service.assertPaidMutationAllowed(USER_ID),
    ).resolves.toBeUndefined();
  });

  it('outside production a sandbox purchase counts as usual', async () => {
    findUnique.mockResolvedValue(sandboxRow);
    const service = new EntitlementAuthorizationService(
      prisma,
      enabledConfig(),
    );
    await expect(
      service.assertPaidMutationAllowed(USER_ID),
    ).resolves.toBeUndefined();
  });
});

function enabledConfig(): RevenueCatConfig {
  return {
    provider: 'revenuecat',
    secretApiKey: 'secret',
    webhookAuthToken: 'a'.repeat(32),
    webhookSigningSecret: 'b'.repeat(32),
    entitlementId: ENTITLEMENT,
    rejectSandbox: false,
    sandboxAllowedUserIds: new Set<string>(),
  };
}
