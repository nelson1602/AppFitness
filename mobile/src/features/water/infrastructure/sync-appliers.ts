import { registerApplier } from '@/shared/infrastructure/sync';

import {
  applyServerWaterLog,
  markWaterLogConflict,
  WATER_LOG_ENTITY,
} from './water-log.repository';

let registered = false;

/**
 * Pull-side applier for `water_logs` (ADR-P048 amendment 3): how a new phone
 * or a reinstall gets every drink back. Registered once by the app root.
 */
export function registerWaterSyncAppliers(): void {
  if (registered) return;
  registered = true;

  registerApplier({
    entityType: WATER_LOG_ENTITY,
    applyServerChange: ({ data, deleted, tx }) => applyServerWaterLog(data, deleted, tx),
    markConflict: markWaterLogConflict,
  });
}
