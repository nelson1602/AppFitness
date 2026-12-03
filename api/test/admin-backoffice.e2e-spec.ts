import { randomUUID } from 'node:crypto';

import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';

import { AppModule } from './../src/app.module';
import { MAIL_CONFIG } from './../src/config/mail.config';
import {
  REVENUECAT_CONFIG,
  resolveRevenueCatConfig,
} from './../src/config/revenuecat.config';
import { StaffManagementService } from './../src/modules/admin/application/staff-management.service';
import { STAFF_PERMISSIONS } from './../src/modules/admin/domain/permissions';
import {
  base32Decode,
  hotp,
  totpStep,
} from './../src/modules/admin/domain/totp';
import { LoginThrottleService } from './../src/modules/auth/application/login-throttle.service';
import { PrismaService } from './../src/modules/database/prisma.service';
import { MAIL_TRANSPORT } from './../src/modules/mail/domain/mail.types';
import { FakeMailTransport } from './../src/modules/mail/infrastructure/fake.transport';
import { deriveFoodId } from './../src/modules/nutrition/catalog/catalog-identity';
import { ExternalFoodClient } from './../src/modules/nutrition/infrastructure/external-food.client';
import {
  ENTITLEMENT_PROVIDER,
  type EntitlementProvider,
} from './../src/modules/subscriptions/domain/subscription.types';
import { markEmailVerified } from './support/mark-email-verified';

/** No network in this suite: the external food sources answer nothing. */
const NO_EXTERNAL_FOODS: Pick<
  ExternalFoodClient,
  'searchOff' | 'searchFdc' | 'fetchOff' | 'fetchFdc'
> = {
  searchOff: () => Promise.resolve([]),
  searchFdc: () => Promise.resolve([]),
  fetchOff: () => Promise.resolve(null),
  fetchFdc: () => Promise.resolve(null),
};

/**
 * ADR-P049 staff backoffice, end to end against a real PostgreSQL database:
 * 503 when unconfigured, two-step sign-in, CSRF, permission checks (403), the
 * immutable owner, every support action with its audit entry, instant staff
 * disable, the append-only trail, and proof that no health data is returned.
 * CI sends no email: MAIL_TRANSPORT is a FakeMailTransport.
 */

const ADMIN_ENV = {
  ADMIN_SESSION_SECRET: 'e2e-only-admin-session-secret-0000000000001',
  ADMIN_TOTP_ENC_KEY: Buffer.alloc(32, 9).toString('base64'),
  ADMIN_PUBLIC_URL: 'https://api.example.test/admin',
};
const CSRF = { 'X-Admin-CSRF': '1' };
const PASSWORD = 'staff-e2e-passphrase-1';

let ipCounter = 0;
/** A fresh client address per sign-in, so the per-IP throttle never trips. */
const nextIp = () => `198.51.100.${(ipCounter++ % 250) + 1}`;

function inviteToken(url: string): string {
  const match = /#\/invitacion\?token=([A-Za-z0-9_-]+)/.exec(url);
  if (!match) throw new Error(`No invite token in ${url}`);
  return match[1];
}

/** The code for the earliest step after `lastStep` (no replay), within ±1. */
function nextCode(
  secret: string,
  lastStep: number | null,
): {
  code: string;
  step: number;
} {
  const step = Math.max(totpStep(Date.now()), (lastStep ?? -1) + 1);
  return { code: hotp(base32Decode(secret), step), step };
}

function cookieOf(response: request.Response): string {
  const header = response.headers['set-cookie'] as unknown as string[];
  return header[0].split(';')[0];
}

describe('Staff backoffice — unconfigured (e2e)', () => {
  it('answers 503 on every /admin/api route when no secret is set', async () => {
    const saved = { ...process.env };
    for (const key of Object.keys(ADMIN_ENV)) delete process.env[key];
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const app = moduleFixture.createNestApplication<INestApplication<App>>();
    await app.init();
    const server = app.getHttpServer();
    try {
      await request(server).get('/admin/api/auth/me').expect(503);
      await request(server)
        .post('/admin/api/auth/login')
        .set(CSRF)
        .send({ email: 'a@example.test', password: 'x' })
        .expect(503);
    } finally {
      await app.close();
      process.env = saved;
    }
  });
});

