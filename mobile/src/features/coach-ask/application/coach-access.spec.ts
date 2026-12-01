import { coachAccessOf } from './coach-access';

// ADR-P053 decision 4: read-only keeps the questions visible but disabled.
describe('Coach access (ADR-P034 Amendment A)', () => {
  it('maps the entitlement boundary', () => {
    expect(coachAccessOf({ mode: 'unregulated', userId: null }, 'u1')).toBe('allowed');
    expect(coachAccessOf({ mode: 'checking', userId: 'u1' }, 'u1')).toBe('unknown');
    expect(coachAccessOf({ mode: 'active', userId: 'u1' }, 'u1')).toBe('allowed');
    expect(coachAccessOf({ mode: 'read-only', userId: 'u1' }, 'u1')).toBe('locked');
    expect(coachAccessOf({ mode: 'active', userId: 'u2' }, 'u1')).toBe('unknown');
    expect(coachAccessOf({ mode: 'active', userId: 'u1' }, null)).toBe('unknown');
  });
});
