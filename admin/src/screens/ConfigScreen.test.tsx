import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import type { AppConfig, PaywallConfig } from '../api/types';
import { es } from '../i18n/es';
import { countCalls, mockFetch } from '../test/fetchMock';
import { ConfigScreen } from './ConfigScreen';

const config: AppConfig = {
  maintenanceEnabled: false,
  maintenanceTone: 'info',
  maintenanceMessageEs: null,
  maintenanceMessageEn: null,
  minAndroidVersionCode: null,
  updatedAt: '2026-11-20T10:00:00.000Z',
};

/** The paywall section on the same screen (ADR-P034 Amendment A item 13). */
const paywall: PaywallConfig = {
  value: null,
  environment: null,
  enforced: false,
  source: 'default',
  storesEnabled: true,
  blockedReason: null,
  activatedAt: null,
};
const PAYWALL = { 'GET config/paywall': { body: paywall } };

type FetchCall = [input: RequestInfo | URL, init?: RequestInit];

/** Parsed JSON body of the PATCH call. */
function patchBody(calls: FetchCall[]): unknown {
  const body = calls.find(([, init]) => init?.method === 'PATCH')?.[1]?.body;
  return typeof body === 'string' ? (JSON.parse(body) as unknown) : undefined;
}

describe('ConfigScreen', () => {
  it('blocks saving when the banner is enabled without both texts', async () => {
    const user = userEvent.setup();
    const fetchMock = mockFetch({
      ...PAYWALL,
      'GET config': { body: config },
      'PATCH config/notice': { body: config },
    });

    render(<ConfigScreen />);

    await user.click(
      await screen.findByLabelText(es.config.maintenanceEnabled),
    );
    await user.type(screen.getByLabelText(es.config.messageEs), 'Hola');
    await user.click(
      screen.getByRole('button', { name: es.config.sendNotice }),
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      es.config.messagesRequired,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(countCalls(fetchMock.mock.calls, 'config')).toBe(1);
  });

  it('shows the last update, a live counter and a preview in the chosen tone', async () => {
    const user = userEvent.setup();
    mockFetch({ ...PAYWALL, 'GET config': { body: config } });

    render(<ConfigScreen />);

    const textarea = await screen.findByLabelText(es.config.messageEs);
    expect(
      screen.getByText(new RegExp(`^${es.config.updatedAt('')}`)),
    ).toBeInTheDocument();
    await user.type(textarea, 'Mantenimiento');
    expect(textarea).toHaveAccessibleDescription(es.config.counter(13, 300));

    const preview = screen.getByRole('region', {
      name: es.config.previewTitle,
    });
    expect(preview).toHaveTextContent('Mantenimiento');
    await user.click(screen.getByLabelText(es.config.tones.warning));
    expect(preview.querySelector('.preview--warning')).not.toBeNull();
  });

  it('saves the minimum version independently of the draft notice', async () => {
    const user = userEvent.setup();
    const saved: AppConfig = {
      ...config,
      minAndroidVersionCode: 12,
      updatedAt: '2026-11-24T09:00:00.000Z',
    };
    const fetchMock = mockFetch({
      ...PAYWALL,
      'GET config': { body: config },
      'PATCH config/version': { body: saved },
    });

    render(<ConfigScreen />);

    await user.type(
      await screen.findByLabelText(es.config.minAndroidVersionCode),
      '12',
    );
    await user.type(
      screen.getByLabelText(es.config.messageEs),
      'Aviso sin enviar',
    );
    await user.click(
      screen.getByRole('button', { name: es.config.saveVersion }),
    );

    const dialog = screen.getByRole('dialog', {
      name: es.config.saveVersion,
    });
    expect(dialog).toHaveTextContent('12');
    await user.click(
      within(dialog).getByRole('button', { name: es.config.confirm }),
    );

    expect(await screen.findByRole('status')).toHaveTextContent(
      es.config.versionSaved,
    );
    expect(patchBody(fetchMock.mock.calls)).toEqual({
      minAndroidVersionCode: 12,
    });
  });

  it('sends both texts and the tone when the banner is enabled', async () => {
    const user = userEvent.setup();
    const fetchMock = mockFetch({
      ...PAYWALL,
      'GET config': { body: config },
      'PATCH config/notice': {
        body: { ...config, updatedAt: '2026-11-24T09:00:00.000Z' },
      },
    });

    render(<ConfigScreen />);

    await user.click(
      await screen.findByLabelText(es.config.maintenanceEnabled),
    );
    await user.click(screen.getByLabelText(es.config.tones.warning));
    await user.type(screen.getByLabelText(es.config.messageEs), ' Hola ');
    await user.type(screen.getByLabelText(es.config.messageEn), 'Hello');
    await user.click(
      screen.getByRole('button', { name: es.config.sendNotice }),
    );
    await user.click(
      within(screen.getByRole('dialog')).getByRole('button', {
        name: es.config.confirm,
      }),
    );

    await screen.findByRole('status');
    expect(patchBody(fetchMock.mock.calls)).toEqual({
      maintenanceEnabled: true,
      maintenanceTone: 'warning',
      maintenanceMessageEs: 'Hola',
      maintenanceMessageEn: 'Hello',
    });
  });
});
