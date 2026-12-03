import { randomUUID } from 'node:crypto';

import {
  BadRequestException,
  ConflictException,
  Injectable,
} from '@nestjs/common';

import {
  AppConfigService,
  type AppConfigInput,
  editableFields,
} from '../../app-config/app-config.service';
import { PrismaService } from '../../database/prisma.service';
import { PaywallStateService } from '../../subscriptions/application/paywall-state.service';
import { SubscriptionService } from '../../subscriptions/application/subscription.service';
import {
  type PaywallBlockedReason,
  type PaywallDbValue,
  type PaywallState,
  parsePaywallDbValue,
} from '../../subscriptions/domain/paywall-state';
import type { PromotionalDuration } from '../../subscriptions/domain/subscription.types';
import type { StaffContext } from '../domain/staff.types';
import { csvCell } from './csv';
import { StaffAuditService } from './staff-audit.service';
import {
  type UserListQuery,
  type UserSummary,
  UserSupportService,
} from './user-support.service';

const UTF8_BOM = String.fromCharCode(0xfeff);

/** Largest export in one file; past this, narrow the filter. */
export const EXPORT_MAX_ROWS = 50_000;
const EXPORT_PAGE = 500;

export const EXPORT_COLUMNS = [
  'id',
  'email',
  'username',
  'created_at',
  'email_verified',
  'status',
  'last_login_at',
  'device_count',
  'last_sync_at',
  'is_pro',
] as const;

export { csvCell } from './csv';

/**
 * The paywall as the backoffice shows it (ADR-P034 Amendment A item 13): the
 * value set here, the environment's default, and the effective answer.
 */
export interface PaywallConfigView {
  /** Set in the backoffice; `null` follows the environment. */
  value: PaywallDbValue;
  /** `PAYWALL_ENFORCEMENT`; `null` when the variable is not set. */
  environment: 'on' | 'off' | null;
  enforced: boolean;
  source: PaywallState['source'];
  /** Whether store purchases are trusted (`REVENUECAT_PROVIDER`, ADR-P046). */
  storesEnabled: boolean;
  /** Why a requested "on" is not in effect, or `null`. */
  blockedReason: PaywallBlockedReason | null;
  /** The first effective activation (ISO), or `null` if never on. */
  activatedAt: string | null;
}

/** The 409 the backoffice shows when "on" cannot take effect. */
export const PAYWALL_STORES_DISABLED = 'PAYWALL_STORES_DISABLED';

export function csvRow(user: UserSummary): string {
  return [
    user.id,
    user.email,
    user.username,
    user.createdAt.toISOString(),
    user.emailVerified,
    user.status,
    user.lastLoginAt?.toISOString() ?? null,
    user.deviceCount,
    user.lastSyncAt?.toISOString() ?? null,
    user.isPro,
  ]
    .map(csvCell)
    .join(',');
}

/**
 * Backoffice app management (ADR-P049 amendment 1): app config, CSV export
 * of the user list, and RevenueCat promotional Pro. Every write is audited.
 */
