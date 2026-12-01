import { fireEvent, render, screen, within } from '@testing-library/react-native';

import type { ReportAccess } from '../application/weekly-report.service';
import type { WeeklyReport } from '../domain/weekly-report';
import { PastWeeksPanel } from './PastWeeksPanel';
import { WeeklyReportCard } from './WeeklyReportCard';
import { WeeklyReportScreen } from './WeeklyReportScreen';

const mockPush = jest.fn();
const mockLoad = jest.fn(async () => undefined);
const mockMarkSeen = jest.fn(async (_week: string) => undefined);
let mockToday = '2026-11-29';
let mockState: {
  status: string;
  history: WeeklyReport[];
  current: WeeklyReport | null;
  access: ReportAccess;
  seenWeek: string | null;
};

jest.mock('expo-router', () => ({ router: { push: (...args: unknown[]) => mockPush(...args) } }));
jest.mock('@/shared/application/local-day', () => ({
  ...jest.requireActual('@/shared/application/local-day'),
  useLocalDay: (select: (s: { today: string }) => unknown) => select({ today: mockToday }),
}));
jest.mock('../application/weekly-report.store', () => {
  const actual = jest.requireActual('../application/weekly-report.store');
  const state = () => ({ ...mockState, load: mockLoad, markSeen: mockMarkSeen });
  const useWeeklyReportStore = (select: (s: ReturnType<typeof state>) => unknown) =>
    select(state());
  useWeeklyReportStore.getState = state;
  return { useWeeklyReportStore, selectReport: actual.selectReport };
});
jest.mock('@/shared/localization', () => {
  const { es } = jest.requireActual('@/shared/localization/resources/es') as {
    es: Record<string, string>;
  };
  const format = jest.requireActual('@/shared/localization/format');
  return {
    formatNumber: format.formatNumber,
    formatQuantity: format.formatQuantity,
    formatKcal: format.formatKcal,
    formatKcalQuantity: format.formatKcalQuantity,
    formatDate: format.formatDate,
    interpolate: format.interpolate,
    useLocalization: () => ({ language: 'es', t: (key: string) => es[key] ?? key }),
  };
});

const report = (over: Partial<WeeklyReport> = {}): WeeklyReport => ({
  ruleVersion: 'weekly-report@1.0.0',
  weekStart: '2026-11-23',
  status: 'final',
  score: 71,
  tone: 'good',
  meals: {
    planned: 21,
    done: 15,
    pct: 71,
    slots: [
      { slot: 'BREAKFAST', planned: 7, done: 7, pct: 100 },
      { slot: 'LUNCH', planned: 7, done: 5, pct: 71 },
      { slot: 'SNACK', planned: 0, done: 0, pct: null },
      { slot: 'DINNER', planned: 7, done: 3, pct: 43 },
    ],
  },
  workouts: {
    planned: 3,
    done: 2,
    extra: 1,
    sessions: [
      { date: '2026-11-23', sessionKey: 'session.full_body_1', focusKey: 'f', done: true },
      { date: '2026-11-25', sessionKey: 'session.full_body_2', focusKey: 'f', done: false },
      { date: '2026-11-27', sessionKey: 'session.full_body_3', focusKey: 'f', done: true },
    ],
  },
  calories: { average: 2140, target: 2000, daysInTarget: 4, loggedDays: 6 },
  weight: { changeKg: -0.4, latestKg: 81.4, targetKg: 75, remainingKg: 6.4, direction: 'toward' },
  coach: [
    {
      code: 'week.moved',
      date: '2026-11-23',
      params: { from: '2026-11-23', to: '2026-11-24' },
      ruleId: 'realtime-recalc@1.0.0 R3',
    },
    { code: 'week.updated.goal', date: '2026-11-26', ruleId: 'plan-update (ADR-P042 D3)' },
    { code: 'next.progression.keep', params: { missed: 1 }, ruleId: 'plan-progression@1.0.0' },
  ],
  ...over,
});

beforeEach(() => {
  jest.clearAllMocks();
  mockToday = '2026-11-29';
  mockState = {
    status: 'ready',
    history: [report()],
    current: null,
    access: 'allowed',
    seenWeek: null,
  };
});

