type StoreModule = typeof import('./subscription-store');
type RuntimeModule = typeof import('./subscription-runtime');
type AccessModule = typeof import('@/shared/application/entitlement-access');
type Listener = (status: string, session: FakeSession | null) => void;

interface FakeSession {
  readonly user: { readonly id: string };
  readonly generation: number;
}

const ANDROID_KEY = 'EXPO_PUBLIC_REVENUECAT_ANDROID_API_KEY';
const TEST_STORE_KEY = 'EXPO_PUBLIC_REVENUECAT_TEST_STORE_API_KEY';
const ACCOUNT_A = '7f1c9d2e-4b3a-4c5d-8e6f-0a1b2c3d4e5f';
const ACCOUNT_B = '2d4e6f8a-1b3c-4d5e-9f0a-b1c2d3e4f5a6';

interface Harness {
  readonly store: StoreModule;
  readonly runtime: RuntimeModule;
  readonly access: AccessModule;
  readonly constructed: jest.Mock;
  readonly getAccess: jest.Mock;
  readonly logError: jest.Mock;
  signIn(userId: string): void;
  signOut(): void;
  /** Holds the next access read for `userId` until `release` is called. */
  holdAccess(userId: string): { release(): void };
  startLikeRootLayout(): void;
}

/**
 * Loads the real subscription store, purchase runtime and entitlement
 * projection in their production import order, against a session source that
 * notifies listeners in registration order like `session-manager.ts` does.
 */