describe('Staff backoffice (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let mail: FakeMailTransport;
  let http: App;
  const saved = { ...process.env };
  const suffix = `${Date.now()}`;

  // Filled as the suite goes.
  const owner = { email: `owner-${suffix}@staff.example.test`, cookie: '' };
  const support = {
    email: `support-${suffix}@staff.example.test`,
    id: '',
    cookie: '',
  };
  let ownerId = '';
  let supportRoleId = '';

  async function enroll(token: string) {
    const accepted = await request(http)
      .post('/admin/api/invites/accept')
      .set(CSRF)
      .send({ token, password: PASSWORD })
      .expect(200);
    const secret = (accepted.body as { totpSecret: string }).totpSecret;
    const first = nextCode(secret, null);
    await request(http)
      .post('/admin/api/invites/confirm')
      .set(CSRF)
      .send({ token, code: first.code })
      .expect(204);
    return { secret, lastStep: first.step };
  }

  async function signIn(email: string, secret: string, lastStep: number) {
    const ip = nextIp();
    const login = await request(http)
      .post('/admin/api/auth/login')
      .set(CSRF)
      .set('X-Forwarded-For', ip)
      .send({ email, password: PASSWORD })
      .expect(200);
    expect(login.body).toEqual({ stage: 'mfa' });
    const pending = cookieOf(login);

    // A password alone is not a session: blocked without the second factor.
    await request(http)
      .get('/admin/api/auth/me')
      .set('Cookie', pending)
      .expect(401);

    const { code } = nextCode(secret, lastStep);
    const verified = await request(http)
      .post('/admin/api/auth/totp')
      .set(CSRF)
      .set('X-Forwarded-For', ip)
      .set('Cookie', pending)
      .send({ code })
      .expect(200);
    return { cookie: cookieOf(verified), me: verified.body as { id: string } };
  }

  async function registerUser(tag: string) {
    const email = `e2e-adm-${tag}-${suffix}@appfitness.local`;
    const response = await request(http)
      .post('/auth/register')
      .set('X-Forwarded-For', nextIp())
      .send({
        email,
        username: `adm${tag}${suffix}`,
        password: 'Disposable-pw-12345',
      })
      .expect(201);
    const body = response.body as {
      accessToken: string;
      user: { id: string };
    };
    return { email, id: body.user.id, accessToken: body.accessToken };
  }

  beforeAll(async () => {
    Object.assign(process.env, ADMIN_ENV, {
      RAILWAY_ENVIRONMENT_ID: 'e2e-admin-backoffice',
    });
    mail = new FakeMailTransport();
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(MAIL_CONFIG)
      .useValue({
        provider: 'postmark',
        serverToken: 'e2e-not-a-real-token',
        fromAddress: 'no-reply@mail.example.test',
        messageStream: 'outbound',
        publicBaseUrl: 'https://app.example.test',
        verificationBaseUrl: 'https://account.example.test',
      })
      .overrideProvider(MAIL_TRANSPORT)
      .useValue(mail)
      .overrideProvider(ExternalFoodClient)
      .useValue(NO_EXTERNAL_FOODS)
      .compile();
    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
    prisma = app.get(PrismaService);
    http = app.getHttpServer();
  });

  afterAll(async () => {
    await app.close();
    process.env = saved;
  });

  it('bootstraps the owner as an invite, and the owner signs in with two steps', async () => {
    const boot = await app
      .get(StaffManagementService)
      .bootstrapOwner(owner.email);
    expect(boot.emailed).toBe(true);
    const token = inviteToken(boot.inviteUrl);

    await request(http)
      .post('/admin/api/invites/inspect')
      .set(CSRF)
      .send({ token })
      .expect(200, { email: owner.email });

    const { secret, lastStep } = await enroll(token);
    // The invite works once.
    await request(http)
      .post('/admin/api/invites/inspect')
      .set(CSRF)
      .send({ token })
      .expect(400);

    const session = await signIn(owner.email, secret, lastStep);
    owner.cookie = session.cookie;
    ownerId = session.me.id;

    const me = await request(http)
      .get('/admin/api/auth/me')
      .set('Cookie', owner.cookie)
      .expect(200);
    expect(me.body).toMatchObject({
      email: owner.email,
      role: { key: 'SUPER_ADMIN', isSystem: true },
    });
    expect([...(me.body as { permissions: string[] }).permissions]).toEqual(
      [...STAFF_PERMISSIONS].sort(),
    );

    // A second bootstrap is refused once the owner is active.
    await expect(
      app.get(StaffManagementService).bootstrapOwner(owner.email),
    ).rejects.toThrow(/already exists/);
  });

  it('audits a failed sign-in and answers the same for any failure', async () => {
    await request(http)
      .post('/admin/api/auth/login')
      .set(CSRF)
      .set('X-Forwarded-For', nextIp())
      .send({ email: owner.email, password: 'wrong-password-123' })
      .expect(401);
    await request(http)
      .post('/admin/api/auth/login')
      .set(CSRF)
      .set('X-Forwarded-For', nextIp())
      .send({ email: `nobody-${suffix}@x.test`, password: PASSWORD })
      .expect(401);
    const failures = await prisma.staffAuditLog.count({
      where: { action: 'auth.login_failed', staffId: ownerId },
    });
    expect(failures).toBeGreaterThanOrEqual(1);
    // Reset the owner's counter so later sign-ins are unaffected.
    await app.get(LoginThrottleService).recordSuccess(`staff:${owner.email}`);
  });

  it('refuses a state-changing request without the CSRF header', async () => {
    await request(http)
      .post('/admin/api/auth/logout')
      .set('Cookie', owner.cookie)
      .expect(403);
  });

  it('keeps staff and role management for the owner only', async () => {
    await request(http)
      .post('/admin/api/roles')
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .send({ name: `Mala ${suffix}`, permissions: ['staff.manage'] })
      .expect(403);

    const role = await request(http)
      .post('/admin/api/roles')
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .send({
        name: `Soporte ${suffix}`,
        permissions: ['users.read', 'users.support'],
      })
      .expect(201);
    supportRoleId = (role.body as { id: string }).id;

    // The database refuses it too, whatever the code does.
    await expect(
      prisma.staffRolePermission.create({
        data: { roleId: supportRoleId, permissionKey: 'roles.manage' },
      }),
    ).rejects.toThrow();

    // System roles cannot be assigned.
    await request(http)
      .post('/admin/api/staff')
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .send({
        email: `x-${suffix}@staff.example.test`,
        roleId: '00000000-0000-4000-8000-000000000001',
      })
      .expect(403);
  });

  it('invites a support member by email, who then signs in', async () => {
    const created = await request(http)
      .post('/admin/api/staff')
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .send({ email: support.email, roleId: supportRoleId })
      .expect(201);
    support.id = (created.body as { id: string }).id;
    const invite = mail.sent.filter((m) => m.to === support.email).at(-1)!;
    expect(invite.templateId).toBe('staff-invite');

    const { secret, lastStep } = await enroll(inviteToken(invite.textBody));
    const session = await signIn(support.email, secret, lastStep);
    support.cookie = session.cookie;
  });

  it('answers 403 for every route outside the support role', async () => {
    const forbidden: [string, string][] = [
      ['get', '/admin/api/staff'],
      ['get', '/admin/api/roles'],
      ['get', '/admin/api/audit'],
      ['get', '/admin/api/metrics/dashboard'],
      ['get', '/admin/api/metrics/activity'],
      ['post', `/admin/api/users/${randomUUID()}/suspend`],
      ['post', `/admin/api/users/${randomUUID()}/delete`],
    ];
    for (const [method, path] of forbidden) {
      const call =
        method === 'get'
          ? request(http).get(path)
          : request(http).post(path).set(CSRF).send({ confirmEmail: 'x' });
      await call.set('Cookie', support.cookie).expect(403);
    }
    await request(http)
      .get('/admin/api/users')
      .set('Cookie', support.cookie)
      .expect(200);
  });

  it('never lets anyone change, demote, disable or delete the owner', async () => {
    await request(http)
      .patch(`/admin/api/staff/${ownerId}`)
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .send({ roleId: supportRoleId })
      .expect(403);
    await request(http)
      .post(`/admin/api/staff/${ownerId}/disable`)
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .expect(403);
    await request(http)
      .delete('/admin/api/roles/00000000-0000-4000-8000-000000000001')
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .expect(403);

    // Database triggers hold the same line.
    await expect(
      prisma.staffUser.update({
        where: { id: ownerId },
        data: { status: 'DISABLED' },
      }),
    ).rejects.toThrow();
    await expect(
      prisma.staffUser.update({
        where: { id: ownerId },
        data: { roleId: supportRoleId },
      }),
    ).rejects.toThrow();
    await expect(
      prisma.staffUser.delete({ where: { id: ownerId } }),
    ).rejects.toThrow();
    await expect(
      prisma.staffRolePermission.deleteMany({
        where: { roleId: '00000000-0000-4000-8000-000000000001' },
      }),
    ).rejects.toThrow();
    await expect(
      prisma.staffUser.update({
        where: { id: support.id },
        data: { roleId: '00000000-0000-4000-8000-000000000001' },
      }),
    ).rejects.toThrow();
  });

  it('returns account and support fields only — never health data', async () => {
    const user = await registerUser('health');
    await markEmailVerified(prisma, user.id);
    await request(http)
      .put('/users/me/profile')
      .set('Authorization', `Bearer ${user.accessToken}`)
      .send({
        heightCm: 187.3,
        fitnessLevel: 'INTERMEDIATE',
        activityLevel: 'MODERATE',
      })
      .expect(200);
    await prisma.bodyWeight.create({
      data: {
        id: randomUUID(),
        userId: user.id,
        weightKg: 93.7,
        date: new Date('2026-11-01'),
        notes: 'nota-privada-de-salud',
      },
    });

    const detail = await request(http)
      .get(`/admin/api/users/${user.id}`)
      .set('Cookie', owner.cookie)
      .expect(200);
    expect(Object.keys(detail.body as object).sort()).toEqual(
      [
        'createdAt',
        'deviceCount',
        'devices',
        'email',
        'emailVerified',
        'id',
        'isPro',
        'lastLoginAt',
        'lastSyncAt',
        'recentFailedSyncOps',
        'status',
        'throttle',
        'username',
      ].sort(),
    );
    const list = await request(http)
      .get('/admin/api/users')
      .query({ q: user.email })
      .set('Cookie', owner.cookie)
      .expect(200);
    for (const body of [detail.body, list.body]) {
      const text = JSON.stringify(body);
      for (const leak of [
        '187.3',
        '93.7',
        'nota-privada-de-salud',
        'INTERMEDIATE',
        'MODERATE',
        'heightCm',
        'weightKg',
        'profile',
        'goal',
        'passwordHash',
        'tokenVersion',
      ]) {
        expect(text).not.toContain(leak);
      }
    }
    expect(
      (list.body as { items: { id: string }[] }).items.map((u) => u.id),
    ).toEqual([user.id]);
  });

  it('runs every support action, each with its audit entry', async () => {
    const user = await registerUser('support');
    const auth = () => ({ Authorization: `Bearer ${user.accessToken}` });
    const act = (path: string, status: number, body?: object) =>
      request(http)
        .post(`/admin/api/users/${user.id}/${path}`)
        .set(CSRF)
        .set('Cookie', support.cookie)
        .send(body ?? {})
        .expect(status);

    // Resend verification (the account is unverified).
    await act('resend-verification', 202);
    expect(
      mail.sent.some(
        (m) => m.to === user.email && m.templateId === 'email-verification',
      ),
    ).toBe(true);

    // Password reset is an email the person acts on; staff never see it.
    await act('send-password-reset', 202);
    expect(
      mail.sent.some(
        (m) => m.to === user.email && m.templateId === 'password-reset',
      ),
    ).toBe(true);

    // Throttle: a locked account shows up in detail, and staff clear it.
    const throttle = app.get(LoginThrottleService);
    for (let i = 0; i < 5; i += 1) await throttle.recordFailure(user.email);
    const locked = await request(http)
      .get(`/admin/api/users/${user.id}`)
      .set('Cookie', support.cookie)
      .expect(200);
    expect(
      (locked.body as { throttle: { failures: number } }).throttle,
    ).toMatchObject({ failures: 5 });
    await act('clear-throttle', 204);
    const cleared = await request(http)
      .get(`/admin/api/users/${user.id}`)
      .set('Cookie', support.cookie)
      .expect(200);
    expect((cleared.body as { throttle: unknown }).throttle).toBeNull();

    // Log out everywhere: the person's access token stops working at once.
    await markEmailVerified(prisma, user.id);
    await request(http).get('/auth/me').set(auth()).expect(200);
    await act('logout-everywhere', 204);
    await request(http).get('/auth/me').set(auth()).expect(401);

    // Suspend and reactivate need users.suspend: the owner does them.
    const ownerAct = (path: string, status: number, body?: object) =>
      request(http)
        .post(`/admin/api/users/${user.id}/${path}`)
        .set(CSRF)
        .set('Cookie', owner.cookie)
        .send(body ?? {})
        .expect(status);
    await ownerAct('suspend', 204);
    expect(
      (await prisma.user.findUnique({ where: { id: user.id } }))?.status,
    ).toBe('SUSPENDED');
    await ownerAct('reactivate', 204);
    expect(
      (await prisma.user.findUnique({ where: { id: user.id } }))?.status,
    ).toBe('ACTIVE');

    // Delete: refused unless the exact email is typed; then permanent.
    await ownerAct('delete', 400, { confirmEmail: 'someone@else.test' });
    await ownerAct('delete', 204, { confirmEmail: user.email.toUpperCase() });
    expect(await prisma.user.findUnique({ where: { id: user.id } })).toBeNull();

    const trail = await request(http)
      .get('/admin/api/audit')
      .query({ targetId: user.id, pageSize: 50 })
      .set('Cookie', owner.cookie)
      .expect(200);
    const actions = (
      trail.body as { items: { action: string; staffId: string }[] }
    ).items.map((entry) => entry.action);
    expect(actions.sort()).toEqual(
      [
        'user.clear_throttle',
        'user.delete',
        'user.logout_everywhere',
        'user.reactivate',
        'user.resend_verification',
        'user.send_password_reset',
        'user.suspend',
      ].sort(),
    );
    const rows = await prisma.staffAuditLog.findMany({
      where: { targetId: user.id },
    });
    expect(rows.every((row) => row.ip === row.ip?.slice(0, 64))).toBe(true);
    // The trail never stores the deleted person's address.
    expect(JSON.stringify(rows)).not.toContain(user.email);
  });

  it('returns recent administrative events without private audit fields', async () => {
    const response = await request(http)
      .get('/admin/api/metrics/activity?limit=1000&type=administrative')
      .set('Cookie', owner.cookie)
      .expect(200);
    const events = response.body as Array<{ type: string; at: string }>;
    expect(events.length).toBeGreaterThan(0);
    expect(events.every((event) => event.type === 'administrative')).toBe(true);
    expect(Object.keys(events[0] ?? {}).sort()).toEqual([
      'action',
      'at',
      'id',
      'staffEmail',
      'type',
    ]);
    expect(events.map((event) => event.at)).toEqual(
      events
        .map((event) => event.at)
        .sort()
        .reverse(),
    );
    await request(http)
      .get('/admin/api/metrics/activity?limit=1001')
      .set('Cookie', owner.cookie)
      .expect(400);
  });

  it('shows the dashboard to the owner', async () => {
    const response = await request(http)
      .get('/admin/api/metrics/dashboard')
      .set('Cookie', owner.cookie)
      .expect(200);
    const body = response.body as {
      totalUsers: number;
      newPerDay: { date: string; count: number }[];
      verifiedPct: number;
      active7d: number;
      proCount: number;
    };
    expect(body.newPerDay).toHaveLength(30);
    expect(body.totalUsers).toBeGreaterThanOrEqual(1);
    expect(body.verifiedPct).toBeGreaterThanOrEqual(0);
    expect(body.verifiedPct).toBeLessThanOrEqual(100);
    expect(typeof body.active7d).toBe('number');
    expect(typeof body.proCount).toBe('number');
  });

  // ─── Amendment 1 (PR 2) ────────────────────────────────────────────────────

  it('publishes app config the owner sets, and audits it', async () => {
    await request(http)
      .get('/app-config')
      .expect(200, { maintenance: null, minAndroidVersionCode: null });

    // Support lacks config.manage.
    await request(http)
      .get('/admin/api/config')
      .set('Cookie', support.cookie)
      .expect(403);

    // A banner needs both languages.
    await request(http)
      .put('/admin/api/config')
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .send({
        maintenanceEnabled: true,
        maintenanceTone: 'warning',
        maintenanceMessageEs: 'Mantenimiento hoy',
        maintenanceMessageEn: null,
        minAndroidVersionCode: null,
      })
      .expect(400);

    await request(http)
      .put('/admin/api/config')
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .send({
        maintenanceEnabled: true,
        maintenanceTone: 'info',
        maintenanceMessageEs: 'Mantenimiento hoy a las 22:00',
        maintenanceMessageEn: 'Maintenance today at 22:00',
        minAndroidVersionCode: 17,
      })
      .expect(200);

    const config = await prisma.appConfig.findUniqueOrThrow({
      where: { id: 'global' },
      select: { maintenanceNoticeId: true },
    });
    expect(config.maintenanceNoticeId).toBeTruthy();
    const published = await request(http).get('/app-config').expect(200);
    expect(published.body).toEqual({
      maintenance: {
        id: config.maintenanceNoticeId,
        expiresAt: null,
        tone: 'info',
        message: {
          es: 'Mantenimiento hoy a las 22:00',
          en: 'Maintenance today at 22:00',
        },
      },
      minAndroidVersionCode: 17,
    });
    expect(published.headers['cache-control']).toBe('public, max-age=60');

    const trail = await prisma.staffAuditLog.findFirst({
      where: { action: 'config.update', staffId: ownerId },
      orderBy: { createdAt: 'desc' },
    });
    expect(trail?.before).toMatchObject({ maintenanceEnabled: false });
    expect(trail?.after).toMatchObject({ minAndroidVersionCode: 17 });

    // Back to the defaults, so no other suite sees a banner.
    await request(http)
      .put('/admin/api/config')
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .send({
        maintenanceEnabled: false,
        maintenanceTone: 'warning',
        maintenanceMessageEs: null,
        maintenanceMessageEn: null,
        minAndroidVersionCode: null,
      })
      .expect(200);
  });

  // ADR-P034 Amendment A item 13. Only "on" then back to "not set": suites
  // share the database and run in parallel, and their fresh accounts are all
  // inside their trial, so a moment of "on" changes nobody else's result.
  it('toggles the paywall under config.manage: the app follows it, audited', async () => {
    // Each request is created when it runs: supertest starts listening as
    // soon as a request exists, so building them ahead closes the first port.
    await request(http)
      .get('/admin/api/config/paywall')
      .set('Cookie', support.cookie)
      .expect(403);
    await request(http)
      .patch('/admin/api/config/paywall')
      .set(CSRF)
      .set('Cookie', support.cookie)
      .send({ enforcement: 'on' })
      .expect(403);

    // "Not set" has to be sent on purpose: an empty or unknown value is refused.
    for (const body of [{}, { enforcement: 'yes' }, { enforcement: true }]) {
      await request(http)
        .patch('/admin/api/config/paywall')
        .set(CSRF)
        .set('Cookie', owner.cookie)
        .send(body)
        .expect(400);
    }

    // Codex review on #301. This suite runs with REVENUECAT_PROVIDER disabled:
    // paid and promotional Pro would grant nothing, so "on" is refused, nothing
    // is stored, nothing is audited and no activation is recorded.
    const shown = await request(http)
      .get('/admin/api/config/paywall')
      .set('Cookie', owner.cookie)
      .expect(200);
    expect(shown.body).toMatchObject({
      value: null,
      enforced: false,
      storesEnabled: false,
      blockedReason: null,
    });
    const trailBefore = await prisma.staffAuditLog.count({
      where: { action: 'config.update', staffId: ownerId },
    });
    const refused = await request(http)
      .patch('/admin/api/config/paywall')
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .send({ enforcement: 'on' })
      .expect(409);
    expect(refused.body).toMatchObject({ code: 'PAYWALL_STORES_DISABLED' });
    const stored = await prisma.appConfig.findUniqueOrThrow({
      where: { id: 'global' },
      select: { paywallEnforcement: true },
    });
    expect(stored.paywallEnforcement).toBeNull();
    await expect(
      prisma.staffAuditLog.count({
        where: { action: 'config.update', staffId: ownerId },
      }),
    ).resolves.toBe(trailBefore);
    // "Off" is never blocked.
    await request(http)
      .patch('/admin/api/config/paywall')
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .send({ enforcement: 'off' })
      .expect(200);
    await request(http)
      .patch('/admin/api/config/paywall')
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .send({ enforcement: null })
      .expect(200);

    // A second instance on the same database, with store purchases trusted:
    // there "on" takes effect. The staff session carries over (same secret).
    const stores: EntitlementProvider = {
      enabled: true,
      getEntitlement: () =>
        Promise.resolve({
          entitlementId: 'appfitness_pro',
          isActive: false,
          expiresAt: null,
          periodType: null,
          productId: null,
          store: null,
          environment: null,
          willRenew: null,
        }),
      ensureCustomerDeleted: () => Promise.resolve(),
      grantPromotional: () => Promise.resolve(),
      revokePromotionals: () => Promise.resolve(),
    };
    const paidFixture = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(REVENUECAT_CONFIG)
      .useValue(
        resolveRevenueCatConfig({
          REVENUECAT_PROVIDER: 'revenuecat',
          REVENUECAT_SECRET_API_KEY: 'sk_e2e',
          REVENUECAT_WEBHOOK_AUTH_TOKEN: 'a'.repeat(32),
          REVENUECAT_WEBHOOK_SIGNING_SECRET: 'b'.repeat(32),
          REVENUECAT_ENTITLEMENT_ID: 'appfitness_pro',
        }),
      )
      .overrideProvider(ENTITLEMENT_PROVIDER)
      .useValue(stores)
      .overrideProvider(ExternalFoodClient)
      .useValue(NO_EXTERNAL_FOODS)
      .compile();
    const paidApp = paidFixture.createNestApplication();
    paidApp.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await paidApp.init();
    const paidHttp = paidApp.getHttpServer() as App;

    const user = await registerUser('paywall');
    await markEmailVerified(prisma, user.id);
    try {
      const turnedOn = await request(paidHttp)
        .patch('/admin/api/config/paywall')
        .set(CSRF)
        .set('Cookie', owner.cookie)
        .send({ enforcement: 'on' })
        .expect(200);
      expect(turnedOn.body).toMatchObject({
        value: 'on',
        enforced: true,
        source: 'backoffice',
        storesEnabled: true,
        blockedReason: null,
      });
      const activatedAt = (turnedOn.body as { activatedAt: string | null })
        .activatedAt;
      expect(activatedAt).not.toBeNull();

      // The app reads the effective answer; a new account is inside its trial.
      const status = await request(paidHttp)
        .get('/subscriptions/status')
        .set('Authorization', `Bearer ${user.accessToken}`)
        .expect(200);
      expect(status.body).toMatchObject({
        enforced: true,
        trial: { active: true },
      });

      const trail = await prisma.staffAuditLog.findFirst({
        where: { action: 'config.update', staffId: ownerId },
        orderBy: { createdAt: 'desc' },
      });
      expect(trail?.targetType).toBe('config');
      expect(trail?.after).toEqual({
        paywallEnforcement: 'on',
        paywallEnforced: true,
        paywallActivatedAt: activatedAt,
      });
      expect(trail?.before).toMatchObject({ paywallEnforcement: null });

      // The instance without store purchases reads the same stored "on" as
      // blocked: it stays off there and says why.
      const blocked = await request(http)
        .get('/admin/api/config/paywall')
        .set('Cookie', owner.cookie)
        .expect(200);
      expect(blocked.body).toMatchObject({
        value: 'on',
        enforced: false,
        blockedReason: 'stores-disabled',
      });

      // The public app config never carries the paywall setting.
      const published = await request(http).get('/app-config').expect(200);
      expect(Object.keys(published.body as object).sort()).toEqual([
        'maintenance',
        'minAndroidVersionCode',
      ]);
    } finally {
      // Back to "not set": the environment (unset here, so off) decides again.
      try {
        const cleared = await request(paidHttp)
          .patch('/admin/api/config/paywall')
          .set(CSRF)
          .set('Cookie', owner.cookie)
          .send({ enforcement: null })
          .expect(200);
        expect(cleared.body).toMatchObject({ value: null });
        expect((cleared.body as { source: string }).source).not.toBe(
          'backoffice',
        );
      } finally {
        await prisma.user.deleteMany({ where: { id: user.id } });
        await paidApp.close();
      }
    }
  });

  it('exports the user list as CSV: account fields only, audited', async () => {
    const user = await registerUser('csv');
    await prisma.bodyWeight.create({
      data: {
        id: randomUUID(),
        userId: user.id,
        weightKg: 81.9,
        date: new Date('2026-11-02'),
      },
    });
    // Seeing the list (users.read) is not enough: export is users.export,
    // which only the owner's system role holds by default.
    await request(http)
      .get('/admin/api/export/users.csv')
      .query({ q: user.email })
      .set('Cookie', support.cookie)
      .expect(403);
    const response = await request(http)
      .get('/admin/api/export/users.csv')
      .query({ q: user.email })
      .set('Cookie', owner.cookie)
      .expect(200);
    expect(response.headers['content-type']).toContain('text/csv');
    expect(response.headers['content-disposition']).toMatch(
      /attachment; filename="usuarios-\d{4}-\d{2}-\d{2}\.csv"/,
    );
    const bom = String.fromCharCode(0xfeff);
    expect(response.text.startsWith(bom)).toBe(true);
    const lines = response.text.slice(bom.length).trim().split('\r\n');
    expect(lines[0]).toBe(
      'id,email,username,created_at,email_verified,status,last_login_at,device_count,last_sync_at,is_pro',
    );
    expect(lines).toHaveLength(2);
    expect(lines[1].startsWith(`${user.id},${user.email},`)).toBe(true);
    expect(response.text).not.toContain('81.9');

    const audit = await prisma.staffAuditLog.findFirst({
      where: { action: 'user.export', staffId: ownerId },
    });
    expect(audit?.after).toEqual({
      q: user.email,
      status: null,
      sort: null,
      order: null,
      rows: 1,
    });
  });

  it('sorts the user list on the server by every column, with filters, paging and CSV', async () => {
    // Three accounts sharing a tag, with known differences.
    const tag = `s${suffix.slice(-6)}`;
    const a = await registerUser(`${tag}a`);
    const b = await registerUser(`${tag}b`);
    const c = await registerUser(`${tag}c`);
    await markEmailVerified(prisma, b.id);
    await prisma.user.update({
      where: { id: c.id },
      data: { status: 'SUSPENDED' },
    });
    const ids = [a.id, b.id, c.id];
    const list = async (query: Record<string, string | number>) =>
      (
        await request(http)
          .get('/admin/api/users')
          .query({ q: tag, ...query })
          .set('Cookie', owner.cookie)
          .expect(200)
      ).body as {
        items: { id: string; email: string }[];
        total: number;
      };
    const order = async (query: Record<string, string | number>) =>
      (await list(query)).items.map((item) => item.id);

    // Default: newest first.
    expect(await order({})).toEqual([c.id, b.id, a.id]);
    expect(await order({ sort: 'email', order: 'asc' })).toEqual(ids);
    expect(await order({ sort: 'email', order: 'desc' })).toEqual(
      [...ids].reverse(),
    );
    expect(await order({ sort: 'username' })).toEqual(ids);
    expect(await order({ sort: 'createdAt', order: 'asc' })).toEqual(ids);
    // Verified first when descending; ties broken by id, ascending.
    const byId = (x: string[]) => [...x].sort();
    expect(await order({ sort: 'emailVerified', order: 'desc' })).toEqual([
      b.id,
      ...byId([a.id, c.id]),
    ]);
    expect(await order({ sort: 'status', order: 'desc' })).toEqual([
      c.id,
      ...byId([a.id, b.id]),
    ]);
    // Every column is accepted; equal values come back in id order.
    for (const sort of ['lastLoginAt', 'deviceCount', 'lastSyncAt', 'isPro']) {
      for (const direction of ['asc', 'desc']) {
        const got = await order({ sort, order: direction });
        expect(got.sort()).toEqual(byId(ids));
      }
    }
    expect(await order({ sort: 'isPro', order: 'asc' })).toEqual(byId(ids));

    // Works with the status filter and with paging (stable across pages).
    expect(
      await order({ sort: 'email', order: 'asc', status: 'ACTIVE' }),
    ).toEqual([a.id, b.id]);
    const first = await list({ sort: 'email', order: 'asc', pageSize: 2 });
    const second = await list({
      sort: 'email',
      order: 'asc',
      pageSize: 2,
      page: 2,
    });
    expect(first.total).toBe(3);
    expect([...first.items, ...second.items].map((i) => i.id)).toEqual(ids);

    // Anything outside the whitelist is refused.
    for (const bad of [
      { sort: 'password_hash' },
      { sort: 'email; DROP TABLE users' },
      { sort: 'email', order: 'sideways' },
    ]) {
      await request(http)
        .get('/admin/api/users')
        .query(bad)
        .set('Cookie', owner.cookie)
        .expect(400);
    }

    // The CSV follows the same filter and sort, and the audit records them.
    const csv = await request(http)
      .get('/admin/api/export/users.csv')
      .query({ q: tag, sort: 'email', order: 'desc' })
      .set('Cookie', owner.cookie)
      .expect(200);
    const rows = csv.text
      .slice(1)
      .trim()
      .split('\r\n')
      .slice(1)
      .map((line) => line.split(',')[0]);
    expect(rows).toEqual([...ids].reverse());
    const audit = await prisma.staffAuditLog.findFirst({
      where: { action: 'user.export', staffId: ownerId },
      orderBy: { createdAt: 'desc' },
    });
    expect(audit?.after).toEqual({
      q: tag,
      status: null,
      sort: 'email',
      order: 'desc',
      rows: 3,
    });
  });

  it('manages the food catalogue; retired and superseded revisions keep syncing', async () => {
    const admin = (path: string) => `/admin/api/catalog${path}`;
    await request(http)
      .get(admin('/foods'))
      .set('Cookie', support.cookie)
      .expect(403);

    // Add: a new staff food, found by the app's search.
    const name = `Mangu ${suffix}`;
    const created = await request(http)
      .post(admin('/foods'))
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .send({
        name,
        servingAmount: 100,
        servingUnit: 'g',
        caloriesPerServing: 150,
        proteinPerServing: 2,
        carbsPerServing: 35,
        fatPerServing: 0.5,
      })
      .expect(201);
    const first = created.body as {
      id: string;
      catalogKey: string;
      foodRevision: number;
      kind: string;
      status: string;
    };
    expect(first).toMatchObject({
      foodRevision: 1,
      kind: 'staff',
      status: 'active',
    });
    expect(first.catalogKey.startsWith('staff.')).toBe(true);
    expect(first.id).toBe(deriveFoodId(first.catalogKey, 1));

    // Implausible energy for the portion weight is refused.
    await request(http)
      .post(admin('/foods'))
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .send({
        name: `Imposible ${suffix}`,
        servingAmount: 10,
        servingUnit: 'g',
        caloriesPerServing: 500,
        proteinPerServing: 0,
        carbsPerServing: 0,
        fatPerServing: 0,
      })
      .expect(400);

    const person = await registerUser('cat');
    await markEmailVerified(prisma, person.id);
    const search = async () =>
      (
        await request(http)
          .get('/foods/search')
          .query({ q: name })
          .set('Authorization', `Bearer ${person.accessToken}`)
          .expect(200)
      ).body as {
        results: { foodId: string; foodRevision?: number; source: string }[];
      };
    expect((await search()).results).toEqual([
      expect.objectContaining({
        foodId: first.id,
        foodRevision: 1,
        source: 'catalog',
      }),
    ]);

    // The person logs it.
    const logId = randomUUID();
    const mealId = randomUUID();
    const push = async (itemId: string, foodId: string) =>
      (
        await request(http)
          .post('/sync/push')
          .set('Authorization', `Bearer ${person.accessToken}`)
          .send({
            operations: [
              {
                entityType: 'meal_items',
                entityId: itemId,
                payload: { meal_id: mealId, food_id: foodId, serving_count: 1 },
              },
            ].map((op) => ({
              opId: randomUUID(),
              operation: 'CREATE',
              baseVersion: 0,
              ...op,
            })),
          })
          .expect(201)
      ).body as { results: { status: string; errorCode: string | null }[] };
    const parents = await request(http)
      .post('/sync/push')
      .set('Authorization', `Bearer ${person.accessToken}`)
      .send({
        operations: [
          {
            entityType: 'nutrition_logs',
            entityId: logId,
            payload: { date: '2026-11-20', notes: null },
          },
          {
            entityType: 'meals',
            entityId: mealId,
            payload: { nutrition_log_id: logId, type: 'LUNCH', order_index: 1 },
          },
        ].map((op) => ({
          opId: randomUUID(),
          operation: 'CREATE',
          baseVersion: 0,
          ...op,
        })),
      })
      .expect(201);
    expect(
      (parents.body as { results: { status: string }[] }).results.map(
        (r) => r.status,
      ),
    ).toEqual(['APPLIED', 'APPLIED']);
    expect((await push(randomUUID(), first.id)).results[0].status).toBe(
      'APPLIED',
    );

    // Correct: revision 2 under the same key; revision 1 is superseded.
    const revised = await request(http)
      .post(admin(`/foods/${first.id}/revisions`))
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .send({
        name,
        servingAmount: 100,
        servingUnit: 'g',
        caloriesPerServing: 160,
        proteinPerServing: 2,
        carbsPerServing: 37,
        fatPerServing: 0.5,
      })
      .expect(201);
    const second = revised.body as { id: string; foodRevision: number };
    expect(second).toMatchObject({
      id: deriveFoodId(first.catalogKey, 2),
      foodRevision: 2,
    });
    const detail = await request(http)
      .get(admin(`/foods/${first.id}`))
      .set('Cookie', owner.cookie)
      .expect(200);
    expect(
      (
        detail.body as { revisions: { foodRevision: number; status: string }[] }
      ).revisions.map((r) => [r.foodRevision, r.status]),
    ).toEqual([
      [2, 'active'],
      [1, 'superseded'],
    ]);
    expect((await search()).results).toEqual([
      expect.objectContaining({ foodId: second.id, foodRevision: 2 }),
    ]);
    // A phone that still has revision 1 keeps logging it.
    expect((await push(randomUUID(), first.id)).results[0].status).toBe(
      'APPLIED',
    );
    // Only the newest revision can be corrected.
    await request(http)
      .post(admin(`/foods/${first.id}/revisions`))
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .send({
        name,
        servingAmount: 100,
        servingUnit: 'g',
        caloriesPerServing: 170,
        proteinPerServing: 2,
        carbsPerServing: 37,
        fatPerServing: 0.5,
      })
      .expect(409);

    // Retire: hidden from search, still loggable; then restore.
    const retired = await request(http)
      .post(admin(`/foods/${second.id}/retire`))
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .expect(200);
    expect((retired.body as { status: string }).status).toBe('retired');
    expect((await search()).results).toEqual([]);
    expect((await push(randomUUID(), second.id)).results[0].status).toBe(
      'APPLIED',
    );
    await request(http)
      .post(admin(`/foods/${second.id}/retire`))
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .expect(409);
    const listed = await request(http)
      .get(admin('/foods'))
      .query({ q: name, kind: 'staff', status: 'retired' })
      .set('Cookie', owner.cookie)
      .expect(200);
    expect(listed.body).toMatchObject({
      total: 1,
      items: [{ id: second.id, status: 'retired' }],
    });
    await request(http)
      .post(admin(`/foods/${second.id}/restore`))
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .expect(200);
    expect((await search()).results).toEqual([
      expect.objectContaining({ foodId: second.id }),
    ]);

    // A built-in (bundled) food is read-only here.
    const bundledKey = `food.e2eadmin${suffix}`;
    const bundled = await prisma.food.create({
      data: {
        id: deriveFoodId(bundledKey, 1),
        catalogKey: bundledKey,
        foodRevision: 1,
        catalogVersion: 'food-catalog@1.0.0',
        name: `Arroz ${suffix}`,
        servingAmount: 100,
        servingUnit: 'g',
        gramsPerServing: 100,
        caloriesPerServing: 130,
        proteinPerServing: 2.7,
        carbsPerServing: 28,
        fatPerServing: 0.3,
      },
    });
    await request(http)
      .post(admin(`/foods/${bundled.id}/retire`))
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .expect(400);

    const actions = await prisma.staffAuditLog.findMany({
      where: { staffId: ownerId, targetType: 'food' },
      orderBy: { createdAt: 'asc' },
      select: { action: true },
    });
    expect(actions.map((a) => a.action)).toEqual([
      'catalog.food_create',
      'catalog.food_revise',
      'catalog.food_retire',
      'catalog.food_restore',
    ]);

    // Exercises: read-only list.
    const exercises = await request(http)
      .get(admin('/exercises'))
      .set('Cookie', owner.cookie)
      .expect(200);
    expect(exercises.body).toMatchObject({ page: 1, pageSize: 25 });
  });

  it('gates subscription reads and promotional grants by permission', async () => {
    const user = await registerUser('promo');
    // Support holds neither subscription permission.
    await request(http)
      .get(`/admin/api/users/${user.id}/subscription`)
      .set('Cookie', support.cookie)
      .expect(403);
    await request(http)
      .post(`/admin/api/users/${user.id}/subscription/promotional`)
      .set(CSRF)
      .set('Cookie', support.cookie)
      .send({ duration: 'monthly' })
      .expect(403);

    // Payments are off in this suite: the read shows the mirror, the grant
    // answers 503, and nothing is audited as granted.
    const read = await request(http)
      .get(`/admin/api/users/${user.id}/subscription`)
      .set('Cookie', owner.cookie)
      .expect(200);
    expect(read.body).toMatchObject({
      mirror: { state: 'UNKNOWN' },
      provider: { available: false, snapshot: null },
    });
    await request(http)
      .post(`/admin/api/users/${user.id}/subscription/promotional`)
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .send({ duration: 'forever' })
      .expect(400);
    await request(http)
      .post(`/admin/api/users/${user.id}/subscription/promotional`)
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .send({ duration: 'monthly' })
      .expect(503);
    expect(
      await prisma.staffAuditLog.count({
        where: { action: 'subscription.grant_promotional', targetId: user.id },
      }),
    ).toBe(0);
  });

  it('disables a staff member instantly', async () => {
    await request(http)
      .get('/admin/api/users')
      .set('Cookie', support.cookie)
      .expect(200);
    await request(http)
      .post(`/admin/api/staff/${support.id}/disable`)
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .expect(204);
    await request(http)
      .get('/admin/api/users')
      .set('Cookie', support.cookie)
      .expect(401);
    await request(http)
      .post('/admin/api/auth/login')
      .set(CSRF)
      .set('X-Forwarded-For', nextIp())
      .send({ email: support.email, password: PASSWORD })
      .expect(401);
  });

  it('keeps the staff audit trail append-only', async () => {
    await expect(
      prisma.$executeRawUnsafe(
        `UPDATE staff_audit_logs SET action = 'x' WHERE staff_id = '${ownerId}'`,
      ),
    ).rejects.toThrow(/append-only/);
    await expect(
      prisma.$executeRawUnsafe('DELETE FROM staff_audit_logs'),
    ).rejects.toThrow(/append-only/);
    await expect(
      prisma.$executeRawUnsafe('TRUNCATE staff_audit_logs'),
    ).rejects.toThrow(/append-only/);
  });

  it('logs the owner out', async () => {
    await request(http)
      .post('/admin/api/auth/logout')
      .set(CSRF)
      .set('Cookie', owner.cookie)
      .expect(204);
    await request(http)
      .get('/admin/api/auth/me')
      .set('Cookie', owner.cookie)
      .expect(401);
  });
});
