import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaService } from '../../database/prisma.service';
import {
  isAlreadySatisfiedDelete,
  type SyncTx,
} from '../../sync/domain/sync.types';
import type {
  WaterLogCreateInput,
  WaterLogUpdateInput,
} from '../domain/water-log-payload';
import {
  WaterLogRepositoryPort,
  type WaterLogResolution,
} from '../domain/water-log.repository';
import type { WaterLogRecord } from '../domain/water-log.types';
import { waterLogRowToRecord } from './water-log.mapper';

/**
 * `water_logs` persistence (ADR-P048 amendment 3), on the ADR-P030 C-2
 * contract shared with the progress entities.
 *
 * The CREATE is static tagged-template SQL with `ON CONFLICT (id) DO NOTHING`
 * so an id that already exists reports `0` without aborting the transaction
 * (the pipeline then records an ordinary conflict on that same transaction).
 * Every value is a driver parameter. The column list is what Prisma's
 * `create` writes, `updated_at` included; `created_at`, `version` and
 * `sync_seq` keep their database defaults and trigger.
 */
@Injectable()
export class PrismaWaterLogRepository extends WaterLogRepositoryPort {
  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async findOwned(
    tx: SyncTx,
    userId: string,
    id: string,
  ): Promise<WaterLogRecord | null> {
    const r = await tx.waterLog.findFirst({ where: { id, userId } });
    return r ? waterLogRowToRecord(r) : null;
  }

  async create(
    tx: SyncTx,
    userId: string,
    id: string,
    data: WaterLogCreateInput,
  ): Promise<number> {
    // user_id comes from the authenticated user, never from the payload.
    return tx.$executeRaw`
      INSERT INTO water_logs (id, user_id, date, ml, source, logged_at, updated_at)
      VALUES (
        ${id}::uuid,
        ${userId}::uuid,
        ${data.date.toISOString().slice(0, 10)}::date,
        ${data.ml},
        ${data.source},
        ${data.loggedAt},
        ${new Date()}
      )
      ON CONFLICT (id) DO NOTHING
    `;
  }

  async update(
    tx: SyncTx,
    userId: string,
    id: string,
    data: WaterLogUpdateInput,
    expectedVersion: number,
  ): Promise<number> {
    const { count } = await tx.waterLog.updateMany({
      where: { id, userId, version: expectedVersion, deletedAt: null },
      data: { ml: data.ml, version: expectedVersion + 1 },
    });
    return count;
  }

  async softDelete(
    tx: SyncTx,
    userId: string,
    id: string,
    expectedVersion: number,
  ): Promise<number> {
    const { count } = await tx.waterLog.updateMany({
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
  ): Promise<WaterLogRecord[]> {
    const rows = await this.prisma.waterLog.findMany({
      where: { userId, syncSeq: { gt: BigInt(sinceSeq) } },
      orderBy: { syncSeq: 'asc' },
      take: limit,
    });
    return rows.map(waterLogRowToRecord);
  }

  async listActive(
    userId: string,
    from: Date,
    to: Date,
  ): Promise<WaterLogRecord[]> {
    const rows = await this.prisma.waterLog.findMany({
      where: { userId, deletedAt: null, date: { gte: from, lte: to } },
      orderBy: [{ date: 'asc' }, { loggedAt: 'asc' }, { id: 'asc' }],
    });
    return rows.map(waterLogRowToRecord);
  }

  async resolve(
    tx: SyncTx,
    userId: string,
    id: string,
    resolution: WaterLogResolution,
  ): Promise<number> {
    if (isAlreadySatisfiedDelete(resolution)) return 0;

    const where: Prisma.WaterLogWhereInput = {
      id,
      userId,
      version: resolution.expectedVersion,
      deletedAt: resolution.expectedDeleted ? { not: null } : null,
    };
    const fields: Prisma.WaterLogUpdateManyMutationInput =
      resolution.operation === 'CREATE'
        ? {
            date: resolution.data.date,
            ml: resolution.data.ml,
            source: resolution.data.source,
            loggedAt: resolution.data.loggedAt,
          }
        : resolution.operation === 'UPDATE'
          ? { ml: resolution.data.ml }
          : {};
    // DELETE sets a tombstone; CLIENT_WINS over a reviewed tombstone restores.
    const tombstone =
      resolution.operation === 'DELETE'
        ? { deletedAt: new Date(), deletedBy: userId }
        : resolution.expectedDeleted
          ? { deletedAt: null, deletedBy: null }
          : {};
    const { count } = await tx.waterLog.updateMany({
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
