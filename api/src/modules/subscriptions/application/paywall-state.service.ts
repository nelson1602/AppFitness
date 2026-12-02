import {
  Inject,
  Injectable,
  Logger,
  type OnApplicationBootstrap,
} from '@nestjs/common';
import type { Prisma } from '@prisma/client';

import {
  PAYWALL_CONFIG,
  type PaywallConfig,
} from '../../../config/paywall.config';
import {
  REVENUECAT_CONFIG,
  type RevenueCatConfig,
} from '../../../config/revenuecat.config';
import { AppConfigService } from '../../app-config/app-config.service';
import { PrismaService } from '../../database/prisma.service';
import {
  type PaywallDbValue,
  type PaywallResolution,
  type PaywallState,
  parsePaywallDbValue,
  resolvePaywall,
} from '../domain/paywall-state';

/** The two `app_config` columns the paywall reads. */
export interface PaywallRow {
  readonly paywallEnforcement: string | null;
  readonly paywallActivatedAt: Date | null;
}

type ConfigClient = Pick<Prisma.TransactionClient, 'appConfig'>;

/**
 * The paywall's effective state (ADR-P034 Amendment A items 12 and 13): the
 * backoffice value in `app_config`, else `PAYWALL_ENFORCEMENT`, else off. The
 * first time it is effectively on, the instant is recorded once and never
 * cleared, whichever of the two turned it on.
 *
 * Read on every paid write and status read: one primary-key read of a single
 * row, so a change in the backoffice applies at once on every instance.
 */
@Injectable()
export class PaywallStateService implements OnApplicationBootstrap {
  private readonly logger = new Logger('Subscriptions');

  constructor(
    private readonly prisma: PrismaService,
    private readonly appConfig: AppConfigService,
    @Inject(PAYWALL_CONFIG)
    private readonly environment: PaywallConfig,
    @Inject(REVENUECAT_CONFIG)
    private readonly stores: RevenueCatConfig,
  ) {}

  async current(): Promise<PaywallState> {
    return this.settle(await this.appConfig.current());
  }

  /** `PAYWALL_ENFORCEMENT` as the operator set it, for the backoffice. */
  get environmentDefault(): PaywallConfig {
    return this.environment;
  }

  /** Whether store purchases are trusted here (ADR-P046). */
  get storesEnabled(): boolean {
    return this.stores.provider === 'revenuecat';
  }

  /** What a backoffice value would resolve to, without recording anything. */
  resolveValue(value: PaywallDbValue): PaywallResolution {
    return resolvePaywall(value, this.environment, this.storesEnabled);
  }

  /** The effective answer for a row, without recording anything. */
  resolve(row: PaywallRow): PaywallResolution {
    return this.resolveValue(parsePaywallDbValue(row.paywallEnforcement));
  }

  /**
   * Resolves a row already read (by `client`, inside the caller's transaction
   * when given), recording the first activation when it is effectively on.
   */
  async settle(
    row: PaywallRow,
    client: ConfigClient = this.prisma,
  ): Promise<PaywallState> {
    const resolution = this.resolve(row);
    // Only an effective "on" is an activation: a blocked request never is.
    const activatedAt =
      resolution.enforced && row.paywallActivatedAt === null
        ? await this.recordActivation(client)
        : row.paywallActivatedAt;
    return { ...resolution, activatedAt };
  }

  /**
   * Item 13: recorded once. The conditional update makes concurrent instances
   * agree on the first instant; whoever loses reads the winner's value.
   */
  private async recordActivation(client: ConfigClient): Promise<Date> {
    await client.appConfig.updateMany({
      where: { id: 'global', paywallActivatedAt: null },
      data: { paywallActivatedAt: new Date() },
    });
    const row = await client.appConfig.findUniqueOrThrow({
      where: { id: 'global' },
      select: { paywallActivatedAt: true },
    });
    if (row.paywallActivatedAt === null) {
      throw new Error('The paywall activation could not be recorded');
    }
    return row.paywallActivatedAt;
  }

  /** Records an environment-driven activation at boot, and logs the state. */
  async onApplicationBootstrap(): Promise<void> {
    try {
      const state = await this.current();
      if (state.blockedReason === 'stores-disabled') {
        this.logger.warn(
          `Paywall requested on (from ${state.source}) but REVENUECAT_PROVIDER is disabled: it stays off, so paying users are never locked out. Enable the store provider first.`,
        );
      }
      this.logger.log(
        `Paywall effective: ${state.enforced ? 'on' : 'off'} (from ${state.source})${
          state.activatedAt
            ? `, first activated ${state.activatedAt.toISOString()}`
            : ''
        }`,
      );
    } catch (error) {
      // Never blocks boot: every paid write and status read resolves it again.
      this.logger.error(
        `Paywall state could not be read at boot: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
}
