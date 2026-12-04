import type { SyncTx } from '../../sync/domain/sync.types';
import type {
  MealDayChoiceCreateInput,
  MealDayChoiceUpdateInput,
} from './meal-day-choice-payload';
import type { MealDayChoiceRecord } from './meal-day-choice.types';

/**
 * A conflict resolution for one meal day choice (ADR-P030 §Decision 3), same
 * shape as the other synced entities: owner + reviewed version + reviewed
 * tombstone.
 */
export type MealDayChoiceResolution = {
  expectedVersion: number;
  expectedDeleted: boolean;
  resolvedBy: string;
} & (
  | { operation: 'CREATE'; data: MealDayChoiceCreateInput }
  | { operation: 'UPDATE'; data: MealDayChoiceUpdateInput }
  | { operation: 'DELETE' }
);

/**
 * Persistence port for `meal_day_choices` (FEATURE-032), on the ADR-P030 C-2
 * contract: every sync-path method takes the operation's transaction, and
 * every mutation of an existing row carries owner + expected version + the
 * tombstone state in the write itself and returns the affected-row count.
 * The REST endpoints use the same methods, inside their own transaction.
 */
export abstract class MealDayChoiceRepositoryPort {
  abstract findOwned(
    tx: SyncTx,
    userId: string,
    id: string,
  ): Promise<MealDayChoiceRecord | null>;

  abstract create(
    tx: SyncTx,
    userId: string,
    id: string,
    data: MealDayChoiceCreateInput,
  ): Promise<number>;

  abstract update(
    tx: SyncTx,
    userId: string,
    id: string,
    data: MealDayChoiceUpdateInput,
    expectedVersion: number,
  ): Promise<number>;

  abstract softDelete(
    tx: SyncTx,
    userId: string,
    id: string,
    expectedVersion: number,
  ): Promise<number>;

  abstract changedSince(
    userId: string,
    sinceSeq: number,
    limit: number,
  ): Promise<MealDayChoiceRecord[]>;

  /** Active rows in `[from, to]` (calendar dates, inclusive), by day and meal. */
  abstract listActive(
    userId: string,
    from: Date,
    to: Date,
  ): Promise<MealDayChoiceRecord[]>;

  abstract resolve(
    tx: SyncTx,
    userId: string,
    id: string,
    resolution: MealDayChoiceResolution,
  ): Promise<number>;
}
