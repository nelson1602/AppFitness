import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../../database/prisma.service';
import {
  isAlreadySatisfiedDelete,
  type SyncTx,
} from '../../sync/domain/sync.types';
import type {
  MealDayChoiceCreateInput,
  MealDayChoiceUpdateInput,
} from '../domain/meal-day-choice-payload';
import {
  MealDayChoiceRepositoryPort,
  type MealDayChoiceResolution,
} from '../domain/meal-day-choice.repository';
import type { MealDayChoiceRecord } from '../domain/meal-day-choice.types';
import { mealDayChoiceRowToRecord } from './meal-day-choice.mapper';

/**
 * `meal_day_choices` persistence (FEATURE-032), on the ADR-P030 C-2 contract.
 *
 * The CREATE is static tagged-template SQL with `ON CONFLICT (id) DO NOTHING`,
 * so an id that already exists reports `0` without aborting the transaction
 * (the pipeline then decides: an equivalent row is applied, any other is an
 * ordinary conflict on that same transaction). The handler only accepts the
 * day and meal's own deterministic id, so the unique (user, date, slot) can
 * never be hit by a different id. Every value is a
 * driver parameter. The column list is what Prisma's `create` writes,
 * `updated_at` included; `created_at`, `version` and `sync_seq` keep their
 * database defaults and trigger.
 */
@Injectable()
export class PrismaMealDayChoiceRepository extends MealDayChoiceRepositoryPort {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async findOwned(
    tx: SyncTx,
    userId: string,
    id: string,
  ): Promise<MealDayChoiceRecord | null> {
    const r = await tx.mealDayChoice.findFirst({ where: { id, userId } });
    return r ? mealDayChoiceRowToRecord(r) : null;
  }

  async create(
    tx: SyncTx,
    userId: string,
    id: string,
    data: MealDayChoiceCreateInput,
  ): Promise<number> {
    // user_id comes from the authenticated user, never from the payload.
    return tx.$executeRaw`
      INSERT INTO meal_day_choices (id, user_id, date, slot, skipped, swap_dish_id, updated_at)
      VALUES (
        ${id}::uuid,
        ${userId}::uuid,
        ${data.date.toISOString().slice(0, 10)}::date,
        ${data.slot},
        ${data.skipped},
        ${data.swapDishId},
        ${new Date()}
      )
      ON CONFLICT (id) DO NOTHING
    `;
  }

  async update(
    tx: SyncTx,
    userId: string,
    id: string,
    data: MealDayChoiceUpdateInput,
    expectedVersion: number,
  ): Promise<number> {
    const { count } = await tx.mealDayChoice.updateMany({
      where: { id, userId, version: expectedVersion, deletedAt: null },
      data: {
        skipped: data.skipped,
        swapDishId: data.swapDishId,
        version: expectedVersion + 1,
      },
    });
    return count;
  }

  async softDelete(
    tx: SyncTx,
    userId: string,
    id: string,
    expectedVersion: number,
  ): Promise<number> {
    const { count } = await tx.mealDayChoice.updateMany({
      where: { id, userId, version: expectedVersion, deletedAt: null },
      data: {
        deletedAt: new Date(),
        deletedBy: userId,
        version: expectedVersion + 1,
      },
    });
    return count;
  }

  async changedSince(
    userId: string,
    sinceSeq: number,
    limit: number,
  ): Promise<MealDayChoiceRecord[]> {
    const rows = await this.prisma.mealDayChoice.findMany({
      where: { userId, syncSeq: { gt: BigInt(sinceSeq) } },
      orderBy: { syncSeq: 'asc' },
      take: limit,
    });
    return rows.map(mealDayChoiceRowToRecord);
  }

  async listActive(
    userId: string,
    from: Date,
    to: Date,
  ): Promise<MealDayChoiceRecord[]> {
    const rows = await this.prisma.mealDayChoice.findMany({
      where: { userId, deletedAt: null, date: { gte: from, lte: to } },
      orderBy: [{ date: 'asc' }, { slot: 'asc' }],
    });
    return rows.map(mealDayChoiceRowToRecord);
  }

  async resolve(
    tx: SyncTx,
    userId: string,
    id: string,
    resolution: MealDayChoiceResolution,
  ): Promise<number> {
    if (isAlreadySatisfiedDelete(resolution)) return 0;

    const where: Prisma.MealDayChoiceWhereInput = {
      id,
      userId,
      version: resolution.expectedVersion,
      deletedAt: resolution.expectedDeleted ? { not: null } : null,
    };
    // The day and the meal are fixed by the id: a resolution sets the choice only.
    const fields: Prisma.MealDayChoiceUpdateManyMutationInput =
      resolution.operation === 'DELETE'
        ? {}
        : {
            skipped: resolution.data.skipped,
            swapDishId: resolution.data.swapDishId,
          };
    // DELETE sets a tombstone; CLIENT_WINS over a reviewed tombstone restores.
    const tombstone =
      resolution.operation === 'DELETE'
        ? { deletedAt: new Date(), deletedBy: userId }
        : resolution.expectedDeleted
          ? { deletedAt: null, deletedBy: null }
          : {};
    const { count } = await tx.mealDayChoice.updateMany({
      where,
      data: {
        ...fields,
        ...tombstone,
        version: resolution.expectedVersion + 1,
      },
    });
    return count;
  }
}
