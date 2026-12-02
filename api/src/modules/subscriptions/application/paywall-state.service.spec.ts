import type { PaywallConfig } from '../../../config/paywall.config';
import {
  type RevenueCatConfig,
  resolveRevenueCatConfig,
} from '../../../config/revenuecat.config';
import type { AppConfigService } from '../../app-config/app-config.service';
import type { PrismaService } from '../../database/prisma.service';
import { PaywallStateService, type PaywallRow } from './paywall-state.service';

const UNSET: PaywallConfig = { enforced: false, explicit: false };
const ENV_ON: PaywallConfig = { enforced: true, explicit: true };
const STORES_ON: RevenueCatConfig = resolveRevenueCatConfig({
  REVENUECAT_PROVIDER: 'revenuecat',
  REVENUECAT_SECRET_API_KEY: 'sk_unit',
  REVENUECAT_WEBHOOK_AUTH_TOKEN: 'a'.repeat(32),
  REVENUECAT_WEBHOOK_SIGNING_SECRET: 'b'.repeat(32),
  REVENUECAT_ENTITLEMENT_ID: 'appfitness_pro',
});
const STORES_OFF: RevenueCatConfig = { provider: 'disabled' };
/** The resolution fields when nothing blocks the request. */
const open = (enforced: boolean) => ({
  enforced,
  requested: enforced,
  blockedReason: null,
});

/** A single in-memory `app_config` row behind the two calls the service makes. */
function store(initial: PaywallRow) {
  const row = { ...initial };
  const appConfig = {
    updateMany: jest.fn(
      (args: {
        where: { paywallActivatedAt: null };
        data: { paywallActivatedAt: Date };
      }) => {
        if (row.paywallActivatedAt !== null) {
          return Promise.resolve({ count: 0 });
        }
        (row as { paywallActivatedAt: Date | null }).paywallActivatedAt =
          args.data.paywallActivatedAt;
        return Promise.resolve({ count: 1 });
      },
    ),
    findUniqueOrThrow: jest.fn(() =>
      Promise.resolve({ paywallActivatedAt: row.paywallActivatedAt }),
    ),
  };
  return { row, prisma: { appConfig } as unknown as PrismaService, appConfig };
}

function service(
  initial: PaywallRow,
  environment: PaywallConfig = UNSET,
  stores: RevenueCatConfig = STORES_ON,
): {
  paywall: PaywallStateService;
  row: PaywallRow;
  appConfig: ReturnType<typeof store>['appConfig'];
} {
  const { row, prisma, appConfig } = store(initial);
  const config = {
    current: jest.fn(() => Promise.resolve({ ...row })),
  } as unknown as AppConfigService;
  return {
    paywall: new PaywallStateService(prisma, config, environment, stores),
    row,
    appConfig,
  };
}