describe('Semanas anteriores (ADR-P042 D7, ADR-P052 decision 1)', () => {
  it('puts "Plan vs. lo cumplido" at the end of the title row', async () => {
    await render(<PastWeeksPanel onOpen={jest.fn()} reports={[]} />);
    expect(
      within(screen.getByTestId('past-weeks-header')).getByTestId('past-weeks-subtitle'),
    ).toHaveTextContent('Plan vs. lo cumplido');
  });

  it('shows the empty state before the first week ends', async () => {
    await render(<PastWeeksPanel onOpen={jest.fn()} reports={[]} />);
    expect(screen.getByTestId('past-weeks-empty')).toBeTruthy();
  });

  it('summarises each week and opens its report', async () => {
    const onOpen = jest.fn();
    await render(<PastWeeksPanel onOpen={onOpen} reports={[report()]} />);
    expect(screen.getByText('2 de 3 entrenamientos · 71 % de las comidas')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('past-week-2026-11-23'));
    expect(onOpen).toHaveBeenCalledWith('2026-11-23');
  });

  it('leads with this week’s provisional report on Sunday', async () => {
    const current = report({ weekStart: '2026-11-30', status: 'provisional' });
    await render(<PastWeeksPanel current={current} onOpen={jest.fn()} reports={[report()]} />);
    const rows = screen.getAllByTestId(/^past-week-\d{4}-\d{2}-\d{2}$/);
    expect(rows.map((row) => row.props.testID)).toEqual([
      'past-week-2026-11-30',
      'past-week-2026-11-23',
    ]);
    expect(screen.getByTestId('past-week-2026-11-30-provisional')).toBeTruthy();
    expect(screen.queryByTestId('past-week-2026-11-23-provisional')).toBeNull();
  });
});

describe('weekly report screen (ADR-P052)', () => {
  it('shows adherence by meal slot, workouts and calories', async () => {
    await render(<WeeklyReportScreen weekStart="2026-11-23" />);
    expect(screen.getByText('Buena semana')).toBeTruthy();
    expect(screen.getByText('Comidas del plan · 71 %')).toBeTruthy();
    expect(screen.getByTestId('weekly-report-slot-BREAKFAST')).toHaveTextContent(
      'Desayuno7 de 7 · 100 %',
    );
    expect(screen.getByTestId('weekly-report-slot-SNACK')).toHaveTextContent(
      'MeriendaNo planificada',
    );
    expect(screen.getByTestId('weekly-report-session-2026-11-23-done')).toBeTruthy();
    expect(screen.getByTestId('weekly-report-session-2026-11-25-missed')).toBeTruthy();
    expect(screen.getByTestId('weekly-report-extra')).toHaveTextContent('+1 entrenamiento extra');
    expect(screen.getByTestId('weekly-report-calories')).toHaveTextContent(
      /Registraste 6 de 7 días · 4 en tu meta\./,
    );
  });

  it('compares the weight with the goal', async () => {
    await render(<WeeklyReportScreen weekStart="2026-11-23" />);
    expect(screen.getByTestId('weekly-report-direction')).toHaveTextContent(
      'Esta semana te acercaste a tu meta.',
    );
    expect(screen.getByTestId('weekly-report-remaining')).toHaveTextContent(/Te faltan 6,4/);
  });

  it('says so without enough weigh-ins', async () => {
    mockState.history = [
      report({
        weight: {
          changeKg: null,
          latestKg: null,
          targetKg: 75,
          remainingKg: null,
          direction: null,
        },
      }),
    ];
    await render(<WeeklyReportScreen weekStart="2026-11-23" />);
    expect(screen.getByTestId('weekly-report-weight')).toHaveTextContent(
      /Sin pesajes suficientes para comparar\./,
    );
    expect(screen.queryByTestId('weekly-report-direction')).toBeNull();
  });

  it('words each Coach line with its reason and keeps the rule under "¿Por qué?"', async () => {
    await render(<WeeklyReportScreen weekStart="2026-11-23" />);
    const coach = screen.getByTestId('weekly-report-coach');
    expect(coach).toHaveTextContent(
      /Moví tu entrenamiento del lunes al martes porque el lunes no se hizo/,
    );
    expect(coach).toHaveTextContent(/El jueves actualicé tu plan porque cambiaste tu meta\./);
    expect(coach).toHaveTextContent(/Te faltó 1 entrenamiento, así que la carga se mantiene/);
    // No rule id until asked.
    expect(coach).not.toHaveTextContent(/plan-progression@1\.0\.0/);
    const why = 'weekly-report-line-next.progression.keep-why';
    await fireEvent.press(screen.getByTestId(why));
    expect(screen.getByTestId('weekly-report-line-next.progression.keep-rule')).toHaveTextContent(
      'Regla: plan-progression@1.0.0',
    );
    expect(screen.getByTestId(why).props.accessibilityState).toMatchObject({ expanded: true });
    await fireEvent.press(screen.getByTestId(why));
    expect(screen.queryByTestId('weekly-report-line-next.progression.keep-rule')).toBeNull();
  });

  it('words a session the Coach moved before it was done, and spaces its rule', async () => {
    mockState.history = [
      report({
        coach: [
          {
            code: 'week.movedPending',
            date: '2026-11-23',
            params: { from: '2026-11-23', to: '2026-11-29' },
            ruleId: 'realtime-recalc@1.0.0 R3',
          },
        ],
      }),
    ];
    await render(<WeeklyReportScreen weekStart="2026-11-23" />);
    expect(screen.getByTestId('weekly-report-coach')).toHaveTextContent(
      /Moví tu entrenamiento del lunes al domingo porque el lunes no se hizo\./,
    );
    await fireEvent.press(
      screen.getByTestId('weekly-report-line-week.movedPending-2026-11-23-why'),
    );
    const rule = screen.getByTestId('weekly-report-line-week.movedPending-2026-11-23-rule');
    expect(rule).toHaveTextContent('Regla: realtime-recalc@1.0.0 R3');
    const margins = [rule.props.style].flat(3) as ({ marginBottom?: number } | undefined)[];
    expect(margins.some((style) => (style?.marginBottom ?? 0) > 0)).toBe(true);
  });

  it('says "Sin ajustes." for a section with no adjustment', async () => {
    mockState.history = [report({ coach: [] })];
    await render(<WeeklyReportScreen weekStart="2026-11-23" />);
    expect(screen.getAllByText('Sin ajustes.')).toHaveLength(2);
  });

  it('marks this week’s Sunday report as provisional', async () => {
    mockState.current = report({ weekStart: '2026-11-30', status: 'provisional' });
    await render(<WeeklyReportScreen weekStart="2026-11-30" />);
    expect(screen.getByTestId('weekly-report-provisional')).toHaveTextContent(
      'Provisional: se cierra a la medianoche del domingo.',
    );
  });

  it('in read-only keeps the report readable with one "Activar Pro"', async () => {
    mockState.access = 'denied';
    await render(<WeeklyReportScreen weekStart="2026-11-23" />);
    expect(screen.getByTestId('weekly-report-2026-11-23')).toBeTruthy();
    expect(screen.getByTestId('weekly-report-locked')).toHaveTextContent(
      /Los reportes nuevos son parte de Pro/,
    );
    await fireEvent.press(screen.getByTestId('weekly-report-activate-pro'));
    expect(mockPush).toHaveBeenCalledWith('/subscription');
  });

  it('says a missing week is not available, and loads the reports when opened cold', async () => {
    mockState = { status: 'idle', history: [], current: null, access: 'allowed', seenWeek: null };
    await render(<WeeklyReportScreen weekStart="2026-11-23" />);
    expect(mockLoad).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('weekly-report-unavailable')).toBeNull();
    mockState.status = 'ready';
    await screen.rerender(<WeeklyReportScreen weekStart="2026-11-23" />);
    expect(screen.getByTestId('weekly-report-unavailable')).toHaveTextContent(
      'Este reporte no está disponible.',
    );
    expect(mockMarkSeen).not.toHaveBeenCalled();
  });

  it('records the shown week, so the Inicio card stops offering it', async () => {
    await render(<WeeklyReportScreen weekStart="2026-11-23" />);
    expect(mockMarkSeen).toHaveBeenCalledWith('2026-11-23');
  });
});

