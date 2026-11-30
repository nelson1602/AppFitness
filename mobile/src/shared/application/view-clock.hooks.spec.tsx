import { act, renderHook } from '@testing-library/react-native';

import { configureEntitlementEnforcement, setEntitlementAccess } from './entitlement-access';
import { useLocalDay } from './local-day';
import { useIsReadOnly, useViewDay } from './view-clock';

const A = '00000000-0000-4000-8000-00000000aaaa';

// ADR-P034 Amendment A item 3: views read the frozen day reactively.
describe('read-only view clock hooks', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: new Date('2027-01-20T15:00:00.000Z') });
  });

  afterEach(() => {
    configureEntitlementEnforcement(false);
    jest.useRealTimers();
  });

  it('gives the frozen local day to views, and follows access changes', async () => {
    useLocalDay.setState({ today: '2027-01-20' });
    configureEntitlementEnforcement(true);
    setEntitlementAccess(A, true);
    const { result } = await renderHook(() => ({
      day: useViewDay(),
      readOnly: useIsReadOnly(),
    }));
    expect(result.current).toEqual({ day: '2027-01-20', readOnly: false });

    await act(async () => setEntitlementAccess(A, false, '2027-01-05T12:00:00'));
    expect(result.current).toEqual({ day: '2027-01-05', readOnly: true });

    await act(async () => setEntitlementAccess(A, true));
    expect(result.current).toEqual({ day: '2027-01-20', readOnly: false });
  });
});
