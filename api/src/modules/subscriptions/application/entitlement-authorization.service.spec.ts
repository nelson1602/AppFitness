import { HttpException, HttpStatus } from '@nestjs/common';

import {
  type ProAllowlist,
  resolveProAllowlist,
} from '../../../config/pro-allowlist.config';
import type { RevenueCatConfig } from '../../../config/revenuecat.config';
import type { PrismaService } from '../../database/prisma.service';
import type { PaywallState } from '../domain/paywall-state';
import {
  EntitlementAuthorizationService as RealEntitlementAuthorizationService,
  SUBSCRIPTION_REQUIRED_CODE,
} from './entitlement-authorization.service';
import type { PaywallStateService } from './paywall-state.service';

/** No owner accounts listed: the case every older test here describes. */
const NO_OWNERS = resolveProAllowlist({});

/** The paywall's effective state, as the service would resolve it. */
function paywallState(state: Partial<PaywallState> = {}): PaywallStateService {
  const resolved: PaywallState = {
    enforced: true,
    source: 'environment',
    requested: state.enforced ?? true,
    blockedReason: null,
    activatedAt: null,
    ...state,
  };
  return {
    current: jest.fn(() => Promise.resolve(resolved)),
  } as unknown as PaywallStateService;
}
/** The paywall (items 12–13): on in every older test here, which describe enforcement. */
const SWITCH_ON = paywallState();
const SWITCH_OFF = paywallState({ enforced: false });

/** The real service; no owners and the switch on unless a test says otherwise. */
class EntitlementAuthorizationService extends RealEntitlementAuthorizationService {
  constructor(
    prisma: PrismaService,
    config: RevenueCatConfig,
    allowlist: ProAllowlist = NO_OWNERS,
    paywall: PaywallStateService = SWITCH_ON,
  ) {
    super(prisma, config, allowlist, paywall);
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

  // ADR-P034 Amendment A item 13: the first activation starts existing trials.
  describe('trial transition at the first activation', () => {
    const NOW = new Date('2027-03-10T12:00:00.000Z');
    const daysAgo = (days: number) =>
      new Date(NOW.getTime() - days * 86_400_000);
    const refused = { status: HttpStatus.PAYMENT_REQUIRED };

    beforeEach(() => {
      jest.useFakeTimers().setSystemTime(NOW);
      findUnique.mockResolvedValue(null);
    });
    afterEach(() => jest.useRealTimers());

    it('an account from long before activation gets 30 days from activation', async () => {
      findAccount.mockResolvedValue({ trialStartedAt: daysAgo(400) });
      const service = new EntitlementAuthorizationService(
        prisma,
        enabledConfig(),
        NO_OWNERS,
        paywallState({ activatedAt: daysAgo(29) }),
      );
      await expect(
        service.assertPaidMutationAllowed(USER_ID),
      ).resolves.toBeUndefined();
    });

    it('…and is refused once those 30 days have passed', async () => {
      findAccount.mockResolvedValue({ trialStartedAt: daysAgo(400) });
      const service = new EntitlementAuthorizationService(
        prisma,
        enabledConfig(),
        NO_OWNERS,
        paywallState({ activatedAt: daysAgo(31) }),
      );
      await expect(
        service.assertPaidMutationAllowed(USER_ID),
      ).rejects.toMatchObject(refused);
    });

    it('an account created after activation keeps its own trial start', async () => {
      findAccount.mockResolvedValue({ trialStartedAt: daysAgo(31) });
      const service = new EntitlementAuthorizationService(
        prisma,
        enabledConfig(),
        NO_OWNERS,
        paywallState({ activatedAt: daysAgo(100) }),
      );
      await expect(
        service.assertPaidMutationAllowed(USER_ID),
      ).rejects.toMatchObject(refused);
    });

    it('paid or promotional Pro (an active mirror) passes with the trial long over', async () => {
      findUnique.mockResolvedValue({
        entitlementId: ENTITLEMENT,
        isActive: true,
        expiresAt: null,
        environment: 'PRODUCTION',
      });
      findAccount.mockResolvedValue({ trialStartedAt: daysAgo(400) });
      const service = new EntitlementAuthorizationService(
        prisma,
        enabledConfig(),
        NO_OWNERS,
        paywallState({ activatedAt: daysAgo(200) }),
      );
      await expect(
        service.assertPaidMutationAllowed(USER_ID),
      ).resolves.toBeUndefined();
      // The trial is never consulted for an account the store already covers.
      expect(findAccount).not.toHaveBeenCalled();
    });

    it('off in the backoffice: nothing is refused and nothing is read', async () => {
      findAccount.mockResolvedValue({ trialStartedAt: daysAgo(400) });
      const service = new EntitlementAuthorizationService(
        prisma,
        enabledConfig(),
        NO_OWNERS,
        paywallState({
          enforced: false,
          source: 'backoffice',
          activatedAt: daysAgo(200),
        }),
      );
      await expect(
        service.assertPaidMutationAllowed(USER_ID),
      ).resolves.toBeUndefined();
      expect(findUnique).not.toHaveBeenCalled();
    });
  });

  // ADR-P034 Amendment A item 12: PAYWALL_ENFORCEMENT, not the provider.
  describe('the paywall switch', () => {
    it('off: nothing is refused, even with the provider on and no access', async () => {
      const service = new EntitlementAuthorizationService(
        prisma,
        enabledConfig(),
        NO_OWNERS,
        SWITCH_OFF,
      );

      await expect(
        service.assertPaidMutationAllowed(USER_ID),
      ).resolves.toBeUndefined();
      expect(findUnique).not.toHaveBeenCalled();
      expect(findAccount).not.toHaveBeenCalled();
    });

    it('on with the provider disabled: an ended trial is refused (402)', async () => {
      findUnique.mockResolvedValue(null);
      const service = new EntitlementAuthorizationService(prisma, {
        provider: 'disabled',
      });

      await expect(
        service.assertPaidMutationAllowed(USER_ID),
      ).rejects.toMatchObject({
        status: HttpStatus.PAYMENT_REQUIRED,
      });
    });

    it('on with the provider disabled: a running trial and a listed owner pass', async () => {
      findUnique.mockResolvedValue(null);
      findAccount.mockResolvedValue({ trialStartedAt: new Date() });
      const trial = new EntitlementAuthorizationService(prisma, {
        provider: 'disabled',
      });
      await expect(
        trial.assertPaidMutationAllowed(USER_ID),
      ).resolves.toBeUndefined();

      findAccount.mockResolvedValue({
        ...PAST_TRIAL,
        email: 'Owner@Example.com',
      });
      const owner = new EntitlementAuthorizationService(
        prisma,
        { provider: 'disabled' },
        resolveProAllowlist({ PRO_ALLOWLIST_EMAILS: 'owner@example.com' }),
      );
      await expect(
        owner.assertPaidMutationAllowed(USER_ID),
      ).resolves.toBeUndefined();
    });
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
