import { useState } from 'react';
import type { FormEvent } from 'react';
import { errorMessage } from '../api/client';
import { configApi } from '../api/endpoints';
import type { AppConfig, AppConfigInput, MaintenanceTone } from '../api/types';
import { Banner, ErrorText, Loading } from '../components/Banner';
import type { BannerMessage } from '../components/Banner';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { formatDateTime } from '../format';
import { useResource } from '../hooks/useResource';
import { es } from '../i18n/es';
import { PaywallSettings } from './PaywallSettings';

/** Same limit the API enforces on each banner text. */
export const MESSAGE_MAX = 300;
const TONES: MaintenanceTone[] = ['info', 'warning'];

interface FormValues {
  maintenanceEnabled: boolean;
  maintenanceTone: MaintenanceTone;
  temporal?: boolean;
  expiresLocal?: string;
  messageEs: string;
  messageEn: string;
  minAndroidVersionCode: string;
}

function toLocalDateTime(value: string): string {
  const date = new Date(value);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

function toForm(config: AppConfig): FormValues {
  return {
    temporal: Boolean(config.maintenanceExpiresAt),
    expiresLocal: config.maintenanceExpiresAt
      ? toLocalDateTime(config.maintenanceExpiresAt)
      : '',
    maintenanceEnabled: config.maintenanceEnabled,
    maintenanceTone: config.maintenanceTone,
    messageEs: config.maintenanceMessageEs ?? '',
    messageEn: config.maintenanceMessageEn ?? '',
    minAndroidVersionCode:
      config.minAndroidVersionCode === null
        ? ''
        : String(config.minAndroidVersionCode),
  };
}

type ConfigSection = 'notice' | 'version';

type Validation =
  { ok: true; input: AppConfigInput } | { ok: false; error: string };

/** Mirrors the server rules; always produces all five keys. */
export function validateConfig(values: FormValues): Validation {
  const messageEs = values.messageEs.trim();
  const messageEn = values.messageEn.trim();
  if (values.maintenanceEnabled && (!messageEs || !messageEn)) {
    return { ok: false, error: es.config.messagesRequired };
  }
  if (messageEs.length > MESSAGE_MAX || messageEn.length > MESSAGE_MAX) {
    return { ok: false, error: es.config.messageTooLong(MESSAGE_MAX) };
  }
  const expiration =
    values.maintenanceEnabled && values.temporal
      ? new Date(values.expiresLocal ?? '')
      : null;
  if (
    expiration &&
    (!Number.isFinite(expiration.getTime()) ||
      expiration.getTime() <= Date.now())
  ) {
    return {
      ok: false,
      error: 'Elige una fecha y hora de vencimiento futuras.',
    };
  }
  const rawVersion = values.minAndroidVersionCode.trim();
  let minAndroidVersionCode: number | null = null;
  if (rawVersion) {
    const parsed = Number(rawVersion);
    if (!/^\d+$/.test(rawVersion) || !Number.isSafeInteger(parsed)) {
      return { ok: false, error: es.config.minAndroidInvalid };
    }
    if (parsed < 1 || parsed > 2_100_000_000)
      return { ok: false, error: es.config.minAndroidInvalid };
    minAndroidVersionCode = parsed;
  }
  return {
    ok: true,
    input: {
      maintenanceEnabled: values.maintenanceEnabled,
      maintenanceTone: values.maintenanceTone,
      maintenanceMessageEs: messageEs || null,
      maintenanceMessageEn: messageEn || null,
      ...(values.temporal
        ? { maintenanceExpiresAt: expiration?.toISOString() ?? null }
        : {}),
      minAndroidVersionCode,
    },
  };
}

export function ConfigScreen() {
  const { data, error, loading, reload } = useResource('config', () =>
    configApi.get(),
  );
  const [banner, setBanner] = useState<BannerMessage | null>(null);

  async function save(
    input: AppConfigInput,
    section: ConfigSection,
  ): Promise<void> {
    try {
      const { minAndroidVersionCode, ...notice } = input;
      if (section === 'notice') {
        await configApi.sendNotice(notice);
      } else {
        await configApi.updateVersion(minAndroidVersionCode);
      }
      setBanner({
        kind: 'success',
        text:
          section === 'version'
            ? es.config.versionSaved
            : notice.maintenanceEnabled
              ? es.config.noticeSent
              : es.config.noticeHidden,
      });
      reload();
    } catch (err) {
      setBanner({
        kind: 'error',
        text: es.config.saveFailed(errorMessage(err)),
      });
    }
  }

  return (
    <section aria-labelledby="config-title">
      <h1 id="config-title">{es.config.title}</h1>
      <Banner message={banner} onDismiss={() => setBanner(null)} />
      {error ? <ErrorText>{errorMessage(error)}</ErrorText> : null}
      {loading && !data ? <Loading /> : null}
      {data ? (
        <>
          <p className="muted">
            {es.config.updatedAt(formatDateTime(data.updatedAt))}
          </p>
          <ConfigForm config={data} onSave={save} />
        </>
      ) : null}
      <PaywallSettings />
    </section>
  );
}

function ConfigForm({
  config,
  onSave,
}: {
  config: AppConfig;
  onSave: (input: AppConfigInput, section: ConfigSection) => Promise<void>;
}) {
  const [values, setValues] = useState<FormValues>(() => toForm(config));
  const [formError, setFormError] = useState<string | null>(null);
  const [pending, setPending] = useState<{
    input: AppConfigInput;
    section: ConfigSection;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  function set<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  function submit(section: ConfigSection) {
    const saved = toForm(config);
    const result = validateConfig(
      section === 'notice'
        ? { ...values, minAndroidVersionCode: saved.minAndroidVersionCode }
        : {
            ...saved,
            temporal: false,
            minAndroidVersionCode: values.minAndroidVersionCode,
          },
    );
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    setFormError(null);
    setPending({ input: result.input, section });
  }

  async function confirm(selection: NonNullable<typeof pending>) {
    setBusy(true);
    await onSave(selection.input, selection.section);
    setBusy(false);
    setPending(null);
  }

  return (
    <div>
      <ErrorText>{formError}</ErrorText>
      <form
        className="card"
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          submit('notice');
        }}
        noValidate
      >
        <fieldset>
          <legend>{es.config.maintenanceTitle}</legend>
          <p className="hint">{es.config.noticeHint}</p>
          <div className="checkbox">
            <input
              id="config-enabled"
              type="checkbox"
              checked={values.maintenanceEnabled}
              onChange={(e) => set('maintenanceEnabled', e.target.checked)}
            />
            <label htmlFor="config-enabled">
              {es.config.maintenanceEnabled}
            </label>
          </div>
          <fieldset>
            <legend>{es.config.tone}</legend>
            <div className="radio-row">
              {TONES.map((tone) => (
                <div key={tone} className="checkbox">
                  <input
                    id={`config-tone-${tone}`}
                    type="radio"
                    name="config-tone"
                    value={tone}
                    checked={values.maintenanceTone === tone}
                    onChange={() => set('maintenanceTone', tone)}
                  />
                  <label htmlFor={`config-tone-${tone}`}>
                    {es.config.tones[tone]}
                  </label>
                </div>
              ))}
            </div>
          </fieldset>
          <label htmlFor="notice-duration">Duración del aviso</label>
          <select
            id="notice-duration"
            value={values.temporal ? 'temporary' : 'manual'}
            onChange={(event) =>
              set('temporal', event.target.value === 'temporary')
            }
          >
            <option value="manual">Hasta que lo retire</option>
            <option value="temporary">Temporal</option>
          </select>
          {values.temporal ? (
            <div>
              <label htmlFor="notice-expiration">Vence el (hora local)</label>
              <input
                id="notice-expiration"
                type="datetime-local"
                value={values.expiresLocal ?? ''}
                onChange={(event) => set('expiresLocal', event.target.value)}
              />
            </div>
          ) : null}
          <MessageField
            id="config-message-es"
            label={es.config.messageEs}
            value={values.messageEs}
            required={values.maintenanceEnabled}
            onChange={(value) => set('messageEs', value)}
          />
          <MessageField
            id="config-message-en"
            label={es.config.messageEn}
            value={values.messageEn}
            required={values.maintenanceEnabled}
            onChange={(value) => set('messageEn', value)}
          />
          <p className="hint">{es.config.bannerHint}</p>
          <BannerPreview values={values} />
        </fieldset>
        <button
          type="submit"
          className="button button--primary"
          disabled={busy}
        >
          {values.maintenanceEnabled
            ? es.config.sendNotice
            : es.config.hideNotice}
        </button>
      </form>

      <form
        className="card"
        onSubmit={(event: FormEvent) => {
          event.preventDefault();
          submit('version');
        }}
        noValidate
      >
        <fieldset>
          <legend>{es.config.versionTitle}</legend>
          <p className="hint">{es.config.versionHelp}</p>
          <div className="field">
            <label htmlFor="config-min-android">
              {es.config.minAndroidVersionCode}
            </label>
            <input
              id="config-min-android"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              aria-describedby="config-min-android-hint"
              value={values.minAndroidVersionCode}
              onChange={(e) => set('minAndroidVersionCode', e.target.value)}
            />
            <p id="config-min-android-hint" className="hint">
              {es.config.minAndroidHint}
            </p>
          </div>
        </fieldset>

        <div className="button-row">
          <button
            type="submit"
            className="button button--primary"
            disabled={busy}
          >
            {es.config.saveVersion}
          </button>
        </div>
      </form>

      {pending ? (
        <ConfirmDialog
          title={
            pending.section === 'version'
              ? es.config.saveVersion
              : pending.input.maintenanceEnabled
                ? es.config.sendNotice
                : es.config.hideNotice
          }
          confirmLabel={es.config.confirm}
          busy={busy}
          onCancel={() => setPending(null)}
          onConfirm={() => void confirm(pending)}
        >
          <ConfigSummary input={pending.input} section={pending.section} />
        </ConfirmDialog>
      ) : null}
    </div>
  );
}