@Injectable()
export class AppManagementService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly appConfig: AppConfigService,
    private readonly users: UserSupportService,
    private readonly subscriptions: SubscriptionService,
    private readonly audit: StaffAuditService,
    private readonly paywall: PaywallStateService,
  ) {}

  // ─── App config ───────────────────────────────────────────────────────────

  async getConfig(): Promise<AppConfigInput & { updatedAt: Date }> {
    const row = await this.appConfig.current();
    return { ...editableFields(row), updatedAt: row.updatedAt };
  }

  async updateConfig(actor: StaffContext, input: Partial<AppConfigInput>) {
    const patch = { ...input };
    if ('maintenanceMessageEs' in input) {
      patch.maintenanceMessageEs = input.maintenanceMessageEs?.trim() || null;
    }
    if ('maintenanceMessageEn' in input) {
      patch.maintenanceMessageEn = input.maintenanceMessageEn?.trim() || null;
    }
    await this.appConfig.current();
    return this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM app_config WHERE id = 'global' FOR UPDATE`;
      const before = editableFields(
        await tx.appConfig.findUniqueOrThrow({ where: { id: 'global' } }),
      );
      const { maintenanceExpiresAt, ...fields } = patch;
      const publishes = fields.maintenanceEnabled === true;
      const editsNotice = fields.maintenanceEnabled !== undefined;
      const expiresAt =
        publishes && maintenanceExpiresAt
          ? new Date(maintenanceExpiresAt)
          : null;
      if (
        expiresAt &&
        (!Number.isFinite(expiresAt.getTime()) ||
          expiresAt.getTime() <= Date.now())
      ) {
        throw new BadRequestException(
          'The notice expiration must be in the future',
        );
      }
      const next = { ...before, ...fields };
      const noticeId = publishes ? randomUUID() : null;
      if (
        next.maintenanceEnabled &&
        (!next.maintenanceMessageEs || !next.maintenanceMessageEn)
      ) {
        throw new BadRequestException(
          'The banner needs its Spanish and English text',
        );
      }
      const row = await tx.appConfig.update({
        where: { id: 'global' },
        data: {
          ...fields,
          ...(editsNotice
            ? { maintenanceExpiresAt: expiresAt, maintenanceNoticeId: noticeId }
            : {}),
          updatedByStaffId: actor.id,
        },
      });
      await this.audit.record(
        {
          action: 'config.update',
          staffId: actor.id,
          staffEmail: actor.email,
          targetType: 'config',
          targetId: 'global',
          before: { ...before },
          after: {
            ...editableFields(row),
            ...(editsNotice ? { maintenanceNoticeId: noticeId } : {}),
          },
          ip: actor.ip,
        },
        tx,
      );
      return { ...editableFields(row), updatedAt: row.updatedAt };
    });
  }

  // ─── Paywall (ADR-P034 Amendment A item 13) ─────────────────────────────────

  async getPaywall(): Promise<PaywallConfigView> {
    const row = await this.appConfig.current();
    return this.paywallView(
      parsePaywallDbValue(row.paywallEnforcement),
      await this.paywall.settle(row),
    );
  }

  /**
   * Sets the paywall in the backoffice ('on' | 'off'), or clears it (`null`)
   * so the environment decides again. Serialized on the global row like every
   * config write; turning it effectively on for the first time records the
   * activation in the same transaction, once, so existing accounts start
   * their trial there and a later off/on never restarts it.
   *
   * A value that would ask for "on" while store purchases are not trusted is
   * refused (409) and nothing is stored: paid and promotional Pro would grant
   * nothing, so paying users would fall to read-only after the trial.
   */
  async updatePaywall(
    actor: StaffContext,
    value: PaywallDbValue,
  ): Promise<PaywallConfigView> {
    if (this.paywall.resolveValue(value).blockedReason === 'stores-disabled') {
      throw new ConflictException({
        statusCode: 409,
        code: PAYWALL_STORES_DISABLED,
        message:
          'Store purchases are disabled on this server (REVENUECAT_PROVIDER=disabled): the paywall cannot be turned on, or paying users would lose access',
      });
    }
    await this.appConfig.current();
    return this.prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM app_config WHERE id = 'global' FOR UPDATE`;
      const row = await tx.appConfig.findUniqueOrThrow({
        where: { id: 'global' },
      });
      const before = {
        paywallEnforcement: parsePaywallDbValue(row.paywallEnforcement),
        paywallEnforced: this.paywall.resolve(row).enforced,
        paywallActivatedAt: row.paywallActivatedAt?.toISOString() ?? null,
      };
      const updated = await tx.appConfig.update({
        where: { id: 'global' },
        data: { paywallEnforcement: value, updatedByStaffId: actor.id },
      });
      const state = await this.paywall.settle(updated, tx);
      const after = {
        paywallEnforcement: value,
        paywallEnforced: state.enforced,
        paywallActivatedAt: state.activatedAt?.toISOString() ?? null,
      };
      await this.audit.record(
        {
          action: 'config.update',
          staffId: actor.id,
          staffEmail: actor.email,
          targetType: 'config',
          targetId: 'global',
          before,
          after,
          ip: actor.ip,
        },
        tx,
      );
      return this.paywallView(value, state);
    });
  }

  private paywallView(
    value: PaywallDbValue,
    state: PaywallState,
  ): PaywallConfigView {
    const environment = this.paywall.environmentDefault;
    return {
      value,
      environment: environment.explicit
        ? environment.enforced
          ? 'on'
          : 'off'
        : null,
      enforced: state.enforced,
      source: state.source,
      storesEnabled: this.paywall.storesEnabled,
      blockedReason: state.blockedReason,
      activatedAt: state.activatedAt?.toISOString() ?? null,
    };
  }

  // ─── CSV export ───────────────────────────────────────────────────────────

  /**
   * The user list as CSV, with the same filter and sort as the list screen.
   * Account and support fields only (the list's own columns): never health
   * data.
   */
  async exportUsers(
    actor: StaffContext,
    filter: Pick<UserListQuery, 'q' | 'status' | 'sort' | 'order'>,
  ): Promise<{ csv: string; rows: number }> {
    const lines: string[] = [EXPORT_COLUMNS.join(',')];
    let rows = 0;
    for (let page = 1; rows < EXPORT_MAX_ROWS; page += 1) {
      const result = await this.users.search({
        ...filter,
        page,
        pageSize: EXPORT_PAGE,
      });
      for (const user of result.items) {
        if (rows >= EXPORT_MAX_ROWS) break;
        lines.push(csvRow(user));
        rows += 1;
      }
      if (result.items.length < EXPORT_PAGE) break;
    }
    await this.audit.record({
      action: 'user.export',
      staffId: actor.id,
      staffEmail: actor.email,
      // The filter and the count; never the rows themselves.
      after: {
        q: filter.q ?? null,
        status: filter.status ?? null,
        sort: filter.sort ?? null,
        order: filter.order ?? null,
        rows,
      },
      ip: actor.ip,
    });
    // UTF-8 BOM so Excel opens accents (ñ, á) correctly.
    return { csv: `${UTF8_BOM}${lines.join('\r\n')}\r\n`, rows };
  }

  // ─── Subscriptions ────────────────────────────────────────────────────────

  async subscription(userId: string) {
    await this.users.detail(userId); // 404 for an unknown account
    const [mirror, provider] = await Promise.all([
      this.subscriptions.getStatus(userId),
      this.subscriptions.providerSnapshot(userId).then(
        (snapshot) => ({ available: true as const, snapshot }),
        () => ({ available: false as const, snapshot: null }),
      ),
    ]);
    return { mirror, provider };
  }

  async changePromotional(
    actor: StaffContext,
    userId: string,
    change: { grant: PromotionalDuration } | { revoke: true },
  ) {
    await this.users.detail(userId);
    const before = await this.subscriptions.getStatus(userId);
    const after = await this.subscriptions.staffChangePromotional(
      userId,
      change,
    );
    await this.audit.record({
      action:
        'grant' in change
          ? 'subscription.grant_promotional'
          : 'subscription.revoke_promotional',
      staffId: actor.id,
      staffEmail: actor.email,
      targetType: 'user',
      targetId: userId,
      before: { state: before.state, expiresAt: before.expiresAt },
      after: {
        state: after.state,
        expiresAt: after.expiresAt,
        ...('grant' in change ? { duration: change.grant } : {}),
      },
      ip: actor.ip,
    });
    return after;
  }
}
