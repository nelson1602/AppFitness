import { create } from 'zustand';

import { registerWeightFollow } from './weight-follow';

/**
 * BUG-062: the evaluation follows the latest weigh-in. Real zustand stores
 * stand in for the dashboard and Progress stores, so the subscriptions run
 * exactly as they do in the app; only `refresh` and `load` are spies.
 */
interface Weight {
  date: string;
  weightKg: number;
}
interface ProgressDouble {
  status: string;
  bodyWeights: Weight[];
  load: jest.Mock;
}
interface DashboardDouble {
  data: {
    assessment: { engineInput: { subject: { weightKg: number } } } | null;
    sync: { lastSyncedAt: string | null };
  } | null;
  refresh: jest.Mock;
}

const mockProgress = create<ProgressDouble>(() => ({
  status: 'ready',
  bodyWeights: [],
  load: jest.fn(),
}));
const mockDashboard = create<DashboardDouble>(() => ({ data: null, refresh: jest.fn() }));
let mockSession: object | null = { user: { id: 'u1' } };

jest.mock('@/features/authentication', () => ({ getSession: () => mockSession }));
jest.mock('@/features/progress/application/progress.store', () => ({
  get useProgressStore() {
    return mockProgress;
  },
}));
jest.mock('./dashboard.store', () => ({
  get useDashboardStore() {
    return mockDashboard;
  },
}));

function assessedAt(weightKg: number, lastSyncedAt: string | null = null) {
  return { assessment: { engineInput: { subject: { weightKg } } }, sync: { lastSyncedAt } };
}

let stop: () => void;
beforeEach(() => {
  mockSession = { user: { id: 'u1' } };
  mockProgress.setState({
    status: 'ready',
    bodyWeights: [{ date: '2026-12-01', weightKg: 82 }],
    load: jest.fn(),
  });
  mockDashboard.setState({ data: assessedAt(82), refresh: jest.fn() });
  stop = registerWeightFollow();
});
afterEach(() => stop());

describe('registerWeightFollow (BUG-062)', () => {
  it('re-runs the assessment when a new weigh-in lands', () => {
    mockProgress.setState({ bodyWeights: [{ date: '2026-12-15', weightKg: 76 }] });

    expect(mockDashboard.getState().refresh).toHaveBeenCalledTimes(1);
  });

  it('does nothing when the assessment already used that weight', () => {
    mockDashboard.setState({ data: assessedAt(76) });
    mockProgress.setState({ bodyWeights: [{ date: '2026-12-15', weightKg: 76 }] });

    expect(mockDashboard.getState().refresh).not.toHaveBeenCalled();
  });

  it('does nothing when the latest weigh-in did not change', () => {
    mockProgress.setState({ status: 'saving' });
    mockProgress.setState({ bodyWeights: [{ date: '2026-12-01', weightKg: 82 }] });

    expect(mockDashboard.getState().refresh).not.toHaveBeenCalled();
  });

  it('does nothing before the first assessment or while signed out', () => {
    mockDashboard.setState({ data: null });
    mockProgress.setState({ bodyWeights: [{ date: '2026-12-15', weightKg: 76 }] });
    mockDashboard.setState({ data: assessedAt(82) });
    mockSession = null;
    mockProgress.setState({ bodyWeights: [{ date: '2026-12-16', weightKg: 75 }] });

    expect(mockDashboard.getState().refresh).not.toHaveBeenCalled();
  });

  it('re-reads the weigh-ins after each successful sync, once', () => {
    mockDashboard.setState({ data: assessedAt(82, '2026-12-15T10:00:00.000Z') });
    mockDashboard.setState({ data: assessedAt(82, '2026-12-15T10:00:00.000Z') });
    // A plain refresh clears the timestamp; that is not a sync.
    mockDashboard.setState({ data: assessedAt(82, null) });

    expect(mockProgress.getState().load).toHaveBeenCalledTimes(1);
  });

  it('does not load the weigh-ins after a sync before they were ever loaded', () => {
    mockProgress.setState({ status: 'idle' });
    mockDashboard.setState({ data: assessedAt(82, '2026-12-15T10:00:00.000Z') });

    expect(mockProgress.getState().load).not.toHaveBeenCalled();
  });

  it('stops following once unregistered', () => {
    stop();
    mockProgress.setState({ bodyWeights: [{ date: '2026-12-15', weightKg: 76 }] });

    expect(mockDashboard.getState().refresh).not.toHaveBeenCalled();
    stop = () => undefined;
  });
});
