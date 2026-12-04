import * as crypto from 'node:crypto';

import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';

import { AppModule } from './../src/app.module';
import { PrismaService } from './../src/modules/database/prisma.service';
import { mealDayChoiceIdFor } from './../src/modules/meal-day-choices/domain/meal-day-choice.types';
import { markEmailVerified } from './support/mark-email-verified';

/**
 * FEATURE-032 — "Omitir" and "Cambia este plato" synced to the account,
 * against a real database: one deterministic row per day and meal, sync
 * CREATE/UPDATE/DELETE and pull (what a new phone restores), undo of "Omitir",
 * a second phone's identical CREATE, a conflict that is never a silent
 * overwrite, the REST endpoints over the same rows, owner isolation,
 * validation, and the account deletion cascade.
 */
const ENTITY = 'meal_day_choices';
const DAY = '2026-12-05';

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

describe('Meal day choice sync (e2e, FEATURE-032)', () => {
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
        email: `mdc-${tag}-${suffix}@appfitness.local`,
        username: `mdc${tag}${suffix}`.slice(0, 28),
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
            entityType: ENTITY,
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

  async function pull(who: { token: string }): Promise<Change[]> {
    const res = await request(app.getHttpServer())
      .get('/sync/pull')
      .query({ since: 0, entityTypes: ENTITY, limit: 500 })
      .set('Authorization', `Bearer ${who.token}`)
      .expect(200);
    return (res.body as { changes: Change[] }).changes;
  }

  const choice = (overrides: Record<string, unknown> = {}) => ({
    date: DAY,
    slot: 'LUNCH',
    skipped: true,
    swap_dish_id: null,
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

  it('skips a meal, undoes the skip, swaps the dish; a fresh pull restores exactly that', async () => {
    const id = mealDayChoiceIdFor(ownerA.id, DAY, 'LUNCH');
    expect((await push(ownerA, id, choice())).status).toBe('APPLIED');
    // Undo "Omitir": the meal is open again.
    expect(
      (
        await push(
          ownerA,
          id,
          { skipped: false, swap_dish_id: null },
          'UPDATE',
          1,
        )
      ).status,
    ).toBe('APPLIED');
    expect(
      (
        await push(
          ownerA,
          id,
          { skipped: false, swap_dish_id: 'mangu_salami' },
          'UPDATE',
          2,
        )
      ).status,
    ).toBe('APPLIED');

    const change = (await pull(ownerA)).find((c) => c.entityId === id);
    expect(change).toMatchObject({
      deleted: false,
      data: {
        id,
        user_id: ownerA.id,
        date: DAY,
        slot: 'LUNCH',
        skipped: false,
        swap_dish_id: 'mangu_salami',
        version: 3,
      },
    });

    expect((await push(ownerA, id, {}, 'DELETE', 3)).status).toBe('APPLIED');
    expect((await pull(ownerA)).find((c) => c.entityId === id)).toMatchObject({
      deleted: true,
      data: { version: 4 },
    });
  });

  it('refuses a CREATE under any id but the day and meal’s own', async () => {
    const outcome = await push(ownerA, crypto.randomUUID(), choice());
    expect(outcome.status).toBe('REJECTED');
    // Another person's id for the same day and meal is refused too.
    const theirs = mealDayChoiceIdFor(ownerB.id, DAY, 'DINNER');
    expect(
      (await push(ownerA, theirs, choice({ slot: 'DINNER' }))).status,
    ).toBe('REJECTED');
    expect(await prisma.mealDayChoice.count({ where: { id: theirs } })).toBe(0);
  });

  it("a second phone's identical CREATE is applied; a different one is a conflict, never an overwrite", async () => {
    const id = mealDayChoiceIdFor(ownerA.id, DAY, 'BREAKFAST');
    const skip = choice({ slot: 'BREAKFAST' });
    expect((await push(ownerA, id, skip)).status).toBe('APPLIED');
    expect((await push(ownerA, id, skip)).status).toBe('APPLIED');
    const other = await push(
      ownerA,
      id,
      choice({ slot: 'BREAKFAST', skipped: false, swap_dish_id: 'avena' }),
    );
    expect(other.status).toBe('CONFLICT');
    const row = await prisma.mealDayChoice.findUnique({ where: { id } });
    expect(row).toMatchObject({ skipped: true, swapDishId: null, version: 1 });
    expect(
      await prisma.mealDayChoice.count({
        where: {
          userId: ownerA.id,
          date: new Date(`${DAY}T00:00:00.000Z`),
          slot: 'BREAKFAST',
        },
      }),
    ).toBe(1);
  });

  it('a stale edit is a conflict, never a silent overwrite', async () => {
    const id = mealDayChoiceIdFor(ownerA.id, DAY, 'SNACK');
    await push(ownerA, id, choice({ slot: 'SNACK' }));
    await push(ownerA, id, { skipped: false, swap_dish_id: null }, 'UPDATE', 1);
    const stale = await push(
      ownerA,
      id,
      { skipped: true, swap_dish_id: 'yogur_frutas' },
      'UPDATE',
      1,
    );
    expect(stale.status).toBe('CONFLICT');
    expect(
      await prisma.mealDayChoice.findUnique({ where: { id } }),
    ).toMatchObject({ skipped: false, swapDishId: null, version: 2 });
  });

  it('refuses a bad choice', async () => {
    const id = mealDayChoiceIdFor(ownerA.id, '2026-12-06', 'LUNCH');
    for (const bad of [
      choice({ date: '2026-12-06', swap_dish_id: 'Mangú!' }),
      choice({ date: '2026-12-06', skipped: 'yes' }),
    ]) {
      expect((await push(ownerA, id, bad)).status).toBe('REJECTED');
    }
  });

  it('REST: set, undo, list and remove; every REST write is pulled by the phones', async () => {
    const auth = { Authorization: `Bearer ${ownerB.token}` };
    const put = await request(app.getHttpServer())
      .put(`/users/me/meal-day-choices/${DAY}/DINNER`)
      .set(auth)
      .send({ skipped: true, swapDishId: null })
      .expect(200);
    const first = put.body as { id: string; version: number };
    expect(first.id).toBe(mealDayChoiceIdFor(ownerB.id, DAY, 'DINNER'));

    // An existing choice needs its version; a stale one is a 409.
    await request(app.getHttpServer())
      .put(`/users/me/meal-day-choices/${DAY}/DINNER`)
      .set(auth)
      .send({ skipped: false, swapDishId: null })
      .expect(409);
    const undo = await request(app.getHttpServer())
      .put(`/users/me/meal-day-choices/${DAY}/DINNER`)
      .set(auth)
      .send({ skipped: false, swapDishId: null, version: first.version })
      .expect(200);
    expect(undo.body).toMatchObject({ skipped: false, version: 2 });

    const list = await request(app.getHttpServer())
      .get('/users/me/meal-day-choices')
      .query({ from: DAY, to: DAY })
      .set(auth)
      .expect(200);
    expect(list.body).toEqual([
      expect.objectContaining({ slot: 'DINNER', skipped: false }),
    ]);
    expect(
      (await pull(ownerB)).find((c) => c.entityId === first.id)?.data,
    ).toMatchObject({ skipped: false, version: 2 });

    await request(app.getHttpServer())
      .delete(`/users/me/meal-day-choices/${DAY}/DINNER`)
      .query({ version: 1 })
      .set(auth)
      .expect(409);
    await request(app.getHttpServer())
      .delete(`/users/me/meal-day-choices/${DAY}/DINNER`)
      .query({ version: 2 })
      .set(auth)
      .expect(204);
    expect(
      (await pull(ownerB)).find((c) => c.entityId === first.id)?.deleted,
    ).toBe(true);

    // A removed choice is restored at its version.
    await request(app.getHttpServer())
      .put(`/users/me/meal-day-choices/${DAY}/DINNER`)
      .set(auth)
      .send({ skipped: true, swapDishId: 'pescado_guisado', version: 3 })
      .expect(200);
  });

  it("keeps each person's choices to themselves", async () => {
    const list = await request(app.getHttpServer())
      .get('/users/me/meal-day-choices')
      .query({ from: DAY, to: DAY })
      .set('Authorization', `Bearer ${ownerB.token}`)
      .expect(200);
    expect(
      (list.body as { user_id: string }[]).every(
        (c) => c.user_id === ownerB.id,
      ),
    ).toBe(true);
    expect(
      (await pull(ownerB)).every((c) => c.data.user_id === ownerB.id),
    ).toBe(true);
  });

  it('REST refuses bad input and unauthenticated calls', async () => {
    const auth = { Authorization: `Bearer ${ownerA.token}` };
    await request(app.getHttpServer())
      .put(`/users/me/meal-day-choices/${DAY}/BRUNCH`)
      .set(auth)
      .send({ skipped: true, swapDishId: null })
      .expect(400);
    await request(app.getHttpServer())
      .put(`/users/me/meal-day-choices/${DAY}/LUNCH`)
      .set(auth)
      .send({ skipped: true, swapDishId: 'Not A Dish' })
      .expect(400);
    await request(app.getHttpServer())
      .put(`/users/me/meal-day-choices/${DAY}/LUNCH`)
      .set(auth)
      .send({ skipped: true })
      .expect(400);
    await request(app.getHttpServer())
      .get('/users/me/meal-day-choices')
      .query({ from: '2025-01-01', to: '2026-12-31' })
      .set(auth)
      .expect(400);
    await request(app.getHttpServer())
      .get('/users/me/meal-day-choices')
      .query({ from: DAY, to: DAY })
      .expect(401);
  });

  it('erases the choices with the account', async () => {
    const gone = await register('gone');
    const id = mealDayChoiceIdFor(gone.id, DAY, 'LUNCH');
    expect((await push(gone, id, choice())).status).toBe('APPLIED');
    await prisma.user.delete({ where: { id: gone.id } });
    expect(await prisma.mealDayChoice.count({ where: { id } })).toBe(0);
  });
});
