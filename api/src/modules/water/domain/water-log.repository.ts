import type { SyncTx } from '../../sync/domain/sync.types';
import type {
  WaterLogCreateInput,
  WaterLogUpdateInput,
} from './water-log-payload';
import type { WaterLogRecord } from './water-log.types';

/**
 * A conflict resolution for one water log (ADR-P030 §Decision 3), same shape
 * as the progress entities: owner + reviewed version + reviewed tombstone.
 */
export type WaterLogResolution = {
  expectedVersion: number;
  expectedDeleted: boolean;
  resolvedBy: string;
} & (
  | { operation: 'CREATE'; data: WaterLogCreateInput }
  | { operation: 'UPDATE'; data: WaterLogUpdateInput }
  | { operation: 'DELETE' }
);

/**
 * Persistence port for `water_logs` (ADR-P048 amendment 3), on the ADR-P030
 * C-2 contract: every sync-path method takes the operation's transaction, and
 * every mutation of an existing row carries owner + expected version + the
 * tombstone state in the write itself and returns the affected-row count.
 * The REST endpoints use the same methods, inside their own transaction.
 */
export abstract class WaterLogRepositoryPort {
  abstract findOwned(
    tx: SyncTx,
    userId: string,
    id: string,
  ): Promise<WaterLogRecord | null>;

  abstract create(
    tx: SyncTx,
    userId: string,
    id: string,
    data: WaterLogCreateInput,
  ): Promise<number>;

  abstract update(
    tx: SyncTx,
    userId: string,
    id: string,
    data: WaterLogUpdateInput,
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
  ): Promise<WaterLogRecord[]>;

  /** Active rows in `[from, to]` (calendar dates, inclusive), oldest first. */
  abstract listActive(
    userId: string,
    from: Date,
    to: Date,
  ): Promise<WaterLogRecord[]>;

  abstract resolve(
    tx: SyncTx,
    userId: string,
    id: string,
    resolution: WaterLogResolution,
  ): Promise<number>;
}
