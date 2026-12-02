import { ConflictException } from '@nestjs/common';
import { UserStatus } from '@prisma/client';

import type { PaywallConfig } from '../../../config/paywall.config';
import type { AppConfigService } from '../../app-config/app-config.service';
import type { PrismaService } from '../../database/prisma.service';
import { PaywallStateService } from '../../subscriptions/application/paywall-state.service';
import type { SubscriptionService } from '../../subscriptions/application/subscription.service';
import type { StaffContext } from '../domain/staff.types';
import {
  AppManagementService,
  csvCell,
  csvRow,
  EXPORT_COLUMNS,
  PAYWALL_STORES_DISABLED,
} from './app-management.service';
import type { StaffAuditService } from './staff-audit.service';
import type { UserSummary, UserSupportService } from './user-support.service';

describe('user CSV export (ADR-P049 amendment 1)', () => {
  it.each([
    ['=HYPERLINK("x")', `"'=HYPERLINK(""x"")"`],
    ['+1', "'+1"],
    ['-2', "'-2"],
    ['@cmd', "'@cmd"],
    ['\tx', "'\tx"],
  ])('neutralizes formula injection in %p', (value, expected) => {
    expect(csvCell(value)).toBe(expected);
  });

  it('quotes commas, quotes and newlines, and leaves plain text alone', () => {
    expect(csvCell('a,b')).toBe('"a,b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell('two\nlines')).toBe('"two\nlines"');
    expect(csvCell('ana@example.test')).toBe('ana@example.test');
    expect(csvCell(null)).toBe('');
    expect(csvCell(false)).toBe('false');
  });

  it('writes one row per user in the header order, account fields only', () => {
    const user: UserSummary = {
      id: 'u1',
      email: 'ana@example.test',
      username: 'ana',
      createdAt: new Date('2026-11-01T10:00:00.000Z'),
      emailVerified: true,
      status: UserStatus.ACTIVE,
      lastLoginAt: null,
      deviceCount: 2,
      lastSyncAt: new Date('2026-11-20T08:00:00.000Z'),
      isPro: false,
    };
    expect(EXPORT_COLUMNS.join(',')).toBe(
      'id,email,username,created_at,email_verified,status,last_login_at,device_count,last_sync_at,is_pro',
    );
    expect(csvRow(user)).toBe(
      'u1,ana@example.test,ana,2026-11-01T10:00:00.000Z,true,ACTIVE,,2,2026-11-20T08:00:00.000Z,false',
    );
  });
});

// Codex review on #301: with REVENUECAT_PROVIDER=disabled, paid and promo Pro
// grant nothing, so the backoffice refuses any value that would turn it on.
describe('paywall toggle with the store provider disabled', () => {
  const ACTOR: StaffContext = {
    id: 'staff-1',
    email: 'owner@staff.example.test',
    ip: '198.51.100.1',
  } as StaffContext;

  function build(environment: PaywallConfig) {
    const transaction = jest.fn();
    const appConfigCurrent = jest.fn();
    const audit = { record: jest.fn() };
    const paywall = new PaywallStateService(
      {} as PrismaService,
      {} as AppConfigService,
      environment,
      { provider: 'disabled' },
    );
    const service = new AppManagementService(
      { $transaction: transaction } as unknown as PrismaService,
      { current: appConfigCurrent } as unknown as AppConfigService,
      {} as UserSupportService,
      {} as SubscriptionService,
      audit as unknown as StaffAuditService,
      paywall,
    );
    return { service, transaction, appConfigCurrent, audit };
  }

  it.each([
    ['"on"', 'on', { enforced: false, explicit: false }],
    [
      '"follow the server" while PAYWALL_ENFORCEMENT=on',
      null,
      { enforced: true, explicit: true },
    ],
  ] as const)(
    'refuses %s with a 409 and stores nothing',
    async (_label, value, environment) => {
      const { service, transaction, appConfigCurrent, audit } =
        build(environment);
      const refusal = service.updatePaywall(ACTOR, value);
      await expect(refusal).rejects.toBeInstanceOf(ConflictException);
      await expect(refusal).rejects.toMatchObject({
        response: { code: PAYWALL_STORES_DISABLED },
      });
      expect(appConfigCurrent).not.toHaveBeenCalled();
      expect(transaction).not.toHaveBeenCalled();
      expect(audit.record).not.toHaveBeenCalled();
    },
  );

  it.each([
    ['"off"', 'off', { enforced: true, explicit: true }],
    [
      '"follow the server" while it is off',
      null,
      { enforced: false, explicit: true },
    ],
  ] as const)('still accepts %s', async (_label, value, environment) => {
    const { service, transaction } = build(environment);
    transaction.mockResolvedValue({ value });
    await expect(service.updatePaywall(ACTOR, value)).resolves.toEqual({
      value,
    });
    expect(transaction).toHaveBeenCalledTimes(1);
  });
});
