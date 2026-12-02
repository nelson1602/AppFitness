import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common';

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
import { effectiveTrialStart } from '../domain/paywall-state';
import { PaywallStateService } from './paywall-state.service';

export const SUBSCRIPTION_REQUIRED_CODE = 'SUBSCRIPTION_REQUIRED';

/**
 * Server-authoritative paid-write boundary (ADR-P034 Decision 5 / S-4).
 *
 * Enforcement is dormant while the paywall is off (ADR-P034 Amendment A items
 * 12 and 13: the backoffice value, else `PAYWALL_ENFORCEMENT`, else off). Once
 * it is on, only the durable entitlement mirror (which needs the RevenueCat
 * provider), an owner listed in `PRO_ALLOWLIST_EMAILS`, or the account's app
 * trial can authorize a protected mutation; a client claim is never consulted.
 * Paid and promotional Pro are checked first, so the trial never takes them
 * away.
 */
@Injectable()
export class EntitlementAuthorizationService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(REVENUECAT_CONFIG)
    private readonly config: RevenueCatConfig,
    @Inject(PRO_ALLOWLIST)
    private readonly proAllowlist: ProAllowlist,
    private readonly paywall: PaywallStateService,
  ) {}

  async assertPaidMutationAllowed(userId: string): Promise<void> {
    const paywall = await this.paywall.current();
    if (!paywall.enforced) return;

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
    // trial gives the same access for 30 days from the account's trial start,
    // or from the first activation for an account that existed before it
    // (item 13). The server's clock decides.
    const account = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { email: true, trialStartedAt: true },
    });
    if (isProOwner(account?.email, this.proAllowlist)) return;
    const trialStart = account
      ? effectiveTrialStart(account.trialStartedAt, paywall.activatedAt)
      : null;
    if (!appTrialActive(trialStart)) {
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
