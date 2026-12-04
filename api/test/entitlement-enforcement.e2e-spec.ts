import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { App } from 'supertest/types';

import { AppModule } from '../src/app.module';
import { configureHttpHardening } from '../src/config/http-hardening.config';
import { PrismaService } from '../src/modules/database/prisma.service';
import { markEmailVerified } from './support/mark-email-verified';
import {
  ENTITLEMENT_PROVIDER,
  type EntitlementProvider,
} from '../src/modules/subscriptions/domain/subscription.types';

jest.setTimeout(60_000);

/**
 * ADR-P034 S-4, end to end with the provider ENABLED (dummy local credentials;
 * the provider itself is replaced, so no network call is possible). Proves on
 * the real module graph that a paid product mutation is refused with 402 from
 * the server's own mirror, that an active mirror lets the request through (it
 * then reaches validation, because guards run before pipes), and that reads,
 * subscription status and account deletion stay available without access.
 */
describe('Entitlement enforcement (e2e, provider enabled)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let userId: string;
  let accessToken: string;
  const provider: jest.Mocked<EntitlementProvider> = {
    enabled: true,
    getEntitlement: jest.fn().mockResolvedValue(null),
    ensureCustomerDeleted: jest.fn().mockResolvedValue(undefined),
    grantPromotional: jest.fn().mockResolvedValue(undefined),
    revokePromotionals: jest.fn().mockResolvedValue(undefined),
  };
  const ENV = [
    'REVENUECAT_PROVIDER',
    'REVENUECAT_SECRET_API_KEY',
    'REVENUECAT_WEBHOOK_AUTH_TOKEN',
    'REVENUECAT_WEBHOOK_SIGNING_SECRET',
    'REVENUECAT_ENTITLEMENT_ID',
    'PRO_ALLOWLIST_EMAILS',
    'PAYWALL_ENFORCEMENT',
  ] as const;
  // ADR-P034 Amendment A item 11: listed in mixed case to prove the match
  // ignores case (registration stores the address lower-cased).
  const OWNER_SUFFIX = `${Date.now()}`;
  const OWNER_EMAIL_LISTED = `Owner-${OWNER_SUFFIX}@AppFitness.local`;
  const previousEnv = Object.fromEntries(
    ENV.map((name) => [name, process.env[name]]),
  );
  /** A first paywall activation long before every account in this suite. */
  const LONG_AGO = new Date('2020-01-01T00:00:00.000Z');

  async function register(
    label: string,
    email?: string,
  ): Promise<{ id: string; token: string }> {
    const suffix = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
    const response = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: email ?? `${label}-${suffix}@appfitness.local`,
        username: `${label}${suffix}`,
        password: 'Disposable-pw-12345',
      })
      .expect(201);
    const body = response.body as { user: { id: string }; accessToken: string };
    await markEmailVerified(prisma, body.user.id);
    return { id: body.user.id, token: body.accessToken };
  }

  async function setMirror(
    isActive: boolean,
    expiresAt: Date | null,
  ): Promise<void> {
    await prisma.subscriptionEntitlement.upsert({
      where: { userId },
      create: {
        userId,
        entitlementId: 'appfitness_pro',
        isActive,
        expiresAt,
        lastReconciledAt: new Date(),
      },
      update: { isActive, expiresAt, lastReconciledAt: new Date() },
    });
  }

  function push() {
    return request(app.getHttpServer())
      .post('/sync/push')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ operations: [] });
  }

  beforeAll(async () => {
    // ADR-P034 Amendment A item 12: the switch, on for every case here.
    process.env.PAYWALL_ENFORCEMENT = 'on';
    process.env.REVENUECAT_PROVIDER = 'revenuecat';
    process.env.REVENUECAT_SECRET_API_KEY = 'sk_e2e';
    process.env.REVENUECAT_WEBHOOK_AUTH_TOKEN = 'a'.repeat(32);
    process.env.REVENUECAT_WEBHOOK_SIGNING_SECRET = 'b'.repeat(32);
    process.env.REVENUECAT_ENTITLEMENT_ID = 'appfitness_pro';
    process.env.PRO_ALLOWLIST_EMAILS = `staff-${OWNER_SUFFIX}@appfitness.local, ${OWNER_EMAIL_LISTED}`;

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(ENTITLEMENT_PROVIDER)
      .useValue(provider)
      .compile();

    const nestApp = moduleFixture.createNestApplication<NestExpressApplication>(
      {
        bodyParser: false,
        rawBody: true,
      },
    );
    configureHttpHardening(nestApp, undefined);
    nestApp.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await nestApp.init();
    app = nestApp;
    prisma = app.get(PrismaService);
    // ADR-P034 Amendment A item 13: booting with the switch on records the
    // first activation, and an account older than it would start its trial
    // there. Pin it far in the past so every case below means "the account's
    // own trial", whatever another suite on the shared database did first.
    await prisma.appConfig.upsert({
      where: { id: 'global' },
      create: { id: 'global', paywallActivatedAt: LONG_AGO },
      update: { paywallActivatedAt: LONG_AGO },
    });

    const user = await register('entitled');
    userId = user.id;
    accessToken = user.token;
    // ADR-P034 Amendment A: a new account starts its 30-day app trial. Move it
    // into the past so only the store mirror decides in the cases below.
    await endTrial(userId);
  });

  async function endTrial(id: string): Promise<void> {
    await prisma.user.update({
      where: { id },
      data: { trialStartedAt: new Date(Date.now() - 31 * 86_400_000) },
    });
  }

  afterAll(async () => {
    if (userId) await prisma.user.deleteMany({ where: { id: userId } });
    await app.close();
    for (const name of ENV) {
      const value = previousEnv[name];
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  });

  it('refuses a paid mutation with 402 SUBSCRIPTION_REQUIRED when no mirror exists', async () => {
    const response = await push().expect(402);
    expect(response.body).toMatchObject({ code: 'SUBSCRIPTION_REQUIRED' });
  });

  it('refuses an inactive and an expired mirror', async () => {
    await setMirror(false, null);
    await push().expect(402);

    await setMirror(true, new Date(Date.now() - 60_000));
    await push().expect(402);

    await request(app.getHttpServer())
      .put('/users/me/profile')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({})
      .expect(402);
  });

  it('lets an active, unexpired mirror through to the handler pipeline', async () => {
    await setMirror(true, new Date(Date.now() + 86_400_000));

    // Past the guard: the empty batch now fails validation instead (400).
    await push().expect(400);
  });

  it('keeps reads and subscription status available without access', async () => {
    await setMirror(false, null);

    await request(app.getHttpServer())
      .get('/sync/pull?since=0')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
    const status = await request(app.getHttpServer())
      .get('/subscriptions/status')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
    // ADR-P034 Amendment A item 12: the app reads the switch from here.
    expect((status.body as { enforced: unknown }).enforced).toBe(true);
  });

  // ADR-P048 amendment 3: read-only reads its water and cannot write it.
  it('keeps water readable and refuses water writes without access', async () => {
    await setMirror(false, null);
    const server = app.getHttpServer();
    const auth = { Authorization: `Bearer ${accessToken}` };

    await request(server)
      .get('/users/me/water-logs')
      .query({ from: '2026-12-01', to: '2026-12-03' })
      .set(auth)
      .expect(200);
    await request(server)
      .post('/users/me/water-logs')
      .set(auth)
      .send({
        date: '2026-12-03',
        ml: 250,
        source: 'QUICK',
        loggedAt: '2026-12-03T09:00:00Z',
      })
      .expect(402);
    const id = '44444444-4444-4444-8444-444444444444';
    await request(server)
      .patch(`/users/me/water-logs/${id}`)
      .set(auth)
      .send({ ml: 300, version: 1 })
      .expect(402);
    await request(server)
      .delete(`/users/me/water-logs/${id}`)
      .query({ version: 1 })
      .set(auth)
      .expect(402);
    expect(await prisma.waterLog.count({ where: { userId } })).toBe(0);
  });

  // FEATURE-032: read-only reads its meal choices and cannot write them.
  it('keeps meal day choices readable and refuses their writes without access', async () => {
    await setMirror(false, null);
    const server = app.getHttpServer();
    const auth = { Authorization: `Bearer ${accessToken}` };

    await request(server)
      .get('/users/me/meal-day-choices')
      .query({ from: '2026-12-01', to: '2026-12-05' })
      .set(auth)
      .expect(200);
    await request(server)
      .put('/users/me/meal-day-choices/2026-12-05/LUNCH')
      .set(auth)
      .send({ skipped: true, swapDishId: null })
      .expect(402);
    await request(server)
      .delete('/users/me/meal-day-choices/2026-12-05/LUNCH')
      .query({ version: 1 })
      .set(auth)
      .expect(402);
    expect(await prisma.mealDayChoice.count({ where: { userId } })).toBe(0);
  });

  // ADR-P034 Amendment A (FEATURE-023 S-F): the server-recorded app trial.
  it('lets a new account through during its app trial, and reports the trial', async () => {
    const trialing = await register('trialing');
    try {
      await request(app.getHttpServer())
        .post('/sync/push')
        .set('Authorization', `Bearer ${trialing.token}`)
        .send({ operations: [] })
        .expect(400);
      const status = await request(app.getHttpServer())
        .get('/subscriptions/status')
        .set('Authorization', `Bearer ${trialing.token}`)
        .expect(200);
      expect(status.body).toMatchObject({
        state: 'UNKNOWN',
        trial: { active: true },
      });

      await endTrial(trialing.id);
      await request(app.getHttpServer())
        .post('/sync/push')
        .set('Authorization', `Bearer ${trialing.token}`)
        .send({ operations: [] })
        .expect(402);
    } finally {
      await prisma.user.deleteMany({ where: { id: trialing.id } });
    }
  });

  // ADR-P034 Amendment A item 11: PRO_ALLOWLIST_EMAILS owner/staff access.
  it('gives a listed account permanent access, past its trial and without a store entitlement', async () => {
    const owner = await register(
      'owner',
      `owner-${OWNER_SUFFIX}@appfitness.local`,
    );
    try {
      await endTrial(owner.id);
      await request(app.getHttpServer())
        .post('/sync/push')
        .set('Authorization', `Bearer ${owner.token}`)
        .send({ operations: [] })
        .expect(400);
      const status = await request(app.getHttpServer())
        .get('/subscriptions/status')
        .set('Authorization', `Bearer ${owner.token}`)
        .expect(200);
      expect(status.body).toMatchObject({
        state: 'ACTIVE',
        source: 'owner',
        trial: { active: false },
      });
    } finally {
      await prisma.user.deleteMany({ where: { id: owner.id } });
    }
  });

  it('keeps an unlisted account past its trial at 402, with no owner source', async () => {
    const status = await request(app.getHttpServer())
      .get('/subscriptions/status')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);
    expect(status.body).not.toMatchObject({ source: 'owner' });
    await setMirror(false, null);
    await push().expect(402);
  });

  // ADR-P034 Amendment A item 13: an account that existed before the first
  // activation starts its trial at the activation, not at its creation.
  it('starts an older account’s trial at the first activation', async () => {
    const older = await register('older');
    const activatedAt = new Date(Date.now() - 5 * 86_400_000);
    try {
      await prisma.user.update({
        where: { id: older.id },
        data: { trialStartedAt: new Date(Date.now() - 400 * 86_400_000) },
      });
      await prisma.appConfig.update({
        where: { id: 'global' },
        data: { paywallActivatedAt: activatedAt },
      });
      // Past its own 30 days long ago, yet inside the 30 from activation.
      await request(app.getHttpServer())
        .post('/sync/push')
        .set('Authorization', `Bearer ${older.token}`)
        .send({ operations: [] })
        .expect(400);
      const status = await request(app.getHttpServer())
        .get('/subscriptions/status')
        .set('Authorization', `Bearer ${older.token}`)
        .expect(200);
      expect(status.body).toMatchObject({
        enforced: true,
        trial: {
          active: true,
          startedAt: activatedAt.toISOString(),
          endsAt: new Date(
            activatedAt.getTime() + 30 * 86_400_000,
          ).toISOString(),
        },
      });
    } finally {
      await prisma.appConfig.update({
        where: { id: 'global' },
        data: { paywallActivatedAt: LONG_AGO },
      });
      await prisma.user.deleteMany({ where: { id: older.id } });
    }
  });

  it('keeps account deletion available without access', async () => {
    const unentitled = await register('unentitled');

    await request(app.getHttpServer())
      .delete('/auth/account')
      .set('Authorization', `Bearer ${unentitled.token}`)
      .send({ password: 'Disposable-pw-12345' })
      .expect(204);
  });
});

