import { create } from 'zustand';

import {
  bindStoreToSession,
  isSessionCurrent,
  requireSessionSnapshot,
  type SessionSnapshot,
} from '@/features/authentication';
import { isDatabaseUnsupportedOnWebError } from '@/shared/infrastructure/database/web-unsupported';
import { logError } from '@/shared/infrastructure/logging';

import type { WeeklyReport } from '../domain/weekly-report';
import { loadWeeklyReports, reportAccessFor, type ReportAccess } from './weekly-report.service';

export type WeeklyReportStatus = 'idle' | 'loading' | 'ready' | 'error' | 'web-unavailable';

export interface WeeklyReportState {
  status: WeeklyReportStatus;
  /** Ended weeks, newest first ("Semanas anteriores"). */
  history: WeeklyReport[];
  /** This week's provisional report on Sunday, with Pro. */
  current: WeeklyReport | null;
  access: ReportAccess;
  load: (now?: Date) => Promise<void>;
}

const INITIAL = {
  status: 'idle' as WeeklyReportStatus,
  history: [] as WeeklyReport[],
  current: null,
  access: 'unknown' as ReportAccess,
};

export const useWeeklyReportStore = create<WeeklyReportState>((set, get) => ({
  ...INITIAL,

  load: async (now = new Date()) => {
    let owner: SessionSnapshot | null = null;
    if (get().status === 'idle') set({ status: 'loading' });
    try {
      owner = requireSessionSnapshot();
      const access = reportAccessFor(owner.userId);
      const { history, current } = await loadWeeklyReports(owner.userId, access, now);
      if (!isSessionCurrent(owner)) return;
      set({ status: 'ready', history, current, access });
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
}));

/** A report by week: this week's provisional one or an ended week's. */
export function selectReport(state: WeeklyReportState, weekStart: string): WeeklyReport | null {
  if (state.current?.weekStart === weekStart) return state.current;
  return state.history.find((report) => report.weekStart === weekStart) ?? null;
}

// Reports belong to one account; a session change drops them.
bindStoreToSession(() => useWeeklyReportStore.setState(INITIAL));
