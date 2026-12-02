import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';

import {
  PAYWALL_CONFIG,
  type PaywallConfig,
} from '../../../config/paywall.config';
import {
  isProOwner,
  PRO_ALLOWLIST,
  type ProAllowlist,
} from '../../../config/pro-allowlist.config';
import {
  REVENUECAT_CONFIG,
  type RevenueCatConfig,
} from '../../../config/revenuecat.config';
import { PrismaService } from '../../database/prisma.service';
import { appTrialActive } from '../domain/app-trial';
import { entitlementGrantsAccess } from '../domain/entitlement-access';

export const SUBSCRIPTION_REQUIRED_CODE = 'SUBSCRIPTION_REQUIRED';

/**
 * Server-authoritative paid-write boundary (ADR-P034 Decision 5 / S-4).
 *
 * Enforcement is dormant while the paywall switch is off
 * (`PAYWALL_ENFORCEMENT`, ADR-P034 Amendment A item 12). Once an environment
 * turns it on, only the durable entitlement mirror (which needs the RevenueCat
 * provider), an owner listed in `PRO_ALLOWLIST_EMAILS`, or the account's
 * server-recorded app trial can authorize a protected mutation; a client claim
 * is never consulted.
 */
@Injectable()
export class EntitlementAuthorizationService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(REVENUECAT_CONFIG)
    private readonly config: RevenueCatConfig,
    @Inject(PRO_ALLOWLIST)
    private readonly proAllowlist: ProAllowlist,
    @Inject(PAYWALL_CONFIG)
    private readonly paywall: PaywallConfig,
  ) {}

  async assertPaidMutationAllowed(userId: string): Promise<void> {
    if (!this.paywall.enforced) return;

    const entitlement = await this.prisma.subscriptionEntitlement.findUnique({
      where: { userId },
      select: {
        entitlementId: true,
        isActive: true,
        expiresAt: true,
        environment: true,
      },
    });
    // The mirror must be for the entitlement this environment sells; an active
    // row for any other entitlement identifier never authorizes a paid write.
    // ADR-P046: nor does a sandbox purchase in production (testers aside).
    if (entitlementGrantsAccess(entitlement, this.config, userId)) return;

    // ADR-P034 Amendment A: an owner/staff account listed in
    // PRO_ALLOWLIST_EMAILS always has access (item 11); otherwise the app
    // trial gives the same access for 30 days from the account's own trial
    // start. The server's clock decides.
    const account = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, trialStartedAt: true },
    });
    if (isProOwner(account?.email, this.proAllowlist)) return;
    if (!appTrialActive(account?.trialStartedAt ?? null)) {
      throw new HttpException(
        {
          statusCode: HttpStatus.PAYMENT_REQUIRED,
          code: SUBSCRIPTION_REQUIRED_CODE,
          message: 'An active subscription is required for this operation',
        },
        HttpStatus.PAYMENT_REQUIRED,
      );
    }
  }
}