// ADR-P034 Amendment A item 13.
describe('PaywallStateService', () => {
  afterEach(() => jest.useRealTimers());

  it('off and never activated: records nothing', async () => {
    const { paywall, appConfig } = service({
      paywallEnforcement: null,
      paywallActivatedAt: null,
    });
    await expect(paywall.current()).resolves.toEqual({
      ...open(false),
      source: 'default',
      activatedAt: null,
    });
    expect(appConfig.updateMany).not.toHaveBeenCalled();
  });

  it('turned on in the backoffice: records the first activation once', async () => {
    const now = new Date('2027-02-01T09:00:00.000Z');
    jest.useFakeTimers().setSystemTime(now);
    const { paywall, row, appConfig } = service({
      paywallEnforcement: 'on',
      paywallActivatedAt: null,
    });

    await expect(paywall.current()).resolves.toEqual({
      ...open(true),
      source: 'backoffice',
      activatedAt: now,
    });
    expect(row.paywallActivatedAt).toEqual(now);

    jest.setSystemTime(new Date('2027-02-05T09:00:00.000Z'));
    await expect(paywall.current()).resolves.toMatchObject({
      activatedAt: now,
    });
    expect(appConfig.updateMany).toHaveBeenCalledTimes(1);
  });

  it('turned on by PAYWALL_ENFORCEMENT: records it too', async () => {
    const { paywall, row } = service(
      { paywallEnforcement: null, paywallActivatedAt: null },
      ENV_ON,
    );
    await expect(paywall.current()).resolves.toMatchObject({
      enforced: true,
      source: 'environment',
    });
    expect(row.paywallActivatedAt).not.toBeNull();
  });

  it('turned off and on again: the first activation stands (no trial restarts)', async () => {
    const first = new Date('2027-01-01T00:00:00.000Z');
    const { paywall, row, appConfig } = service({
      paywallEnforcement: 'off',
      paywallActivatedAt: first,
    });
    await expect(paywall.current()).resolves.toEqual({
      ...open(false),
      source: 'backoffice',
      activatedAt: first,
    });

    (row as { paywallEnforcement: string | null }).paywallEnforcement = 'on';
    await expect(paywall.current()).resolves.toMatchObject({
      enforced: true,
      activatedAt: first,
    });
    expect(appConfig.updateMany).not.toHaveBeenCalled();
  });

  it('a backoffice "off" wins over PAYWALL_ENFORCEMENT=on', async () => {
    const { paywall, appConfig } = service(
      { paywallEnforcement: 'off', paywallActivatedAt: null },
      ENV_ON,
    );
    await expect(paywall.current()).resolves.toEqual({
      ...open(false),
      source: 'backoffice',
      activatedAt: null,
    });
    expect(appConfig.updateMany).not.toHaveBeenCalled();
  });

  // Codex review on #301: store purchases untrusted → paid and promotional
  // Pro grant nothing, so "on" would lock paying users out after the trial.
  describe('with the store provider disabled', () => {
    it.each([
      ['backoffice "on"', 'on', UNSET, 'backoffice'],
      ['PAYWALL_ENFORCEMENT=on', null, ENV_ON, 'environment'],
    ] as const)(
      '%s stays off and never records the activation',
      async (_label, enforcement, environment, source) => {
        const { paywall, row, appConfig } = service(
          { paywallEnforcement: enforcement, paywallActivatedAt: null },
          environment,
          STORES_OFF,
        );
        await expect(paywall.current()).resolves.toEqual({
          enforced: false,
          requested: true,
          blockedReason: 'stores-disabled',
          source,
          activatedAt: null,
        });
        expect(row.paywallActivatedAt).toBeNull();
        expect(appConfig.updateMany).not.toHaveBeenCalled();
      },
    );

    it('warns at boot that the requested on is not in effect', async () => {
      const { paywall } = service(
        { paywallEnforcement: null, paywallActivatedAt: null },
        ENV_ON,
        STORES_OFF,
      );
      const logger = (
        paywall as unknown as {
          logger: { warn: (m: string) => void; log: (m: string) => void };
        }
      ).logger;
      const warn = jest
        .spyOn(logger, 'warn')
        .mockImplementation(() => undefined);
      const log = jest.spyOn(logger, 'log').mockImplementation(() => undefined);
      await paywall.onApplicationBootstrap();
      expect(warn).toHaveBeenCalledWith(
        expect.stringMatching(/REVENUECAT_PROVIDER is disabled/),
      );
      expect(log).toHaveBeenCalledWith(
        expect.stringMatching(/^Paywall effective: off/),
      );
    });

    it('resolveValue tells the backoffice which values would be blocked', () => {
      const { paywall } = service(
        { paywallEnforcement: null, paywallActivatedAt: null },
        ENV_ON,
        STORES_OFF,
      );
      expect(paywall.storesEnabled).toBe(false);
      expect(paywall.resolveValue('on').blockedReason).toBe('stores-disabled');
      expect(paywall.resolveValue(null).blockedReason).toBe('stores-disabled');
      expect(paywall.resolveValue('off').blockedReason).toBeNull();
    });
  });

  it('two instances racing: the loser reads the winner’s instant', async () => {
    const winner = new Date('2027-02-01T09:00:00.000Z');
    const { paywall, appConfig } = service({
      paywallEnforcement: 'on',
      paywallActivatedAt: null,
    });
    // Another instance recorded it between this one's read and its update.
    appConfig.updateMany.mockResolvedValueOnce({ count: 0 });
    appConfig.findUniqueOrThrow.mockResolvedValueOnce({
      paywallActivatedAt: winner,
    });
    await expect(paywall.current()).resolves.toMatchObject({
      activatedAt: winner,
    });
  });

  it('boot never fails on a read error, and says so in the log', async () => {
    const { paywall } = service({
      paywallEnforcement: null,
      paywallActivatedAt: null,
    });
    jest
      .spyOn(paywall, 'current')
      .mockRejectedValueOnce(new Error('database unavailable'));
    const log = jest
      .spyOn(
        (paywall as unknown as { logger: { error: (m: string) => void } })
          .logger,
        'error',
      )
      .mockImplementation(() => undefined);
    await expect(paywall.onApplicationBootstrap()).resolves.toBeUndefined();
    expect(log).toHaveBeenCalledWith(
      expect.stringMatching(/database unavailable/),
    );
  });
});
