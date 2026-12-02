import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { PaywallConfig } from '../api/types';
import { es } from '../i18n/es';
import { countCalls, mockFetch } from '../test/fetchMock';
import { PaywallSettings, wouldEnforce } from './PaywallSettings';

type FetchCall = [input: RequestInfo | URL, init?: RequestInit];

/** Parsed JSON body of the PATCH call (the GET has none). */
function patchBody(calls: FetchCall[]): unknown {
  const body = calls.find(([, init]) => init?.method === 'PATCH')?.[1]?.body;
  return typeof body === 'string' ? (JSON.parse(body) as unknown) : undefined;
}

const off: PaywallConfig = {
  value: null,
  environment: null,
  enforced: false,
  source: 'default',
  activatedAt: null,
};

const t = es.config.paywall;

// ADR-P034 Amendment A item 13.
describe('PaywallSettings', () => {
  it('shows the effective state, where it comes from, and that it never ran', async () => {
    mockFetch({ 'GET config/paywall': { body: off } });
    render(<PaywallSettings />);

    expect(await screen.findByTestId('paywall-effective')).toHaveTextContent(
      t.effective(false),
    );
    expect(screen.getByText(t.sources.default)).toBeInTheDocument();
    expect(screen.getByText(t.neverActivated)).toBeInTheDocument();
    expect(screen.getByLabelText(t.options.environment(null))).toBeChecked();
  });

  it('turning it on for the first time warns that existing trials start today', async () => {
    const user = userEvent.setup();
    const saved: PaywallConfig = {
      ...off,
      value: 'on',
      enforced: true,
      source: 'backoffice',
      activatedAt: '2027-02-01T09:00:00.000Z',
    };
    const fetchMock = mockFetch({
      'GET config/paywall': { body: off },
      'PATCH config/paywall': { body: saved },
    });
    render(<PaywallSettings />);

    await user.click(await screen.findByLabelText(t.options.on));
    await user.click(screen.getByRole('button', { name: t.save }));
    const dialog = screen.getByRole('dialog', { name: t.confirmTitle });
    expect(dialog).toHaveTextContent(t.willBeOn);
    expect(dialog).toHaveTextContent(t.firstActivation);
    await user.click(within(dialog).getByRole('button', { name: t.confirm }));

    expect(await screen.findByRole('status')).toHaveTextContent(t.saved(true));
    expect(patchBody(fetchMock.mock.calls)).toEqual({
      enforcement: 'on',
    });
  });

  it('turning it on again says trials keep counting from the first activation', async () => {
    const user = userEvent.setup();
    const wasOn: PaywallConfig = {
      ...off,
      value: 'off',
      source: 'backoffice',
      activatedAt: '2027-01-10T08:00:00.000Z',
    };
    mockFetch({ 'GET config/paywall': { body: wasOn } });
    render(<PaywallSettings />);

    await user.click(await screen.findByLabelText(t.options.on));
    await user.click(screen.getByRole('button', { name: t.save }));
    const dialog = screen.getByRole('dialog', { name: t.confirmTitle });
    expect(dialog).not.toHaveTextContent(t.firstActivation);
    expect(dialog).toHaveTextContent(/no se reinician/);
  });

  it('"follow the server" sends null, on purpose', async () => {
    const user = userEvent.setup();
    const setHere: PaywallConfig = {
      ...off,
      value: 'off',
      environment: 'on',
      source: 'backoffice',
    };
    const fetchMock = mockFetch({
      'GET config/paywall': { body: setHere },
      'PATCH config/paywall': {
        body: {
          ...setHere,
          value: null,
          enforced: true,
          source: 'environment',
        },
      },
    });
    render(<PaywallSettings />);

    await user.click(await screen.findByLabelText(t.options.environment('on')));
    await user.click(screen.getByRole('button', { name: t.save }));
    // The server says on, so following it turns the paywall on.
    const dialog = screen.getByRole('dialog', { name: t.confirmTitle });
    expect(dialog).toHaveTextContent(t.willBeOn);
    await user.click(within(dialog).getByRole('button', { name: t.confirm }));
    await screen.findByRole('status');
    expect(patchBody(fetchMock.mock.calls)).toEqual({
      enforcement: null,
    });
  });

  it('saving the value already stored does nothing', async () => {
    const user = userEvent.setup();
    const fetchMock = mockFetch({ 'GET config/paywall': { body: off } });
    render(<PaywallSettings />);

    await user.click(await screen.findByRole('button', { name: t.save }));
    expect(screen.getByRole('alert')).toHaveTextContent(t.unchanged);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(countCalls(fetchMock.mock.calls, 'config/paywall')).toBe(1);
  });

  it.each([
    ['environment', 'on', true],
    ['environment', 'off', false],
    ['environment', null, false],
    ['on', 'off', true],
    ['off', 'on', false],
  ] as const)(
    '%s with the server %p → enforced %p',
    (choice, env, expected) => {
      expect(wouldEnforce(choice, env)).toBe(expected);
    },
  );
});
