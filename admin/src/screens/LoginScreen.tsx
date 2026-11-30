import { useId, useState } from 'react';
import type { FormEvent } from 'react';
import { ApiError, errorMessage } from '../api/client';
import { authApi } from '../api/endpoints';
import type { Me } from '../api/types';
import mascot from '../assets/muneco-solo.webp';
import { ErrorText } from '../components/Banner';
import { es } from '../i18n/es';

interface LoginScreenProps {
  onLoggedIn: (me: Me) => void;
  notice?: string | null;
}

type Step = 'credentials' | 'totp';

export function LoginScreen({ onLoggedIn, notice = null }: LoginScreenProps) {
  const pulseId = useId();
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [step, setStep] = useState<Step>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submitCredentials(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await authApi.login(email.trim(), password);
      setPassword('');
      setPasswordVisible(false);
      setStep('totp');
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 401
          ? es.login.invalidCredentials
          : errorMessage(err),
      );
    } finally {
      setBusy(false);
    }
  }

  async function submitCode(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const me = await authApi.totp(code.trim());
      onLoggedIn(me);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setCode('');
        setStep('credentials');
        setError(es.login.totpInvalid);
      } else {
        setError(errorMessage(err));
      }
    } finally {
      setBusy(false);
    }
  }

  function back() {
    setStep('credentials');
    setCode('');
    setError(null);
  }

  return (
    <main id="main" className="auth-page login-page">
      <div className="login-layout">
        <div className="login-brand">
          <img src={mascot} alt="" width="345" height="226" />
          <svg viewBox="0 0 342 56" aria-hidden="true" fill="none">
            <defs>
              <linearGradient
                id={pulseId}
                x1="0"
                x2="342"
                gradientUnits="userSpaceOnUse"
              >
                <stop stopColor="#fff" />
                <stop offset=".55" stopColor="#9bebff" />
                <stop offset="1" stopColor="#ff5a36" />
              </linearGradient>
              <path
                id={pulseId + '-path'}
                d="M0 28H96L106 28L116 10L128 50L140 4L152 42L162 28H232L242 28L250 16L260 40L268 28H342"
              />
            </defs>
            <use
              href={'#' + pulseId + '-path'}
              stroke="#fff"
              opacity=".28"
              strokeWidth="2"
            />
            <use
              href={'#' + pulseId + '-path'}
              className="dashboard-hero__pulse-motion"
              stroke={'url(#' + pulseId + ')'}
              strokeWidth="3.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <strong>{es.app.name}</strong>
          <p>{es.app.subtitle}</p>
        </div>
        <div className="auth-card login-card">
          {step === 'credentials' ? (
            <form onSubmit={(e) => void submitCredentials(e)} noValidate>
              <h1>{es.login.title}</h1>
              <p className="muted">{es.login.intro}</p>
              {notice && !error ? (
                <p className="banner banner--error" role="alert">
                  {notice}
                </p>
              ) : null}
              <ErrorText>{error}</ErrorText>
              <div className="field">
                <label htmlFor="login-email">{es.login.email}</label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="username"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="login-password">{es.login.password}</label>
                <div className="login-password">
                  <input
                    id="login-password"
                    type={passwordVisible ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="login-password__toggle"
                    aria-controls="login-password"
                    onClick={() => setPasswordVisible((visible) => !visible)}
                  >
                    {passwordVisible
                      ? es.login.hidePassword
                      : es.login.showPassword}
                  </button>
                </div>
              </div>
              <button
                type="submit"
                className="button button--primary button--block"
                disabled={busy || !email.trim() || !password}
              >
                {busy ? es.login.submitting : es.login.submit}
              </button>
            </form>
          ) : (
            <form onSubmit={(e) => void submitCode(e)} noValidate>
              <h1>{es.login.totpTitle}</h1>
              <p className="muted">{es.login.totpIntro}</p>
              <ErrorText>{error}</ErrorText>
              <div className="field">
                <label htmlFor="login-totp">{es.login.totpCode}</label>
                <input
                  id="login-totp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                  aria-describedby="login-totp-hint"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                  autoFocus
                />
                <p id="login-totp-hint" className="hint">
                  {es.login.totpHint}
                </p>
              </div>
              <div className="button-row">
                <button
                  type="button"
                  className="button button--secondary"
                  onClick={back}
                  disabled={busy}
                >
                  {es.login.back}
                </button>
                <button
                  type="submit"
                  className="button button--primary"
                  disabled={busy || code.length !== 6}
                >
                  {busy ? es.login.submitting : es.login.totpSubmit}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
