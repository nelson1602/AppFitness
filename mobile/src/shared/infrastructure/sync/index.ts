export { computeBackoffMs, computeNextRetryAt } from './backoff';
export {
  countByStatus,
  earliestRetryAt,
  enqueue,
  findParkedOperation,
  hasPendingOpFor,
  listParkedEntityIds,
  listUnsynced,
  markActionRequired,
  markApplied,
  markConflict,
  markFailed,
  markInFlight,
  returnInFlightToPending,
  peekReady,
  removeParkedOperation,
  removeRejected,
  readQueuePayload,
  requeueAtEnd,
  retargetQueuedWrite,
  rewriteQueuedPayload,
} from './sync-queue';
export type { UnsyncedRecord } from './sync-queue';
export {
  findOwnedConflict,
  listPendingConflicts,
  listUnsettledConflicts,
  recordConflict,
  resolveConflict,
} from './sync-conflicts';
/**
 * ADR-P030 C-4 — the local resolution service. Surfaces use these entry
 * points; the outbox transitions in `sync-conflicts.ts` are internal to it.
 */
export {
  autoResolveAccountAuthoritative,
  chooseConflictResolution,
  isDeletedSnapshot,
  listConflictsForReview,
  reconcileConflictStatuses,
  settlePendingResolutions,
  takeAccountValueNotice,
  type AutoResolveReport,
  type ChoiceResult,
  type ConflictBlocker,
  type ConflictResolutionDeps,
  type LocalConflictView,
  type ReconcileReport,
  type SettlementEvent,
  type SettlementEventOutcome,
  type SettlementOutcome,
  type SettlementReport,
} from './conflict-resolution';
export {
  buildConflictReview,
  SUPPORTED_PRESENTER_ENTITY_TYPES,
  type ConflictFieldComparison,
  type ConflictFieldKind,
  type ConflictFieldValue,
  type ConflictReview,
  type ConflictReviewModel,
  type PresenterRefusal,
  type SettlementCondition,
} from './conflict-presenter';
export { getCursor, setCursor } from './sync-state';
export { notifyEnqueued, onEnqueued } from './sync-events';
export {
  allAppliers,
  allPrePushHooks,
  getApplier,
  registerApplier,
  registerPrePushHook,
  type EntityApplier,
  type PrePushHook,
} from './appliers';
export {
  runSync,
  SYNC_ERROR_CODES,
  UNREADABLE_PAYLOAD,
  type SyncDeps,
  type SyncOutcome,
  type SyncReport,
} from './sync-worker';
export {
  createSyncTransport,
  RESOLVE_OUTCOMES,
  SyncHttpError,
  type AuthoritativeRow,
  type ConflictResolutionChoice,
  type ListConflictsResponse,
  type ResolveConflictOutcome,
  type ResolveConflictRequest,
  type ResolveOutcomeCode,
  type SyncTransport,
} from './sync-transport';
export type { EnqueueInput, RecordConflictInput, ServerOperationOutcome } from './types';
