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
