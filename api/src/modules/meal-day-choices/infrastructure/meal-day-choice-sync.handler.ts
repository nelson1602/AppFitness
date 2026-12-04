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
  type MealDayChoiceCreateInput,
  parseMealDayChoiceCreate,
  parseMealDayChoiceUpdate,
} from '../domain/meal-day-choice-payload';
import { MealDayChoiceRepositoryPort } from '../domain/meal-day-choice.repository';
import {
  MEAL_DAY_CHOICE_ENTITY_TYPE,
  mealDayChoiceIdFor,
} from '../domain/meal-day-choice.types';
import { mealDayChoiceToWire } from './meal-day-choice.mapper';

/**
 * `meal_day_choices` sync handler (FEATURE-032): "Omitir" and "Cambia este
 * plato", one row per day and meal. Owner-scoped wellness data, no parent
 * entity (so never `DEPENDENCY_NOT_READY`), nothing to redact. The paid-write
 * guard sits on `POST /sync/push` itself, so a read-only account keeps pulling
 * its choices and cannot write them.
 *
 * The id is deterministic (user, day, meal): a CREATE under any other id is
 * rejected, so one meal never has two rows. A CREATE that finds the same
 * choice already there (another phone, or a retry) is already satisfied; a
 * different choice is an ordinary conflict for the person to review.
 *
 * Every read and write runs on the operation's transaction, and the version
 * is re-asserted in the write predicate (ADR-P030 C-2): `0` affected rows is a
 * late race the pipeline turns into an ordinary conflict.
 */
@Injectable()
export class MealDayChoiceSyncHandler implements EntitySyncHandler {
  readonly entityType = MEAL_DAY_CHOICE_ENTITY_TYPE;

  constructor(private readonly repo: MealDayChoiceRepositoryPort) {}

  async getServerState(
    userId: string,
    entityId: string,
    tx: SyncTx,
  ): Promise<ServerEntityState | null> {
    const record = await this.repo.findOwned(tx, userId, entityId);
    return record
      ? { version: record.version, snapshot: mealDayChoiceToWire(record) }
      : null;
  }

  isEquivalentCreate(
    serverState: ServerEntityState,
    op: SyncOperationInput,
  ): boolean {
    try {
      const wanted = parseMealDayChoiceCreate(op.payload);
      const { snapshot } = serverState;
      return (
        snapshot.deleted_at === null &&
        snapshot.date === wanted.date.toISOString().slice(0, 10) &&
        snapshot.slot === wanted.slot &&
        snapshot.skipped === wanted.skipped &&
        snapshot.swap_dish_id === wanted.swapDishId
      );
    } catch {
      return false;
    }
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
          parseOwnCreate(userId, op.entityId, op.payload),
        );
        break;
      case 'UPDATE':
        affected = await this.repo.update(
          tx,
          userId,
          op.entityId,
          parseMealDayChoiceUpdate(op.payload),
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
      data: mealDayChoiceToWire(record),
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
          row: mealDayChoiceToWire(record),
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
          data: parseConflictPayload(() =>
            parseOwnCreate(userId, entityId, input.payload),
          ),
        });
      case 'UPDATE':
        return this.repo.resolve(tx, userId, entityId, {
          ...common,
          operation: 'UPDATE',
          data: parseConflictPayload(() =>
            parseMealDayChoiceUpdate(input.payload),
          ),
        });
      case 'DELETE':
        return this.repo.resolve(tx, userId, entityId, {
          ...common,
          operation: 'DELETE',
        });
    }
  }
}

/** A CREATE whose id is the one its day and meal must have. */
export function parseOwnCreate(
  userId: string,
  entityId: string,
  payload: Record<string, unknown>,
): MealDayChoiceCreateInput {
  const data = parseMealDayChoiceCreate(payload);
  const expected = mealDayChoiceIdFor(
    userId,
    data.date.toISOString().slice(0, 10),
    data.slot,
  );
  if (entityId !== expected) {
    throw new Error('id must be the meal day choice id for that day and meal');
  }
  return data;
}
