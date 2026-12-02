import { create } from 'zustand';

import {
  bindStoreToSession,
  isSessionCurrent,
  requireSessionSnapshot,
  type SessionSnapshot,
} from '@/features/authentication';
import { subscribeEntitlementAccess } from '@/shared/application/entitlement-access';
import { isDatabaseUnsupportedOnWebError } from '@/shared/infrastructure/database/web-unsupported';
import { logError } from '@/shared/infrastructure/logging';

import type { WeeklyReport } from '../domain/weekly-report';
import { getSeenReportWeek, markReportWeekSeen } from '../infrastructure/report-seen.repository';
import { loadWeeklyReports, reportAccessFor, type ReportAccess } from './weekly-report.service';

export type WeeklyReportStatus = 'idle' | 'loading' | 'ready' | 'error' | 'web-unavailable';

export interface WeeklyReportState {
  status: WeeklyReportStatus;
  /** Ended weeks, newest first ("Semanas anteriores"). */
  history: WeeklyReport[];
  /** This week's provisional report on Sunday, with Pro. */
  current: WeeklyReport | null;
  access: ReportAccess;
  /** The last week whose report was opened (the Inicio card stops offering it). */
  seenWeek: string | null;
  load: (now?: Date) => Promise<void>;
  /** The person opened this week's report. */
  markSeen: (weekStart: string) => Promise<void>;
}

const INITIAL = {
  status: 'idle' as WeeklyReportStatus,
  history: [] as WeeklyReport[],
  current: null,
  access: 'unknown' as ReportAccess,
  seenWeek: null,
};

export const useWeeklyReportStore = create<WeeklyReportState>((set, get) => ({
  ...INITIAL,

  load: async (now = new Date()) => {
    let owner: SessionSnapshot | null = null;
    if (get().status === 'idle') set({ status: 'loading' });
    try {
      owner = requireSessionSnapshot();
      const access = reportAccessFor(owner.userId);
      const [{ history, current }, seenWeek] = await Promise.all([
        loadWeeklyReports(owner.userId, access, now),
        getSeenReportWeek(owner.userId),
      ]);
      if (!isSessionCurrent(owner)) return;
      set({ status: 'ready', history, current, access, seenWeek });
    } catch (error) {
      if (owner && !isSessionCurrent(owner)) return;
      if (isDatabaseUnsupportedOnWebError(error)) {
        set({ ...INITIAL, status: 'web-unavailable' });
        return;
      }
      logError('weeklyReport.load', error);
      set({ status: 'error' });
    }
  },

  markSeen: async (weekStart) => {
    const seen = get().seenWeek;
    if (seen !== null && seen >= weekStart) return;
    // The card hides at once; the write follows.
    set({ seenWeek: weekStart });
    try {
      const owner = requireSessionSnapshot();
      const stored = await markReportWeekSeen(owner.userId, weekStart);
      if (isSessionCurrent(owner)) set({ seenWeek: stored });
    } catch (error) {
      if (!isDatabaseUnsupportedOnWebError(error)) logError('weeklyReport.markSeen', error);
    }
  },
}));

/** A report by week: this week's provisional one or an ended week's. */
export function selectReport(state: WeeklyReportState, weekStart: string): WeeklyReport | null {
  if (state.current?.weekStart === weekStart) return state.current;
  return state.history.find((report) => report.weekStart === weekStart) ?? null;
}

// Reports belong to one account; a session change drops them.
bindStoreToSession(() => useWeeklyReportStore.setState(INITIAL));

// Pro access resolves after launch (ADR-P034 S-4): once loaded, the reports
// follow it, so read-only's "Activar Pro" (and, with access, freezing and the
// Sunday report) never wait for the next screen focus (emulator, 2026-12-01).
subscribeEntitlementAccess(() => {
  if (useWeeklyReportStore.getState().status !== 'idle') {
    void useWeeklyReportStore.getState().load();
  }
});
