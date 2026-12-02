import {
  BadRequestException,
  ConflictException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { SubscriptionWebhookStatus } from '@prisma/client';

import { resolveProAllowlist } from '../../../config/pro-allowlist.config';
import { AuditService } from '../../audit/audit.service';
import { PrismaService } from '../../database/prisma.service';
import type { PaywallState } from '../domain/paywall-state';
import type {
  EntitlementProvider,
  ProviderEntitlementSnapshot,
} from '../domain/subscription.types';
import type { PaywallStateService } from './paywall-state.service';
import {
  RECONCILE_MIN_INTERVAL_MS,
  SubscriptionService,
  parseRevenueCatEvent,
} from './subscription.service';

const USER_ID = '00000000-0000-4000-8000-00000000aaaa';
const OTHER_USER_ID = '00000000-0000-4000-8000-00000000bbbb';
const EVENT_TIME = new Date('2026-09-29T16:00:00.000Z');
/** ADR-P034 Amendment A: the account's app trial start. */
const TRIAL_ACCOUNT = {
  email: 'person@example.com',
  trialStartedAt: new Date('2026-12-01T00:00:00.000Z'),
};
/** ADR-P034 Amendment A item 11: nobody listed unless a test says so. */
const NO_OWNERS = resolveProAllowlist({});
/** The paywall's effective state (items 12–13), as the service would resolve it. */
function paywallState(state: Partial<PaywallState> = {}): PaywallStateService {
  const resolved: PaywallState = {
    enforced: false,
    source: 'default',
    requested: state.enforced ?? false,
    blockedReason: null,
    activatedAt: null,
    ...state,
  };
  return {
    current: jest.fn(() => Promise.resolve(resolved)),
  } as unknown as PaywallStateService;
}
/** ADR-P034 Amendment A item 12: the paywall switch, off (the default). */
const SWITCH_OFF = paywallState();

const activeSnapshot = (): ProviderEntitlementSnapshot => ({
  entitlementId: 'appfitness_pro',
  isActive: true,
  expiresAt: new Date('2026-10-29T16:00:00.000Z'),
  periodType: 'trial',
  productId: 'appfitness_pro_monthly',
  store: 'play_store',
  environment: 'SANDBOX',
  willRenew: true,
});

interface EntitlementRow extends ProviderEntitlementSnapshot {
  userId: string;
  lastProviderEventAt: Date | null;
  lastFetchedAt: Date | null;
  lastReconciledAt: Date;
}

interface EventRow {
  id: string;
  payloadHash: string;
  status: SubscriptionWebhookStatus;
  attemptCount: number;
  userId: string | null;
}

describe('parseRevenueCatEvent', () => {
  it('extracts stable routing fields, destination ids and UUID aliases only', () => {
    expect(
      parseRevenueCatEvent({
        api_version: '1.0',
        event: {
          id: 'event-1',
          type: 'RENEWAL',
          event_timestamp_ms: EVENT_TIME.getTime(),
          environment: 'PRODUCTION',
          app_user_id: USER_ID.toUpperCase(),
          original_app_user_id: '$RCAnonymousID:secret',
          aliases: [USER_ID, OTHER_USER_ID, 'not-a-uuid'],
          unexpected_future_field: true,
        },
      }),
    ).toEqual({
      id: 'event-1',
      type: 'RENEWAL',
      isTransfer: false,
      transferDestinationUserIds: [],
      timestamp: EVENT_TIME,
      environment: 'PRODUCTION',
      candidateUserIds: [USER_ID, OTHER_USER_ID],
    });
  });

  it('routes a transfer from both source and destination ids', () => {
    expect(
      parseRevenueCatEvent({
        api_version: '1.0',
        event: {
          id: 'transfer-1',
          type: 'TRANSFER',
          event_timestamp_ms: EVENT_TIME.getTime(),
          environment: 'PRODUCTION',
          transferred_from: [USER_ID],
          transferred_to: [OTHER_USER_ID],
        },
      }),
    ).toEqual({
      id: 'transfer-1',
      type: 'TRANSFER',
      isTransfer: true,
      transferDestinationUserIds: [OTHER_USER_ID],
      timestamp: EVENT_TIME,
      environment: 'PRODUCTION',
      candidateUserIds: [USER_ID, OTHER_USER_ID],
    });
  });

  it.each([
    null,
    {},
    { event: {} },
    { event: { id: 'id', type: 'TYPE', event_timestamp_ms: -1 } },
    { event: { id: 'id', type: 'TYPE', event_timestamp_ms: 'not-number' } },
  ])('rejects a malformed payload', (body) => {
    expect(() => parseRevenueCatEvent(body)).toThrow(BadRequestException);
  });
});

describe('SubscriptionService', () => {
  let entitlementRow: EntitlementRow | null;
  let eventRows: Map<string, EventRow>;
  let matchedUsers: Array<{ id: string }>;
  let prisma: {
    subscriptionEntitlement: {
      findUnique: jest.Mock;
      createMany: jest.Mock;
      updateMany: jest.Mock;
    };
    subscriptionWebhookEvent: {
      create: jest.Mock;
      findUniqueOrThrow: jest.Mock;
      update: jest.Mock;
      updateMany: jest.Mock;
    };
    user: { findMany: jest.Mock; findUnique: jest.Mock };
    $transaction: jest.Mock;
  };
  let audit: { record: jest.Mock };
  let provider: jest.Mocked<EntitlementProvider>;
  let service: SubscriptionService;

  // The fixtures expire a month after EVENT_TIME; read them against a fixed
  // "now" one day later, not the real clock (they went stale on 2026-10-29).
  beforeAll(() => {
    jest.useFakeTimers({
      doNotFake: [
        'nextTick',
        'setImmediate',
        'setTimeout',
        'setInterval',
        'queueMicrotask',
      ],
    });
    jest.setSystemTime(new Date(EVENT_TIME.getTime() + 24 * 60 * 60 * 1000));
  });

  afterAll(() => {
    jest.useRealTimers();
  });

  beforeEach(() => {
    entitlementRow = null;
    eventRows = new Map();
    matchedUsers = [{ id: USER_ID }];

    prisma = {
      subscriptionEntitlement: {
        findUnique: jest.fn(() => Promise.resolve(entitlementRow)),
        // INSERT … ON CONFLICT DO NOTHING (createMany skipDuplicates).
        createMany: jest.fn((args: { data: EntitlementRow[] }) => {
          if (entitlementRow) return Promise.resolve({ count: 0 });
          entitlementRow = { ...args.data[0] };
          return Promise.resolve({ count: 1 });
        }),
        // A conditional UPDATE: the OR predicate is evaluated like PostgreSQL
        // would (`field IS NULL OR field < value`), on either watermark.
        updateMany: jest.fn(
          (args: {
            where: {
              userId: string;
              OR: Array<Record<string, null | { lt: Date }>>;
            };
            data: Partial<EntitlementRow>;
          }) => {
            if (
              !entitlementRow ||
              entitlementRow.userId !== args.where.userId
            ) {
              return Promise.resolve({ count: 0 });
            }
            const row = entitlementRow as unknown as Record<string, unknown>;
            const matches = args.where.OR.some((condition) =>
              Object.entries(condition).every(([field, test]) => {
                const current = row[field] as Date | null;
                if (test === null) return current === null;
                return (
                  current !== null && current.getTime() < test.lt.getTime()
                );
              }),
            );
            if (!matches) return Promise.resolve({ count: 0 });
            entitlementRow = { ...entitlementRow, ...args.data };
            return Promise.resolve({ count: 1 });
          },
        ),
      },
      subscriptionWebhookEvent: {
        create: jest.fn((args: { data: EventRow }) => {
          if (eventRows.has(args.data.id)) {
            return Promise.reject(
              Object.assign(new Error('Unique constraint'), { code: 'P2002' }),
            );
          }
          eventRows.set(args.data.id, {
            ...args.data,
            status: SubscriptionWebhookStatus.RECEIVED,
            userId: null,
          });
          return Promise.resolve(args.data);
        }),
        findUniqueOrThrow: jest.fn((args: { where: { id: string } }) =>
          Promise.resolve(eventRows.get(args.where.id)),
        ),
        update: jest.fn(
          (args: {
            where: { id: string };
            data: Omit<Partial<EventRow>, 'attemptCount'> & {
              attemptCount?: number | { increment: number };
            };
          }) => {
            const current = eventRows.get(args.where.id) as EventRow;
            const increment =
              typeof args.data.attemptCount === 'object'
                ? args.data.attemptCount.increment
                : 0;
            const next: EventRow = {
              ...current,
              ...args.data,
              attemptCount: current.attemptCount + increment,
            };
            eventRows.set(args.where.id, next);
            return Promise.resolve(next);
          },
        ),
        updateMany: jest.fn(
          (args: {
            where: { id: string; status?: { in: SubscriptionWebhookStatus[] } };
            data: Partial<EventRow>;
          }) => {
            const current = eventRows.get(args.where.id);
            if (
              !current ||
              (args.where.status &&
                !args.where.status.in.includes(current.status))
            ) {
              return Promise.resolve({ count: 0 });
            }
            eventRows.set(args.where.id, { ...current, ...args.data });
            return Promise.resolve({ count: 1 });
          },
        ),
      },
      user: {
        findMany: jest.fn(() => Promise.resolve(matchedUsers)),
        // ADR-P034 Amendment A: the account's app trial.
        findUnique: jest.fn(() => Promise.resolve(TRIAL_ACCOUNT)),
      },
      $transaction: jest.fn((callback: (tx: unknown) => unknown) =>
        callback(prisma),
      ),
    };
    audit = { record: jest.fn().mockResolvedValue(undefined) };
    provider = {
      enabled: true,
      getEntitlement: jest.fn().mockResolvedValue(activeSnapshot()),
      ensureCustomerDeleted: jest.fn().mockResolvedValue(undefined),
      grantPromotional: jest.fn().mockResolvedValue(undefined),
      revokePromotionals: jest.fn().mockResolvedValue(undefined),
    };
    service = new SubscriptionService(
      prisma as unknown as PrismaService,
      audit as unknown as AuditService,
      provider,
      { provider: 'disabled' },
      NO_OWNERS,
      SWITCH_OFF,
    );
  });

  const event = () => ({
    id: 'event-1',
    type: 'INITIAL_PURCHASE',
    isTransfer: false,
    transferDestinationUserIds: [],
    timestamp: EVENT_TIME,
    environment: 'SANDBOX',
    candidateUserIds: [USER_ID],
  });

  describe('staff promotional changes (ADR-P049 amendment 1)', () => {
    it('grants through the provider, then refreshes the mirror at once', async () => {
      await service.reconcile(USER_ID);
      audit.record.mockClear();
      provider.getEntitlement.mockClear();

      // Within the 30 s reconcile spacing, a staff change still re-fetches.
      await expect(
        service.staffChangePromotional(USER_ID, { grant: 'monthly' }),
      ).resolves.toEqual(expect.objectContaining({ state: 'ACTIVE' }));
      expect(provider.grantPromotional.mock.calls).toEqual([
        [USER_ID, 'monthly'],
      ]);
      expect(provider.getEntitlement.mock.calls).toHaveLength(1);
    });

    it('revokes through the provider and audits the change as staff', async () => {
      await service.reconcile(USER_ID);
      audit.record.mockClear();
      // A later fetch (the clock is frozen in this spec); newest-wins applies.
      jest.setSystemTime(Date.now() + 1_000);
      provider.getEntitlement.mockResolvedValue({
        ...activeSnapshot(),
        isActive: false,
        expiresAt: null,
      });
      await service.staffChangePromotional(USER_ID, { revoke: true });
      expect(provider.revokePromotionals.mock.calls).toEqual([[USER_ID]]);
      expect(audit.record).toHaveBeenCalledWith({
        action: 'SUBSCRIPTION_ENTITLEMENT_CHANGE',
        userId: USER_ID,
        metadata: { active: false, source: 'staff', environment: 'SANDBOX' },
      });
    });

    it('answers 503 when the provider refuses, and changes nothing', async () => {
      provider.grantPromotional.mockRejectedValue(new Error('400'));
      await expect(
        service.staffChangePromotional(USER_ID, { grant: 'yearly' }),
      ).rejects.toThrow('did not accept');
      expect(prisma.subscriptionEntitlement.createMany).not.toHaveBeenCalled();
    });

    it('answers 503 when payments are off', async () => {
      const off = new SubscriptionService(
        prisma as unknown as PrismaService,
        audit as unknown as AuditService,
        { ...provider, enabled: false },
        { provider: 'disabled' },
        NO_OWNERS,
        SWITCH_OFF,
      );
      await expect(
        off.staffChangePromotional(USER_ID, { grant: 'weekly' }),
      ).rejects.toThrow('unavailable');
      expect(provider.grantPromotional.mock.calls).toHaveLength(0);
    });
  });

  // ADR-P034 Amendment A (FEATURE-023 S-F): the trial beside the store mirror.
  it('reports the app trial with or without a mirror, and nothing for a missing account', async () => {
    // The suite runs on fake timers set once (beforeAll); put its "now" back after.
    jest.setSystemTime(new Date('2026-12-15T12:00:00.000Z'));
    try {
      const trial = {
        startedAt: '2026-12-01T00:00:00.000Z',
        endsAt: '2026-12-31T00:00:00.000Z',
        active: true,
      };
      await expect(service.getStatus(USER_ID)).resolves.toMatchObject({
        state: 'UNKNOWN',
        trial,
        source: 'trial',
      });

      entitlementRow = {
        ...activeSnapshot(),
        userId: USER_ID,
        lastProviderEventAt: null,
        lastFetchedAt: null,
        lastReconciledAt: EVENT_TIME,
      };
      await expect(service.getStatus(USER_ID)).resolves.toMatchObject({
        trial,
      });

      prisma.user.findUnique.mockResolvedValueOnce(null);
      await expect(service.getStatus(USER_ID)).resolves.toMatchObject({
        trial: null,
      });
    } finally {
      jest.setSystemTime(new Date(EVENT_TIME.getTime() + 24 * 60 * 60 * 1000));
    }
  });

  // ADR-P034 Amendment A item 11: PRO_ALLOWLIST_EMAILS owner/staff accounts.
  describe('owner access in the status view', () => {
    const owners = resolveProAllowlist({
      PRO_ALLOWLIST_EMAILS: 'Person@Example.com',
    });
    const withOwners = () =>
      new SubscriptionService(
        prisma as unknown as PrismaService,
        audit as unknown as AuditService,
        provider,
        { provider: 'disabled' },
        owners,
        SWITCH_OFF,
      );

    it('reports a listed account ACTIVE from "owner", with no mirror and no trial left', async () => {
      // EVENT_TIME + 1 day is before TRIAL_ACCOUNT's trial; end it explicitly.
      prisma.user.findUnique.mockResolvedValueOnce({
        email: 'PERSON@example.com',
        trialStartedAt: new Date('2025-01-01T00:00:00.000Z'),
      });
      await expect(withOwners().getStatus(USER_ID)).resolves.toMatchObject({
        state: 'ACTIVE',
        source: 'owner',
        trial: { active: false },
      });
    });

    it('keeps a listed account ACTIVE over an expired store mirror', async () => {
      entitlementRow = {
        ...activeSnapshot(),
        expiresAt: new Date('2020-01-01T00:00:00.000Z'),
        userId: USER_ID,
        lastProviderEventAt: null,
        lastFetchedAt: null,
        lastReconciledAt: EVENT_TIME,
      };
      await expect(withOwners().getStatus(USER_ID)).resolves.toMatchObject({
        state: 'ACTIVE',
        source: 'owner',
      });
    });

    it('leaves an unlisted account to the store and the trial', async () => {
      prisma.user.findUnique.mockResolvedValueOnce({
        email: 'someone@example.com',
        trialStartedAt: new Date('2025-01-01T00:00:00.000Z'),
      });
      await expect(withOwners().getStatus(USER_ID)).resolves.toMatchObject({
        state: 'UNKNOWN',
        source: null,
      });

      entitlementRow = {
        ...activeSnapshot(),
        userId: USER_ID,
        lastProviderEventAt: null,
        lastFetchedAt: null,
        lastReconciledAt: EVENT_TIME,
      };
      prisma.user.findUnique.mockResolvedValueOnce({
        email: 'someone@example.com',
        trialStartedAt: new Date('2025-01-01T00:00:00.000Z'),
      });
      await expect(withOwners().getStatus(USER_ID)).resolves.toMatchObject({
        state: 'ACTIVE',
        source: 'store',
      });
    });
  });

  it('reports UNKNOWN with no mirror, then ACTIVE only before its expiry', async () => {
    await expect(service.getStatus(USER_ID)).resolves.toEqual(
      expect.objectContaining({ state: 'UNKNOWN', lastReconciledAt: null }),
    );

    entitlementRow = {
      ...activeSnapshot(),
      userId: USER_ID,
      lastProviderEventAt: null,
      lastFetchedAt: null,
      lastReconciledAt: EVENT_TIME,
    };
    await expect(service.getStatus(USER_ID)).resolves.toEqual(
      expect.objectContaining({ state: 'ACTIVE' }),
    );
    entitlementRow = {
      ...entitlementRow,
      expiresAt: new Date('2020-01-01T00:00:00.000Z'),
    };
    await expect(service.getStatus(USER_ID)).resolves.toEqual(
      expect.objectContaining({ state: 'INACTIVE' }),
    );
  });

  it('reconciles from provider, persists the mirror and audits only a change', async () => {
    await expect(service.reconcile(USER_ID)).resolves.toEqual(
      expect.objectContaining({ state: 'ACTIVE', periodType: 'trial' }),
    );
    expect(prisma.subscriptionEntitlement.createMany).toHaveBeenCalledTimes(1);
    expect(audit.record).toHaveBeenCalledWith({
      action: 'SUBSCRIPTION_ENTITLEMENT_CHANGE',
      userId: USER_ID,
      metadata: {
        active: true,
        source: 'manual',
        environment: 'SANDBOX',
      },
    });

    // ADR-P046: a reconcile within 30 s answers from the mirror.
    audit.record.mockClear();
    provider.getEntitlement.mockClear();
    await service.reconcile(USER_ID);
    expect(provider.getEntitlement.mock.calls).toHaveLength(0);
    expect(audit.record).not.toHaveBeenCalled();

    // After 30 s it asks the provider again; nothing changed, so no audit.
    jest.setSystemTime(Date.now() + RECONCILE_MIN_INTERVAL_MS + 1);
    await service.reconcile(USER_ID);
    expect(provider.getEntitlement.mock.calls).toHaveLength(1);
    expect(audit.record).not.toHaveBeenCalled();
  });

  it('newest wins: a slower, older fetch never overwrites a newer snapshot (ADR-P046)', async () => {
    const newer = new Date(Date.now() + 5_000);
    entitlementRow = {
      ...activeSnapshot(),
      isActive: false,
      userId: USER_ID,
      lastProviderEventAt: null,
      lastFetchedAt: newer,
      lastReconciledAt: new Date(Date.now() - RECONCILE_MIN_INTERVAL_MS - 1),
    };

    // This reconcile's fetch completes at "now", before the stored one.
    await service.reconcile(USER_ID);

    expect(entitlementRow.isActive).toBe(false);
    expect(entitlementRow.lastFetchedAt).toEqual(newer);
    expect(audit.record).not.toHaveBeenCalled();
  });

  it('a newer fetch replaces an older snapshot', async () => {
    entitlementRow = {
      ...activeSnapshot(),
      isActive: false,
      userId: USER_ID,
      lastProviderEventAt: null,
      lastFetchedAt: new Date(Date.now() - 60_000),
      lastReconciledAt: new Date(Date.now() - 60_000),
    };

    await service.reconcile(USER_ID);

    expect(entitlementRow.isActive).toBe(true);
    expect(audit.record).toHaveBeenCalledWith(
      expect.objectContaining({ action: 'SUBSCRIPTION_ENTITLEMENT_CHANGE' }),
    );
  });

  it('the status view applies the production sandbox rule (ADR-P046)', async () => {
    entitlementRow = {
      ...activeSnapshot(),
      entitlementId: 'appfitness_pro',
      environment: 'SANDBOX',
      userId: USER_ID,
      lastProviderEventAt: null,
      lastFetchedAt: null,
      lastReconciledAt: new Date(),
    };
    const production = new SubscriptionService(
      prisma as unknown as PrismaService,
      audit as unknown as AuditService,
      provider,
      {
        provider: 'revenuecat',
        secretApiKey: 'secret',
        webhookAuthToken: 'a'.repeat(32),
        webhookSigningSecret: 'b'.repeat(32),
        entitlementId: 'appfitness_pro',
        rejectSandbox: true,
        sandboxAllowedUserIds: new Set<string>(),
      },
      NO_OWNERS,
      SWITCH_OFF,
    );
    await expect(production.getStatus(USER_ID)).resolves.toMatchObject({
      state: 'INACTIVE',
    });
  });

  // ADR-P034 Amendment A item 12: the app follows the server's switch.
  it.each([false, true])(
    'reports the paywall switch (enforced: %s) beside everything else',
    async (enforced) => {
      const switched = new SubscriptionService(
        prisma as unknown as PrismaService,
        audit as unknown as AuditService,
        provider,
        { provider: 'disabled' },
        NO_OWNERS,
        paywallState({ enforced }),
      );
      await expect(switched.getStatus(USER_ID)).resolves.toMatchObject({
        enforced,
      });
    },
  );

  // ADR-P034 Amendment A item 13: the phone shows the days the guard applies.
  describe('trial after the first activation', () => {
    const statusWith = (activatedAt: Date | null) =>
      new SubscriptionService(
        prisma as unknown as PrismaService,
        audit as unknown as AuditService,
        provider,
        { provider: 'disabled' },
        NO_OWNERS,
        paywallState({ enforced: true, activatedAt }),
      );

    it('an account from before activation counts its trial from activation', async () => {
      const activatedAt = new Date('2027-01-10T00:00:00.000Z');
      await expect(
        statusWith(activatedAt).getStatus(USER_ID),
      ).resolves.toMatchObject({
        trial: {
          startedAt: '2027-01-10T00:00:00.000Z',
          endsAt: '2027-02-09T00:00:00.000Z',
        },
      });
    });

    it('an account created after activation keeps its own start', async () => {
      await expect(
        statusWith(new Date('2026-11-01T00:00:00.000Z')).getStatus(USER_ID),
      ).resolves.toMatchObject({
        trial: { startedAt: TRIAL_ACCOUNT.trialStartedAt.toISOString() },
      });
    });

    it('never activated: the account’s own start, as before', async () => {
      await expect(statusWith(null).getStatus(USER_ID)).resolves.toMatchObject({
        trial: { startedAt: TRIAL_ACCOUNT.trialStartedAt.toISOString() },
      });
    });
  });

  it('fails reconciliation closed when disabled or when provider lookup fails', async () => {
    Object.defineProperty(provider, 'enabled', { value: false });
    await expect(service.reconcile(USER_ID)).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
    expect(provider.getEntitlement.mock.calls).toHaveLength(0);

    Object.defineProperty(provider, 'enabled', { value: true });
    provider.getEntitlement.mockRejectedValue(new Error('provider secret'));
    await expect(service.reconcile(USER_ID)).rejects.toBeInstanceOf(
      ServiceUnavailableException,
    );
  });

  it('ingests one event, resolves the owned UUID and stores no raw payload', async () => {
    const result = await service.ingestWebhook(event(), 'a'.repeat(64));
    expect(result).toEqual({
      accepted: true,
      duplicate: false,
      outcome: 'PROCESSED',
    });
    expect(provider.getEntitlement.mock.calls).toContainEqual([USER_ID]);
    expect(entitlementRow).toEqual(
      expect.objectContaining({
        userId: USER_ID,
        lastProviderEventAt: EVENT_TIME,
      }),
    );
    expect(eventRows.get('event-1')).toEqual(
      expect.objectContaining({
        status: SubscriptionWebhookStatus.PROCESSED,
        userId: USER_ID,
      }),
    );
    expect(prisma.subscriptionWebhookEvent.create).toHaveBeenCalledWith({
      data: {
        id: 'event-1',
        eventType: 'INITIAL_PURCHASE',
        eventTimestamp: EVENT_TIME,
        environment: 'SANDBOX',
        payloadHash: 'a'.repeat(64),
        attemptCount: 1,
      },
    });
  });

  it('answers a completed duplicate without another provider call or audit', async () => {
    await service.ingestWebhook(event(), 'a'.repeat(64));
    provider.getEntitlement.mockClear();
    audit.record.mockClear();

    await expect(
      service.ingestWebhook(event(), 'a'.repeat(64)),
    ).resolves.toEqual({
      accepted: true,
      duplicate: true,
      outcome: 'PROCESSED',
    });
    expect(provider.getEntitlement.mock.calls).toHaveLength(0);
    expect(audit.record).not.toHaveBeenCalled();
  });

  it('rejects one event id reused with different bytes', async () => {
    await service.ingestWebhook(event(), 'a'.repeat(64));
    await expect(
      service.ingestWebhook(event(), 'b'.repeat(64)),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it.each([
    ['no owned id', []],
    ['aliases spanning two accounts', [{ id: USER_ID }, { id: OTHER_USER_ID }]],
  ])('ignores %s without calling the provider', async (_name, users) => {
    matchedUsers = users;
    const result = await service.ingestWebhook(event(), 'a'.repeat(64));
    expect(result.outcome).toBe('IGNORED');
    expect(provider.getEntitlement.mock.calls).toHaveLength(0);
    expect(eventRows.get('event-1')?.status).toBe(
      SubscriptionWebhookStatus.IGNORED,
    );
  });

  it('marks a failed reconciliation retryable and succeeds on the same event id later', async () => {
    provider.getEntitlement.mockRejectedValueOnce(new Error('temporary'));
    await expect(
      service.ingestWebhook(event(), 'a'.repeat(64)),
    ).rejects.toBeInstanceOf(ServiceUnavailableException);
    expect(eventRows.get('event-1')).toEqual(
      expect.objectContaining({
        status: SubscriptionWebhookStatus.FAILED,
        attemptCount: 1,
      }),
    );

    await expect(
      service.ingestWebhook(event(), 'a'.repeat(64)),
    ).resolves.toEqual(
      expect.objectContaining({ outcome: 'PROCESSED', duplicate: false }),
    );
    expect(eventRows.get('event-1')?.attemptCount).toBe(2);
  });

  it('does not move lastProviderEventAt backwards for an out-of-order event', async () => {
    entitlementRow = {
      ...activeSnapshot(),
      userId: USER_ID,
      lastProviderEventAt: new Date('2026-10-01T00:00:00.000Z'),
      lastFetchedAt: null,
      lastReconciledAt: EVENT_TIME,
    };
    await service.ingestWebhook(event(), 'a'.repeat(64));
    expect(entitlementRow.lastProviderEventAt).toEqual(
      new Date('2026-10-01T00:00:00.000Z'),
    );
  });

  it('deletes the provider customer before local account deletion and audits no identifier', async () => {
    await service.deleteProviderCustomer(USER_ID);
    expect(provider.ensureCustomerDeleted.mock.calls).toContainEqual([USER_ID]);
    expect(audit.record).toHaveBeenCalledWith({
      action: 'SUBSCRIPTION_PROVIDER_DELETE',
      userId: USER_ID,
    });

    Object.defineProperty(provider, 'enabled', { value: false });
    audit.record.mockClear();
    await service.deleteProviderCustomer(USER_ID);
    expect(audit.record).not.toHaveBeenCalled();
  });
});
