import * as crypto from 'node:crypto';

import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';

import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/modules/database/prisma.service';
import { markEmailVerified } from './support/mark-email-verified';

/**
 * ADR-P048 amendment 3 — water synced to the account, against a real
 * database: sync CREATE/UPDATE/DELETE and pull (what a new phone restores),
 * the REST endpoints over the same rows (a REST write is pulled too), owner
 * isolation, validation, the goal and unit on the profile, and the account
 * deletion cascade.
 */
const ENTITY = 'water_logs';

interface PushOutcome {
  status: 'APPLIED' | 'REJECTED' | 'CONFLICT';
  errorCode: string | null;
}
interface Change {
  entityType: string;
  entityId: string;
  deleted: boolean;
  data: Record<string, unknown>;
}

describe('Water log sync (e2e, ADR-P048 amendment 3)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const created: string[] = [];
  let ownerA: { id: string; token: string };
  let ownerB: { id: string; token: string };

  async function register(tag: string): Promise<{ id: string; token: string }> {
    const suffix = `${Date.now()}${Math.floor(Math.random() * 10000)}`;
    const res = await request(app.getHttpServer())
      .post('/auth/register')
      .send({
        email: `water-${tag}-${suffix}@appfitness.local`,
        username: `water${tag}${suffix}`.slice(0, 28),
        password: 'Disposable-pw-12345',
      })
      .expect(201);
    const body = res.body as { accessToken: string; user: { id: string } };
    await markEmailVerified(prisma, body.user.id);
    created.push(body.user.id);
    return { id: body.user.id, token: body.accessToken };
  }

  async function push(
    who: { token: string },
    entityType: string,
    entityId: string,
    payload: Record<string, unknown>,
    operation: 'CREATE' | 'UPDATE' | 'DELETE' = 'CREATE',
    baseVersion = 0,
  ): Promise<PushOutcome> {
    const res = await request(app.getHttpServer())
      .post('/sync/push')
      .set('Authorization', `Bearer ${who.token}`)
      .send({
        operations: [
          {
            opId: crypto.randomUUID(),
            entityType,
            entityId,
            operation,
            baseVersion,
            payload,
          },
        ],
      })
      .expect(201);
    return (res.body as { results: PushOutcome[] }).results[0];
  }

  async function pull(
    who: { token: string },
    entityTypes = ENTITY,
  ): Promise<Change[]> {
    const res = await request(app.getHttpServer())
      .get('/sync/pull')
      .query({ since: 0, entityTypes, limit: 500 })
      .set('Authorization', `Bearer ${who.token}`)
      .expect(200);
    return (res.body as { changes: Change[] }).changes;
  }

  const drink = (overrides: Record<string, unknown> = {}) => ({
    date: '2026-12-03',
    ml: 250,
    source: 'QUICK',
    logged_at: '2026-12-03T14:05:00.000Z',
    ...overrides,
  });

  beforeAll(async () => {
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
    // Two accounts for the whole file: registration is rate limited per IP.
    ownerA = await register('a');
    ownerB = await register('b');
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { id: { in: created } } });
    await app.close();
  });

  it('stores a drink, edits it and deletes it; a fresh pull restores exactly that', async () => {
    const id = crypto.randomUUID();
    expect((await push(ownerA, ENTITY, id, { id, ...drink() })).status).toBe(
      'APPLIED',
    );
    expect(
      (await push(ownerA, ENTITY, id, { ml: 500 }, 'UPDATE', 1)).status,
    ).toBe('APPLIED');

    let change = (await pull(ownerA)).find((c) => c.entityId === id);
    expect(change).toMatchObject({
      deleted: false,
      data: {
        id,
        user_id: ownerA.id,
        date: '2026-12-03',
        ml: 500,
        source: 'QUICK',
        logged_at: '2026-12-03T14:05:00.000Z',
        version: 2,
      },
    });

    expect((await push(ownerA, ENTITY, id, {}, 'DELETE', 2)).status).toBe(
      'APPLIED',
    );
    change = (await pull(ownerA)).find((c) => c.entityId === id);
    // The tombstone is pulled, so another phone drops the drink too.
    expect(change).toMatchObject({ deleted: true, data: { version: 3 } });
  });

  it('a stale edit is a conflict, never a silent overwrite', async () => {
    const id = crypto.randomUUID();
    await push(ownerA, ENTITY, id, { id, ...drink({ ml: 300 }) });
    await push(ownerA, ENTITY, id, { ml: 350 }, 'UPDATE', 1);
    const stale = await push(ownerA, ENTITY, id, { ml: 900 }, 'UPDATE', 1);
    expect(stale.status).toBe('CONFLICT');
    const row = await prisma.waterLog.findUniqueOrThrow({ where: { id } });
    expect(row.ml).toBe(350);
  });

  it.each([
    [{ ml: 0 }],
    [{ ml: 5001 }],
    [{ source: 'HEALTH_CONNECT' }],
    [{ date: '2026-13-01' }],
    [{ logged_at: 'nope' }],
  ])('rejects the payload %p (mirrors the DB CHECKs)', async (patch) => {
    const id = crypto.randomUUID();
    const outcome = await push(ownerA, ENTITY, id, { id, ...drink(patch) });
    expect(outcome.status).toBe('REJECTED');
    expect(await prisma.waterLog.findUnique({ where: { id } })).toBeNull();
  });

  it("keeps each person's water to themselves", async () => {
    const id = crypto.randomUUID();
    await push(ownerA, ENTITY, id, { id, ...drink({ ml: 275 }) });
    expect((await pull(ownerB)).some((c) => c.entityId === id)).toBe(false);

    // B can neither edit nor delete A's drink, by sync or by REST.
    const edit = await push(ownerB, ENTITY, id, { ml: 1 }, 'UPDATE', 1);
    expect(edit.status).not.toBe('APPLIED');
    await request(app.getHttpServer())
      .patch(`/users/me/water-logs/${id}`)
      .set('Authorization', `Bearer ${ownerB.token}`)
      .send({ ml: 1, version: 1 })
      .expect(404);
    await request(app.getHttpServer())
      .delete(`/users/me/water-logs/${id}`)
      .query({ version: 1 })
      .set('Authorization', `Bearer ${ownerB.token}`)
      .expect(404);
    const row = await prisma.waterLog.findUniqueOrThrow({ where: { id } });
    expect(row).toMatchObject({ ml: 275, deletedAt: null });
  });

  it('REST: create, list, edit and delete; every REST write is pulled by the phones', async () => {
    const server = app.getHttpServer();
    const auth = { Authorization: `Bearer ${ownerB.token}` };
    const createdRes = await request(server)
      .post('/users/me/water-logs')
      .set(auth)
      .send({
        date: '2026-12-02',
        ml: 237,
        source: 'QUICK',
        loggedAt: '2026-12-02T09:00:00Z',
      })
      .expect(201);
    const log = createdRes.body as { id: string; version: number; ml: number };
    expect(log).toMatchObject({ ml: 237, version: 1 });

    const listed = await request(server)
      .get('/users/me/water-logs')
      .query({ from: '2026-12-01', to: '2026-12-02' })
      .set(auth)
      .expect(200);
    expect((listed.body as { id: string }[]).map((r) => r.id)).toContain(
      log.id,
    );

    const edited = await request(server)
      .patch(`/users/me/water-logs/${log.id}`)
      .set(auth)
      .send({ ml: 474, version: 1 })
      .expect(200);
    expect(edited.body).toMatchObject({ ml: 474, version: 2 });
    // The version moved on: an edit from the old one is a 409.
    await request(server)
      .patch(`/users/me/water-logs/${log.id}`)
      .set(auth)
      .send({ ml: 100, version: 1 })
      .expect(409);

    expect(
      (await pull(ownerB)).find((c) => c.entityId === log.id)?.data,
    ).toMatchObject({
      ml: 474,
    });

    await request(server)
      .delete(`/users/me/water-logs/${log.id}`)
      .query({ version: 2 })
      .set(auth)
      .expect(204);
    const after = await request(server)
      .get('/users/me/water-logs')
      .query({ from: '2026-12-01', to: '2026-12-02' })
      .set(auth)
      .expect(200);
    expect((after.body as { id: string }[]).map((r) => r.id)).not.toContain(
      log.id,
    );
    expect(
      (await pull(ownerB)).find((c) => c.entityId === log.id)?.deleted,
    ).toBe(true);
  });

  it('REST refuses bad input and unauthenticated calls', async () => {
    const server = app.getHttpServer();
    await request(server)
      .get('/users/me/water-logs?from=2026-12-01&to=2026-12-02')
      .expect(401);
    await request(server)
      .post('/users/me/water-logs')
      .set('Authorization', `Bearer ${ownerA.token}`)
      .send({
        date: '2026-12-02',
        ml: 9000,
        source: 'QUICK',
        loggedAt: '2026-12-02T09:00:00Z',
      })
      .expect(400);
    await request(server)
      .get('/users/me/water-logs')
      .query({ from: '2026-12-05', to: '2026-12-01' })
      .set('Authorization', `Bearer ${ownerA.token}`)
      .expect(400);
  });

  it('the goal (ml) and unit sync on the profile, and null goes back to the suggestion', async () => {
    const id = crypto.randomUUID();
    expect(
      (
        await push(ownerA, 'user_profiles', id, {
          id,
          height_cm: 175,
          water_goal_ml: 2750,
          water_unit: 'OZ',
        })
      ).status,
    ).toBe('APPLIED');
    let profile = (await pull(ownerA, 'user_profiles')).find(
      (c) => c.entityId === id,
    );
    expect(profile?.data).toMatchObject({
      water_goal_ml: 2750,
      water_unit: 'OZ',
    });

    expect(
      (
        await push(
          ownerA,
          'user_profiles',
          id,
          { water_goal_ml: null },
          'UPDATE',
          1,
        )
      ).status,
    ).toBe('APPLIED');
    profile = (await pull(ownerA, 'user_profiles')).find(
      (c) => c.entityId === id,
    );
    expect(profile?.data).toMatchObject({
      water_goal_ml: null,
      water_unit: 'OZ',
    });

    const bad = await push(
      ownerA,
      'user_profiles',
      id,
      { water_unit: 'LITRE' },
      'UPDATE',
      2,
    );
    expect(bad.status).toBe('REJECTED');
  });

  it('erases the water logs with the account', async () => {
    const gone = await register('gone');
    const id = crypto.randomUUID();
    await push(gone, ENTITY, id, { id, ...drink() });
    await prisma.user.delete({ where: { id: gone.id } });
    expect(await prisma.waterLog.findUnique({ where: { id } })).toBeNull();
  });
});
