import { Logger, Module } from '@nestjs/common';

import {
  describePaywall,
  PAYWALL_CONFIG,
  type PaywallConfig,
  resolvePaywallConfig,
} from '../../config/paywall.config';
import {
  describeProAllowlist,
  PRO_ALLOWLIST,
  type ProAllowlist,
  resolveProAllowlist,
} from '../../config/pro-allowlist.config';
import {
  describeRevenueCatMode,
  REVENUECAT_CONFIG,
  resolveRevenueCatConfig,
  type RevenueCatConfig,
} from '../../config/revenuecat.config';
import { AuditModule } from '../audit/audit.module';
import { DatabaseModule } from '../database/database.module';
import { SubscriptionService } from './application/subscription.service';
import { EntitlementAuthorizationService } from './application/entitlement-authorization.service';
import { ENTITLEMENT_PROVIDER } from './domain/subscription.types';
import { DisabledEntitlementProvider } from './infrastructure/disabled-entitlement.provider';
import {
  REVENUECAT_FETCH,
  RevenueCatEntitlementProvider,
  type RevenueCatFetch,
} from './infrastructure/revenuecat-entitlement.provider';
import { SubscriptionController } from './presentation/subscription.controller';
import { ActiveEntitlementGuard } from './presentation/guards/active-entitlement.guard';

@Module({
  imports: [DatabaseModule, AuditModule],
  controllers: [SubscriptionController],
  providers: [
    {
      provide: REVENUECAT_CONFIG,
      useFactory: (): RevenueCatConfig => {
        const config = resolveRevenueCatConfig();
        // ADR-P046: say at boot which payments mode this instance runs in.
        new Logger('Subscriptions').log(
          `Payments mode: ${describeRevenueCatMode(config)}`,
        );
        return config;
      },
    },
    {
      provide: PAYWALL_CONFIG,
      useFactory: (): PaywallConfig => {
        const config = resolvePaywallConfig();
        // ADR-P034 Amendment A item 12: the switch the app also follows.
        new Logger('Subscriptions').log(`Paywall: ${describePaywall(config)}`);
        return config;
      },
    },
    {
      provide: PRO_ALLOWLIST,
      useFactory: (): ProAllowlist => {
        const allowlist = resolveProAllowlist();
        // ADR-P034 Amendment A item 11: a count only, never an address.
        new Logger('Subscriptions').log(
          `Owner access: ${describeProAllowlist(allowlist)}`,
        );
        return allowlist;
      },
    },
    {
      provide: REVENUECAT_FETCH,
      useValue: globalThis.fetch.bind(globalThis),
    },
    {
      provide: ENTITLEMENT_PROVIDER,
      inject: [REVENUECAT_CONFIG, REVENUECAT_FETCH],
      useFactory: (config: RevenueCatConfig, fetchImpl: RevenueCatFetch) =>
        config.provider === 'revenuecat'
          ? new RevenueCatEntitlementProvider(config, fetchImpl)
          : new DisabledEntitlementProvider(),
    },
    SubscriptionService,
    EntitlementAuthorizationService,
    ActiveEntitlementGuard,
  ],
  // A `@UseGuards` guard is instantiated in the consuming controller's module,
  // so its dependency must be exported alongside it (otherwise boot fails).
  exports: [
    SubscriptionService,
    EntitlementAuthorizationService,
    ActiveEntitlementGuard,
  ],
})
export class SubscriptionModule {}