describe('Inicio weekly report card (ADR-P052 slice 2)', () => {
  it('on Sunday offers this week’s report and opens it', async () => {
    mockState.current = report({ weekStart: '2026-11-23', status: 'provisional' });
    await render(<WeeklyReportCard />);
    expect(screen.getByTestId('home-weekly-report')).toHaveTextContent(
      /Tu reporte semanal está listo/,
    );
    await fireEvent.press(screen.getByTestId('home-weekly-report-open'));
    expect(mockPush).toHaveBeenCalledWith({
      pathname: '/weekly-report',
      params: { week: '2026-11-23' },
    });
  });

  it('is gone once that week was opened, and on Wednesday', async () => {
    mockState.current = report({ weekStart: '2026-11-23', status: 'provisional' });
    mockState.seenWeek = '2026-11-23';
    await render(<WeeklyReportCard />);
    expect(screen.queryByTestId('home-weekly-report')).toBeNull();
    mockState.seenWeek = null;
    mockToday = '2026-12-02';
    await screen.rerender(<WeeklyReportCard />);
    expect(screen.queryByTestId('home-weekly-report')).toBeNull();
  });

  it('in read-only, on Sunday, is one "Activar Pro"', async () => {
    mockState.access = 'denied';
    await render(<WeeklyReportCard />);
    expect(screen.getByTestId('home-weekly-report')).toHaveTextContent(
      /Los reportes semanales son parte de Pro\./,
    );
    await fireEvent.press(screen.getByTestId('home-weekly-report-pro'));
    expect(mockPush).toHaveBeenCalledWith('/subscription');
  });
});