/**
 * Codex review on #301: `PAYWALL_ENFORCEMENT=on` while store purchases are
 * not trusted (`REVENUECAT_PROVIDER` unset or disabled) would lock paying
 * users out after the trial, since paid and promotional Pro grant nothing.
 * The paywall resolves to off: no 402, and the app is told it is not enforced.
 */
describe('Paywall requested on with the store provider disabled (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const ENV = ['PAYWALL_ENFORCEMENT', 'REVENUECAT_PROVIDER'] as const;
  const previousEnv = Object.fromEntries(
    ENV.map((name) => [name, process.env[name]]),
  );

  beforeAll(async () => {
    process.env.PAYWALL_ENFORCEMENT = 'on';
    process.env.REVENUECAT_PROVIDER = 'disabled';
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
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
  });

  afterAll(async () => {
    await app.close();
    for (const name of ENV) {
      const value = previousEnv[name];
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  });

  it('stays off: an account past its trial keeps writing, and status says not enforced', async () => {
    const suffix = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
    const registered = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: `blocked-${suffix}@appfitness.local`,
        username: `blocked${suffix}`,
        password: 'Disposable-pw-12345',
      })
      .expect(201);
    const body = registered.body as {
      user: { id: string };
      accessToken: string;
    };
    await markEmailVerified(prisma, body.user.id);
    try {
      // Long past its own trial (the enforcement suite pins the activation in
      // 2020): with the paywall in effect this push would be refused.
      await prisma.user.update({
        where: { id: body.user.id },
        data: { trialStartedAt: new Date('2019-01-01T00:00:00.000Z') },
      });

      // Past the guard: the empty batch fails validation (400), never 402.
      await request(app.getHttpServer())
        .post('/sync/push')
        .set('Authorization', `Bearer ${body.accessToken}`)
        .send({ operations: [] })
        .expect(400);
      const status = await request(app.getHttpServer())
        .get('/subscriptions/status')
        .set('Authorization', `Bearer ${body.accessToken}`)
        .expect(200);
      expect(status.body).toMatchObject({ enforced: false });
    } finally {
      await prisma.user.deleteMany({ where: { id: body.user.id } });
    }
  });
});
