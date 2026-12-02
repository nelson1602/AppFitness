import { useState } from 'react';
import type { FormEvent } from 'react';
import { errorMessage } from '../api/client';
import { configApi } from '../api/endpoints';
import type { PaywallConfig, PaywallValue } from '../api/types';
import { Banner, ErrorText, Loading } from '../components/Banner';
import type { BannerMessage } from '../components/Banner';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { formatDateTime } from '../format';
import { useResource } from '../hooks/useResource';
import { es } from '../i18n/es';

type Choice = 'environment' | 'on' | 'off';

const CHOICES: Choice[] = ['environment', 'on', 'off'];

const toChoice = (value: PaywallValue): Choice => value ?? 'environment';
const toValue = (choice: Choice): PaywallValue =>
  choice === 'environment' ? null : choice;

/** What a value would resolve to: backoffice, else the server, else off. */
export function wouldEnforce(
  choice: Choice,
  environment: PaywallConfig['environment'],
): boolean {
  if (choice === 'environment') return environment === 'on';
  return choice === 'on';
}

/**
 * Configuración → Cobros (ADR-P034 Amendment A item 13): the backoffice value
 * (or "follow the server"), the effective answer and its source, and the
 * first activation. Turning it on asks first and says what happens to trials.
 */
export function PaywallSettings() {
  const { data, error, loading, reload } = useResource('config-paywall', () =>
    configApi.paywall(),
  );
  const [banner, setBanner] = useState<BannerMessage | null>(null);

  return (
    <section className="card" aria-labelledby="paywall-title">
      <h2 id="paywall-title">{es.config.paywall.title}</h2>
      <p className="hint">{es.config.paywall.help}</p>
      <Banner message={banner} onDismiss={() => setBanner(null)} />
      {error ? <ErrorText>{errorMessage(error)}</ErrorText> : null}
      {loading && !data ? <Loading /> : null}
      {data ? (
        <PaywallForm
          key={`${data.value}-${data.activatedAt}`}
          config={data}
          onSaved={(saved) => {
            setBanner({
              kind: 'success',
              text: es.config.paywall.saved(saved.enforced),
            });
            reload();
          }}
          onFailed={(detail) =>
            setBanner({ kind: 'error', text: es.config.saveFailed(detail) })
          }
        />
      ) : null}
    </section>
  );
}

function PaywallForm({
  config,
  onSaved,
  onFailed,
}: {
  config: PaywallConfig;
  onSaved: (saved: PaywallConfig) => void;
  onFailed: (detail: string) => void;
}) {
  const [choice, setChoice] = useState<Choice>(toChoice(config.value));
  const [confirming, setConfirming] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const willEnforce = wouldEnforce(choice, config.environment);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (toValue(choice) === config.value) {
      setFormError(es.config.paywall.unchanged);
      return;
    }
    setFormError(null);
    setConfirming(true);
  }

  async function confirm() {
    setBusy(true);
    try {
      onSaved(await configApi.updatePaywall(toValue(choice)));
    } catch (err) {
      onFailed(errorMessage(err));
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <p data-testid="paywall-effective">
        <strong>{es.config.paywall.effective(config.enforced)}</strong>
      </p>
      <p className="hint">{es.config.paywall.sources[config.source]}</p>
      <p className="hint">
        {config.activatedAt
          ? es.config.paywall.activatedAt(formatDateTime(config.activatedAt))
          : es.config.paywall.neverActivated}
      </p>
      <ErrorText>{formError}</ErrorText>
      <fieldset>
        <legend>{es.config.paywall.choice}</legend>
        {CHOICES.map((option) => (
          <div key={option} className="checkbox">
            <input
              id={`paywall-${option}`}
              type="radio"
              name="paywall"
              value={option}
              checked={choice === option}
              onChange={() => setChoice(option)}
            />
            <label htmlFor={`paywall-${option}`}>
              {option === 'environment'
                ? es.config.paywall.options.environment(config.environment)
                : es.config.paywall.options[option]}
            </label>
          </div>
        ))}
      </fieldset>
      <button type="submit" className="button button--primary" disabled={busy}>
        {es.config.paywall.save}
      </button>

      {confirming ? (
        <ConfirmDialog
          title={es.config.paywall.confirmTitle}
          confirmLabel={es.config.paywall.confirm}
          busy={busy}
          destructive={willEnforce}
          onCancel={() => setConfirming(false)}
          onConfirm={() => void confirm()}
        >
          <p>
            {willEnforce
              ? es.config.paywall.willBeOn
              : es.config.paywall.willBeOff}
          </p>
          {willEnforce ? (
            <p>
              {config.activatedAt
                ? es.config.paywall.trialsKept(
                    formatDateTime(config.activatedAt),
                  )
                : es.config.paywall.firstActivation}
            </p>
          ) : null}
        </ConfirmDialog>
      ) : null}
    </form>
  );
}