function loadHarness(options: {
  entitled: string[];
  signedInAs?: string;
  /** ADR-P034 Amendment A: the trial end the offline cache holds. */
  cachedTrialEndsAt?: string;
  /** Amendment A item 11: whether the offline cache holds owner access. */
  cachedOwner?: boolean;
  /**
   * Amendment A item 12: the paywall switch as the offline cache holds it.
   * On by default here: this suite is about enforced access.
   */
  cachedEnforced?: boolean;
}): Harness {
  const listeners = new Set<Listener>();
  let generation = 0;
  let session: FakeSession | null = options.signedInAs
    ? { user: { id: options.signedInAs }, generation: ++generation }
    : null;
  const snapshotOf = (s: FakeSession) => ({
    userId: s.user.id,
    generation: s.generation,
    accessToken: 'access',
    user: s.user,
  });
  const emit = () => {
    for (const listener of listeners) listener(session ? 'authenticated' : 'signedOut', session);
  };

  const entitled = new Set(options.entitled);
  const holds = new Map<string, Promise<void>>();
  let providerUserId: string | null = null;
  const constructed = jest.fn();
  const logError = jest.fn();
  const getAccess = jest.fn(async () => {
    const owner = providerUserId;
    const hold = owner ? holds.get(owner) : undefined;
    if (owner && hold) {
      holds.delete(owner);
      await hold;
    }
    const isActive = owner !== null && entitled.has(owner);
    return { isActive, expiresAt: null, productId: null, willRenew: isActive };
  });

  let store!: StoreModule;
  let runtime!: RuntimeModule;
  let access!: AccessModule;
  jest.isolateModules(() => {
    jest.doMock('react-native', () => ({
      Platform: { OS: 'android' },
      Linking: { openURL: jest.fn() },
    }));
    jest.doMock('@/shared/infrastructure/logging', () => ({ logError }));
    jest.doMock('@/features/authentication', () => ({
      getSession: () => session,
      getSessionSnapshot: () => (session ? snapshotOf(session) : null),
      requireSessionSnapshot: () => {
        if (!session) throw new Error('Not authenticated');
        return snapshotOf(session);
      },
      isSessionCurrent: (snapshot: { userId: string; generation: number }) =>
        session !== null &&
        snapshot.userId === session.user.id &&
        snapshot.generation === session.generation,
      refreshTokens: jest.fn(),
      subscribe: (listener: Listener) => {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
      // Same contract as session-scope.ts: synchronous reset on owner change.
      bindStoreToSession: (reset: () => void) => {
        let owner = session?.user.id ?? null;
        listeners.add((_status, next) => {
          const id = next?.user.id ?? null;
          if (id === owner) return;
          owner = id;
          reset();
        });
      },
    }));
    jest.doMock('react-native-purchases', () => {
      throw new Error('the native SDK must never load in this test');
    });
    // ADR-P034 Amendment A: the app-trial cache (no SQLite in this harness).
    jest.doMock('./infrastructure/app-trial-cache', () => ({
      readCachedTrialEnd: jest.fn(async () => options.cachedTrialEndsAt ?? null),
      writeCachedTrialEnd: jest.fn(async () => undefined),
      readCachedOwner: jest.fn(async () => options.cachedOwner ?? false),
      writeCachedOwner: jest.fn(async () => undefined),
      readCachedEnforced: jest.fn(async () => options.cachedEnforced ?? true),
      writeCachedEnforced: jest.fn(async () => undefined),
    }));
    jest.doMock('./infrastructure/revenuecat-purchases.adapter', () => ({
      RevenueCatPurchasesAdapter: class {
        constructor() {
          constructed();
        }
        configure = jest.fn(async (input: { appUserId: string }) => {
          providerUserId = input.appUserId;
        });
        logIn = jest.fn(async (userId: string) => {
          providerUserId = userId;
        });
        getAccess = getAccess;
        restorePurchases = getAccess;
        loadMonthlyOffer = jest.fn(async () => null);
        purchase = jest.fn();
        openManagement = jest.fn();
      },
    }));
    // Production import order: the feature barrel (and so the store module)
    // is evaluated before the root layout calls the initializers.
    /* eslint-disable @typescript-eslint/no-require-imports */
    store = require('./subscription-store') as StoreModule;
    runtime = require('./subscription-runtime') as RuntimeModule;
    access = require('@/shared/application/entitlement-access') as AccessModule;
    /* eslint-enable @typescript-eslint/no-require-imports */
  });

  return {
    store,
    runtime,
    access,
    constructed,
    getAccess,
    logError,
    signIn: (userId) => {
      session = { user: { id: userId }, generation: ++generation };
      emit();
    },
    signOut: () => {
      session = null;
      emit();
    },
    holdAccess: (userId) => {
      let release!: () => void;
      holds.set(userId, new Promise<void>((resolve) => (release = resolve)));
      return { release: () => release() };
    },
    // ADR-P034 Amendment A item 12: the root layout only wires enforcement;
    // the purchase runtime starts once the (cached or served) switch is on.
    startLikeRootLayout: () => {
      store.initializeSubscriptionAccessEnforcement();
    },
  };
}

async function settle(): Promise<void> {
  for (let i = 0; i < 10; i += 1) await new Promise((resolve) => setTimeout(resolve, 0));
}

describe('subscription store session lifecycle (BUG-031)', () => {
  const original = { android: process.env[ANDROID_KEY], testStore: process.env[TEST_STORE_KEY] };
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    process.env[ANDROID_KEY] = 'goog_public';
    delete process.env[TEST_STORE_KEY];
    globalThis.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200 }) as typeof fetch;
  });

  afterAll(() => {
    if (original.android === undefined) delete process.env[ANDROID_KEY];
    else process.env[ANDROID_KEY] = original.android;
    if (original.testStore === undefined) delete process.env[TEST_STORE_KEY];
    else process.env[TEST_STORE_KEY] = original.testStore;
    globalThis.fetch = originalFetch;
  });

  it('makes an active subscriber writable after sign-in without visiting /subscription', async () => {
    const harness = loadHarness({ entitled: [ACCOUNT_A] });
    harness.startLikeRootLayout();
    await settle();

    harness.signIn(ACCOUNT_A);
    await settle();

    const { status, issue } = harness.store.subscriptionStore.getState();
    expect({
      access: harness.access.getEntitlementAccess(),
      status,
      issue,
      providerReads: harness.getAccess.mock.calls.length,
    }).toEqual({
      access: { mode: 'active', userId: ACCOUNT_A },
      status: 'ready',
      issue: null,
      providerReads: 1,
    });
  });

  it('makes an active subscriber writable after a cold-start session restoration', async () => {
    const harness = loadHarness({ entitled: [ACCOUNT_A] });
    harness.startLikeRootLayout();
    await settle();

    // The persisted session is restored after the composition root ran. The
    // first provider read fails closed ("checking") until it answers.
    const held = harness.holdAccess(ACCOUNT_A);
    harness.signIn(ACCOUNT_A);
    await settle();
    expect(harness.access.getEntitlementAccess()).toEqual({ mode: 'checking', userId: ACCOUNT_A });

    held.release();
    await settle();
    expect(harness.access.getEntitlementAccess()).toEqual({ mode: 'active', userId: ACCOUNT_A });
  });

  it('reads access for a session that already exists when the root layout starts', async () => {
    const harness = loadHarness({ entitled: [ACCOUNT_A], signedInAs: ACCOUNT_A });
    harness.startLikeRootLayout();
    await settle();

    expect(harness.access.getEntitlementAccess()).toEqual({ mode: 'active', userId: ACCOUNT_A });
  });

  it('keeps an account without an entitlement read-only after sign-in', async () => {
    const harness = loadHarness({ entitled: [] });
    harness.startLikeRootLayout();
    await settle();

    harness.signIn(ACCOUNT_B);
    await settle();

    expect(harness.access.getEntitlementAccess()).toEqual({ mode: 'read-only', userId: ACCOUNT_B });
  });

  it("never publishes the previous account's result after an account switch", async () => {
    const harness = loadHarness({ entitled: [ACCOUNT_A] });
    harness.startLikeRootLayout();
    await settle();
    const published: unknown[] = [];
    harness.access.subscribeEntitlementAccess(() =>
      published.push(harness.access.getEntitlementAccess()),
    );

    const heldA = harness.holdAccess(ACCOUNT_A);
    harness.signIn(ACCOUNT_A);
    await settle();
    harness.signIn(ACCOUNT_B);
    heldA.release();
    await settle();

    expect(harness.access.getEntitlementAccess()).toEqual({ mode: 'read-only', userId: ACCOUNT_B });
    expect(published).not.toContainEqual({ mode: 'active', userId: ACCOUNT_A });
    expect(published).not.toContainEqual({ mode: 'active', userId: ACCOUNT_B });
  });

  it('initializes idempotently: one adapter and one access read per session change', async () => {
    const harness = loadHarness({ entitled: [ACCOUNT_A] });
    harness.startLikeRootLayout();
    harness.startLikeRootLayout();
    await settle();

    harness.signIn(ACCOUNT_A);
    await settle();

    expect(harness.constructed).toHaveBeenCalledTimes(1);
    expect(harness.getAccess).toHaveBeenCalledTimes(1);
    expect(harness.access.getEntitlementAccess()).toEqual({ mode: 'active', userId: ACCOUNT_A });
  });

  // ADR-P034 Amendment A (FEATURE-023 S-F): the app trial is access too.
  describe('app trial', () => {
    const inDays = (days: number) => new Date(Date.now() + days * 86_400_000).toISOString();
    const serverTrial = (endsAt: string | null, source: string | null = null, enforced = true) =>
      jest.fn().mockImplementation(async (url: string) =>
        url.endsWith('/subscriptions/status')
          ? {
              ok: true,
              status: 200,
              json: async () => ({ trial: endsAt ? { endsAt } : null, source, enforced }),
            }
          : { ok: true, status: 200 },
      ) as unknown as typeof fetch;

    // ADR-P034 Amendment A item 12: PAYWALL_ENFORCEMENT, read from the server.
    describe('the paywall switch', () => {
      it('off: everyone stays unregulated and the store SDK is never started, key or not', async () => {
        globalThis.fetch = serverTrial(inDays(-200), 'trial', false);
        const harness = loadHarness({ entitled: [], cachedEnforced: false });
        harness.startLikeRootLayout();
        harness.signIn(ACCOUNT_B);
        await settle();

        expect(harness.access.getEntitlementAccess()).toEqual({
          mode: 'unregulated',
          userId: null,
        });
        expect(harness.constructed).not.toHaveBeenCalled();
        expect(harness.store.subscriptionStore.getState().status).toBe('unavailable');
      });

      it('off from the server wins over an "on" left in the cache', async () => {
        globalThis.fetch = serverTrial(inDays(-200), 'trial', false);
        const harness = loadHarness({ entitled: [], cachedEnforced: true });
        harness.startLikeRootLayout();
        harness.signIn(ACCOUNT_B);
        await settle();

        expect(harness.access.getEntitlementAccess().mode).toBe('unregulated');
      });

      it('a server that does not report the switch counts as off', async () => {
        globalThis.fetch = jest
          .fn()
          .mockImplementation(async (url: string) =>
            url.endsWith('/subscriptions/status')
              ? { ok: true, status: 200, json: async () => ({ trial: null, source: null }) }
              : { ok: true, status: 200 },
          ) as unknown as typeof fetch;
        const harness = loadHarness({ entitled: [], cachedEnforced: false });
        harness.startLikeRootLayout();
        harness.signIn(ACCOUNT_B);
        await settle();

        expect(harness.access.getEntitlementAccess().mode).toBe('unregulated');
        expect(harness.constructed).not.toHaveBeenCalled();
      });

      it('on in a build without a store key: the trial, then read-only, still apply', async () => {
        delete process.env[ANDROID_KEY];
        const ended = inDays(-3);
        globalThis.fetch = serverTrial(ended);
        const harness = loadHarness({ entitled: [], cachedEnforced: false });
        harness.startLikeRootLayout();
        harness.signIn(ACCOUNT_B);
        await settle();

        expect(harness.access.getEntitlementAccess()).toEqual({
          mode: 'read-only',
          userId: ACCOUNT_B,
        });
        expect(harness.access.getAccessEndedAt()).toBe(ended);
      });

      it('turned on while signed in: the store starts and the account is enforced', async () => {
        let enforced = false;
        globalThis.fetch = jest.fn().mockImplementation(async (url: string) =>
          url.endsWith('/subscriptions/status')
            ? {
                ok: true,
                status: 200,
                json: async () => ({ trial: { endsAt: inDays(-3) }, source: null, enforced }),
              }
            : { ok: true, status: 200 },
        ) as unknown as typeof fetch;
        const harness = loadHarness({ entitled: [ACCOUNT_A], cachedEnforced: false });
        harness.startLikeRootLayout();
        harness.signIn(ACCOUNT_A);
        await settle();
        expect(harness.access.getEntitlementAccess().mode).toBe('unregulated');

        // The next status read (here: an account change back) sees it on.
        enforced = true;
        harness.signOut();
        harness.signIn(ACCOUNT_A);
        await settle();
        expect(harness.constructed).toHaveBeenCalledTimes(1);
        expect(harness.access.getEntitlementAccess()).toEqual({
          mode: 'active',
          userId: ACCOUNT_A,
        });
      });
    });

    it('makes an account without a store subscription writable during its server trial', async () => {
      globalThis.fetch = serverTrial(inDays(12));
      const harness = loadHarness({ entitled: [] });
      harness.startLikeRootLayout();
      harness.signIn(ACCOUNT_B);
      await settle();

      expect(harness.access.getEntitlementAccess()).toEqual({ mode: 'active', userId: ACCOUNT_B });
    });

    it('goes read-only once the server says the trial is over, frozen at its end', async () => {
      const ended = inDays(-3);
      globalThis.fetch = serverTrial(ended);
      const harness = loadHarness({ entitled: [] });
      harness.startLikeRootLayout();
      harness.signIn(ACCOUNT_B);
      await settle();

      expect(harness.access.getEntitlementAccess()).toEqual({
        mode: 'read-only',
        userId: ACCOUNT_B,
      });
      expect(harness.access.getAccessEndedAt()).toBe(ended);
    });

    it('uses the cached trial end offline', async () => {
      globalThis.fetch = jest.fn().mockRejectedValue(new TypeError('Network request failed'));
      const harness = loadHarness({ entitled: [], cachedTrialEndsAt: inDays(5) });
      harness.startLikeRootLayout();
      harness.signIn(ACCOUNT_B);
      await settle();

      expect(harness.access.getEntitlementAccess()).toEqual({ mode: 'active', userId: ACCOUNT_B });
    });

    // ADR-P034 Amendment A item 11: PRO_ALLOWLIST_EMAILS owner/staff accounts.
    it('keeps a listed owner writable with no store subscription and the trial over', async () => {
      globalThis.fetch = serverTrial(inDays(-200), 'owner');
      const harness = loadHarness({ entitled: [] });
      harness.startLikeRootLayout();
      harness.signIn(ACCOUNT_B);
      await settle();

      expect(harness.access.getEntitlementAccess()).toEqual({ mode: 'active', userId: ACCOUNT_B });
    });

    it('keeps an unlisted account past its trial read-only', async () => {
      globalThis.fetch = serverTrial(inDays(-200), 'trial');
      const harness = loadHarness({ entitled: [] });
      harness.startLikeRootLayout();
      harness.signIn(ACCOUNT_B);
      await settle();

      expect(harness.access.getEntitlementAccess()).toEqual({
        mode: 'read-only',
        userId: ACCOUNT_B,
      });
    });

    it('uses the cached owner access offline', async () => {
      globalThis.fetch = jest.fn().mockRejectedValue(new TypeError('Network request failed'));
      const harness = loadHarness({
        entitled: [],
        cachedTrialEndsAt: inDays(-200),
        cachedOwner: true,
      });
      harness.startLikeRootLayout();
      harness.signIn(ACCOUNT_B);
      await settle();

      expect(harness.access.getEntitlementAccess()).toEqual({ mode: 'active', userId: ACCOUNT_B });
    });
  });
});
