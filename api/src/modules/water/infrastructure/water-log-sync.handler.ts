import { Injectable } from '@nestjs/common';

import {
  type ApplyOutcome,
  type EntitySyncHandler,
  type OwnedRowSnapshot,
  parseConflictPayload,
  type PulledChange,
  type ResolutionMutationInput,
  type ServerEntityState,
  type SyncOperationInput,
  type SyncTx,
} from '../../sync/domain/sync.types';
import {
  parseWaterLogCreate,
  parseWaterLogUpdate,
} from '../domain/water-log-payload';
import { WaterLogRepositoryPort } from '../domain/water-log.repository';
import { WATER_LOG_ENTITY_TYPE } from '../domain/water-log.types';
import { waterLogToWire } from './water-log.mapper';

/**
 * `water_logs` sync handler (ADR-P048 amendment 3). Owner-scoped wellness
 * data, no parent entity (so never `DEPENDENCY_NOT_READY`), nothing to
 * redact. The paid-write guard sits on `POST /sync/push` itself, so a
 * read-only account keeps pulling its water and cannot write it.
 *
 * Every read and write runs on the operation's transaction, and the version
 * is re-asserted in the write predicate (ADR-P030 C-2): `0` affected rows is a
 * late race the pipeline turns into an ordinary conflict.
 */
@Injectable()
export class WaterLogSyncHandler implements EntitySyncHandler {
  readonly entityType = WATER_LOG_ENTITY_TYPE;

  constructor(private readonly repo: WaterLogRepositoryPort) {}

  async getServerState(
    userId: string,
    entityId: string,
    tx: SyncTx,
  ): Promise<ServerEntityState | null> {
    const record = await this.repo.findOwned(tx, userId, entityId);
    return record
      ? { version: record.version, snapshot: waterLogToWire(record) }
      : null;
  }

  async apply(
    userId: string,
    op: SyncOperationInput,
    tx: SyncTx,
  ): Promise<ApplyOutcome> {
    let affected: number;
    switch (op.operation) {
      case 'CREATE':
        affected = await this.repo.create(
          tx,
          userId,
          op.entityId,
          parseWaterLogCreate(op.payload),
        );
        break;
      case 'UPDATE':
        affected = await this.repo.update(
          tx,
          userId,
          op.entityId,
          parseWaterLogUpdate(op.payload),
          op.baseVersion,
        );
        break;
      case 'DELETE':
        affected = await this.repo.softDelete(
          tx,
          userId,
          op.entityId,
          op.baseVersion,
        );
        break;
    }
    return affected === 0 ? { status: 'STALE' } : { status: 'APPLIED' };
  }

  async pullChanges(
    userId: string,
    sinceSeq: number,
    limit: number,
  ): Promise<PulledChange[]> {
    const records = await this.repo.changedSince(userId, sinceSeq, limit);
    return records.map((record) => ({
      entityType: this.entityType,
      entityId: record.id,
      syncSeq: record.syncSeq,
      deleted: record.deletedAt !== null,
      data: waterLogToWire(record),
    }));
  }

  async readCurrentOwnedRow(
    userId: string,
    entityId: string,
    tx: SyncTx,
  ): Promise<OwnedRowSnapshot | null> {
    const record = await this.repo.findOwned(tx, userId, entityId);
    return record
      ? {
          row: waterLogToWire(record),
          version: record.version,
          deleted: record.deletedAt !== null,
        }
      : null;
  }

  resolveConflictMutation(
    userId: string,
    entityId: string,
    input: ResolutionMutationInput,
    tx: SyncTx,
  ): Promise<number> {
    const common = {
      expectedVersion: input.expectedServerVersion,
      expectedDeleted: input.expectedDeleted,
      resolvedBy: userId,
    } as const;
    switch (input.operation) {
      case 'CREATE':
        return this.repo.resolve(tx, userId, entityId, {
          ...common,
          operation: 'CREATE',
          data: parseConflictPayload(() => parseWaterLogCreate(input.payload)),
        });
      case 'UPDATE':
        return this.repo.resolve(tx, userId, entityId, {
          ...common,
          operation: 'UPDATE',
          data: parseConflictPayload(() => parseWaterLogUpdate(input.payload)),
        });
      case 'DELETE':
        return this.repo.resolve(tx, userId, entityId, {
          ...common,
          operation: 'DELETE',
        });
    }
  }
}
