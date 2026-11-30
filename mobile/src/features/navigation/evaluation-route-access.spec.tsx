import { act, render, screen } from '@testing-library/react-native';

import EvaluationRoute from '@/app/evaluation';
import {
  configureEntitlementEnforcement,
  setEntitlementAccess,
} from '@/shared/application/entitlement-access';

jest.mock('expo-router', () => ({
  Redirect: ({ href }: { href: string }) => {
    const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
    return <Text>Redirect: {href}</Text>;
  },
  Stack: { Screen: () => null },
  router: { back: jest.fn(), push: jest.fn(), replace: jest.fn() },
  useLocalSearchParams: () => ({ mode: 'update' }),
}));
jest.mock('@/features/authentication', () => ({
  useSession: () => ({ status: 'authenticated', session: { user: { id: 'user-1' } } }),
}));
jest.mock('@/features/authentication/application/access-gate', () => ({
  landingRouteFor: () => '/dashboard',
}));
jest.mock('@/features/evaluation/presentation/EvaluationWizard', () => ({
  EvaluationWizard: () => {
    const { Text } = jest.requireActual<typeof import('react-native')>('react-native');
    return <Text>Evaluation wizard</Text>;
  },
}));
jest.mock('@/features/dashboard/application/use-home-data', () => ({ loadHomeData: jest.fn() }));
jest.mock('@/features/evaluation/application/evaluation-gate.store', () => ({
  useEvaluationGate: { getState: () => ({ markDone: jest.fn() }) },
}));
jest.mock('@/features/weekly-plan/application/weekly-plan.store', () => ({
  useWeeklyPlanStore: { getState: () => ({ checkForChanges: jest.fn() }) },
}));

// ADR-P034 Amendment A (FEATURE-023 S-A): a new evaluation is a paid write.
describe('evaluation route without access', () => {
  afterEach(async () => {
    await act(async () => {
      configureEntitlementEnforcement(false);
    });
  });

  it('opens the wizard with access', async () => {
    await render(<EvaluationRoute />);
    expect(screen.getByText('Evaluation wizard')).toBeOnTheScreen();
  });

  it('offers "Activate Pro" instead of the wizard in read-only', async () => {
    configureEntitlementEnforcement(true);
    setEntitlementAccess('user-1', false);

    await render(<EvaluationRoute />);

    expect(screen.queryByText('Evaluation wizard')).toBeNull();
    expect(screen.getByTestId('subscription-access-notice')).toBeOnTheScreen();
  });
});
