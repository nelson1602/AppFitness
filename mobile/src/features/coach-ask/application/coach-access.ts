import { useSession } from '@/features/authentication';
import type { EntitlementAccessSnapshot } from '@/shared/application/entitlement-access';
import { useEntitlementAccess } from '@/shared/application/use-entitlement-access';

/**
 * Pro access for "Pregúntale al Coach" (ADR-P034 Amendment A, ADR-P053
 * decision 4): allowed; locked (read-only: visible but disabled, one
 * "Activar Pro"); or unknown while the provider is being read (disabled, no
 * call to action yet).
 */
export type CoachAccess = 'allowed' | 'locked' | 'unknown';

export function coachAccessOf(
  access: EntitlementAccessSnapshot,
  userId: string | null,
): CoachAccess {
  if (access.mode === 'unregulated') return 'allowed';
  if (access.mode === 'checking' || userId === null || access.userId !== userId) return 'unknown';
  return access.mode === 'active' ? 'allowed' : 'locked';
}

export function useCoachAccess(): CoachAccess {
  const access = useEntitlementAccess();
  const { session } = useSession();
  return coachAccessOf(access, session?.user.id ?? null);
}