function MessageField({
  id,
  label,
  value,
  required,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  required: boolean;
  onChange: (value: string) => void;
}) {
  const counterId = `${id}-counter`;
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <textarea
        id={id}
        rows={3}
        maxLength={MESSAGE_MAX}
        required={required}
        aria-describedby={counterId}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <p id={counterId} className="hint" aria-live="polite">
        {es.config.counter(value.length, MESSAGE_MAX)}
      </p>
    </div>
  );
}

function BannerPreview({ values }: { values: FormValues }) {
  const messages = [values.messageEs.trim(), values.messageEn.trim()];
  return (
    <section className="field" aria-labelledby="config-preview-title">
      <h2 id="config-preview-title" className="field-label">
        {es.config.previewTitle}
      </h2>
      <div className={`preview preview--${values.maintenanceTone}`}>
        {messages.map((message, index) => (
          <p key={index} className="preview__text">
            {message || es.config.previewEmpty}
          </p>
        ))}
      </div>
    </section>
  );
}

function ConfigSummary({
  input,
  section,
}: {
  input: AppConfigInput;
  section: ConfigSection;
}) {
  if (section === 'version') {
    return (
      <p>
        {es.config.minAndroidVersionCode}:{' '}
        {input.minAndroidVersionCode ?? es.config.noMinimum}
      </p>
    );
  }
  return (
    <>
      <p>{es.config.confirmIntro}</p>
      <dl className="details">
        <dt>{es.config.summaryBanner}</dt>
        <dd>
          {input.maintenanceEnabled
            ? es.config.summaryOn
            : es.config.summaryOff}
        </dd>
        <dt>{es.config.tone}</dt>
        <dd>{es.config.tones[input.maintenanceTone]}</dd>
        <dt>{es.config.messageEs}</dt>
        <dd>{input.maintenanceMessageEs ?? es.common.dash}</dd>
        <dt>{es.config.messageEn}</dt>
        <dd>{input.maintenanceMessageEn ?? es.common.dash}</dd>
      </dl>
    </>
  );
}
