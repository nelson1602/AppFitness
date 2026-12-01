import { useId, useState } from 'react';
import { errorMessage } from '../api/client';
import { metricsApi } from '../api/endpoints';
import type { ActivityType, DashboardMetrics } from '../api/types';
import mascot from '../assets/muneco-solo.webp';
import { ErrorText, Loading } from '../components/Banner';
import {
  formatDateTime,
  formatDay,
  formatNumber,
  formatPercent,
} from '../format';
import { useResource } from '../hooks/useResource';
import { es } from '../i18n/es';
import { href, paths } from '../router';

export function DashboardScreen({
  canReadUsers,
  canReadAudit,
}: {
  canReadUsers: boolean;
  canReadAudit: boolean;
}) {
  const { data, error, loading } = useResource('dashboard', () =>
    metricsApi.dashboard(),
  );

  return (
    <section className="dashboard" aria-labelledby="dashboard-title">
      <p className="dashboard__breadcrumb">{es.dashboard.breadcrumb}</p>
      <DashboardHero />
      {error ? <ErrorText>{errorMessage(error)}</ErrorText> : null}
      {loading && !data ? <Loading /> : null}
      {data ? (
        <>
          <ul className="tiles">
            <Tile
              label={es.dashboard.totalUsers}
              value={formatNumber(data.totalUsers)}
            />
            <Tile
              label={es.dashboard.verifiedPct}
              value={formatPercent(data.verifiedPct)}
            />
            <Tile
              label={es.dashboard.active7d}
              value={formatNumber(data.active7d)}
            />
            <Tile
              label={es.dashboard.proCount}
              value={formatNumber(data.proCount)}
            />
          </ul>
          {canReadUsers || canReadAudit ? (
            <RecentActivity
              canReadUsers={canReadUsers}
              canReadAudit={canReadAudit}
            />
          ) : null}
          <details className="dashboard__details">
            <summary>{es.dashboard.newPerDayTitle}</summary>
            <NewPerDayChart series={data.newPerDay} />
          </details>
        </>
      ) : null}
    </section>
  );
}

const PULSE_PATH =
  'M0 28H96L106 28L116 10L128 50L140 4L152 42L162 28H232L242 28L250 16L260 40L268 28H342';

function DashboardHero() {
  const gradientId = useId();

  return (
    <div className="dashboard-hero">
      <h1 id="dashboard-title">{es.dashboard.title}</h1>
      <p>{es.dashboard.intro}</p>
      <img className="dashboard-hero__mascot" src={mascot} alt="" />
      <svg
        aria-hidden="true"
        className="dashboard-hero__pulse"
        viewBox="0 0 342 56"
        fill="none"
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="0"
            y1="0"
            x2="342"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#fff" />
            <stop offset=".55" stopColor="#9bebff" />
            <stop offset="1" stopColor="#ff5a36" />
          </linearGradient>
        </defs>
        <path
          d={PULSE_PATH}
          stroke="rgba(255,255,255,.28)"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          className="dashboard-hero__pulse-motion"
          d={PULSE_PATH}
          stroke={`url(#${gradientId})`}
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

function Tile({ label, value }: { label: string; value: string }) {
  return (
    <li className="tile">
      <span className="tile__label">{label}</span>
      <span className="tile__value">{value}</span>
    </li>
  );
}

const EVENT_LIMITS = [10, 20, 30, 40, 50, 100, 500, 1000] as const;
const EVENT_TYPES = ['registered', 'verified', 'administrative'] as const;

function RecentActivity({
  canReadUsers,
  canReadAudit,
}: {
  canReadUsers: boolean;
  canReadAudit: boolean;
}) {
  const eventTypes = EVENT_TYPES.filter((value) =>
    value === 'administrative' ? canReadAudit : canReadUsers,
  );
  const [limit, setLimit] = useState(10);
  const [type, setType] = useState<ActivityType | ''>('');
  const { data, error, loading } = useResource(
    `activity:${limit}:${type}`,
    () => metricsApi.activity(limit, type),
  );
  const t = es.dashboard;
  const entries = loading || error ? undefined : data;

  return (
    <section
      className="card dashboard-activity"
      aria-labelledby="activity-title"
    >
      <div className="dashboard-activity__header">
        <h2 id="activity-title">{t.activity}</h2>
        <div className="dashboard-activity__filters">
          <label>
            {t.eventType}
            <select
              value={type}
              onChange={(event) =>
                setType(
                  eventTypes.find((value) => value === event.target.value) ??
                    '',
                )
              }
            >
              <option value="">{t.allEvents}</option>
              {eventTypes.map((value) => (
                <option key={value} value={value}>
                  {t[value]}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t.eventLimit}
            <select
              value={limit}
              onChange={(event) => setLimit(Number(event.target.value))}
            >
              {EVENT_LIMITS.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>
      {loading ? <Loading /> : null}
      {error ? <ErrorText>{errorMessage(error)}</ErrorText> : null}
      {entries ? (
        <>
          <p className="muted" role="status">
            {t.activityResults(entries.length)}
          </p>
          {entries.length ? (
            <div
              className="dashboard-activity__table"
              tabIndex={0}
              role="region"
              aria-labelledby="activity-title"
            >
              <table>
                <thead>
                  <tr>
                    <th scope="col">{t.activityColumn}</th>
                    <th scope="col">{t.date}</th>
                    <th scope="col">{t.eventDetails}</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((entry) => (
                    <tr key={`${entry.type}:${entry.id}`}>
                      <td>{t[entry.type]}</td>
                      <td>
                        <time dateTime={entry.at}>
                          {formatDateTime(entry.at)}
                        </time>
                      </td>
                      <td className="break">
                        {entry.type === 'administrative' ? (
                          <>
                            <span>
                              {t.auditActions[entry.action] ?? entry.action}
                              {entry.staffEmail ? ` · ${entry.staffEmail}` : ''}
                            </span>
                            <br />
                            <a href={href(paths.audit)}>{t.audit}</a>
                          </>
                        ) : (
                          <a href={href(paths.user(entry.id))}>
                            {entry.username ?? t.account}
                          </a>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p>{t.noActivityMatches}</p>
          )}
        </>
      ) : null}
    </section>
  );
}

const CHART_HEIGHT = 160;
const BAR_GAP = 2;

function NewPerDayChart({ series }: { series: DashboardMetrics['newPerDay'] }) {
  const titleId = useId();
  const descId = useId();
  const total = series.reduce((sum, point) => sum + point.count, 0);
  const max = Math.max(1, ...series.map((point) => point.count));
  const width = Math.max(series.length, 1) * 12;
  const barWidth = 12 - BAR_GAP;
  const first = series[0];
  const last = series[series.length - 1];

  return (
    <section className="card chart" aria-labelledby={titleId}>
      <h2 id={titleId}>{es.dashboard.newPerDayTitle}</h2>
      {series.length === 0 ? (
        <p className="muted">{es.dashboard.empty}</p>
      ) : (
        <>
          <p id={descId} className="muted">
            {es.dashboard.newPerDayDesc(series.length, total)}
          </p>
          <svg
            className="chart__svg"
            viewBox={`0 0 ${width} ${CHART_HEIGHT}`}
            preserveAspectRatio="none"
            role="img"
            aria-labelledby={`${titleId} ${descId}`}
          >
            <line
              className="chart__baseline"
              x1={0}
              x2={width}
              y1={CHART_HEIGHT - 0.5}
              y2={CHART_HEIGHT - 0.5}
            />
            {series.map((point, index) => {
              const height =
                point.count === 0
                  ? 0
                  : Math.max(2, (point.count / max) * (CHART_HEIGHT - 4));
              return (
                <rect
                  key={point.date}
                  className="chart__bar"
                  x={index * 12 + BAR_GAP / 2}
                  y={CHART_HEIGHT - height}
                  width={barWidth}
                  height={height}
                  rx={Math.min(2, height / 2)}
                >
                  <title>
                    {es.dashboard.barTitle(formatDay(point.date), point.count)}
                  </title>
                </rect>
              );
            })}
          </svg>
          {first && last ? (
            <div className="chart__axis" aria-hidden="true">
              <span>{formatDay(first.date)}</span>
              <span>{formatDay(last.date)}</span>
            </div>
          ) : null}
          <table className="visually-hidden">
            <caption>{es.dashboard.tableCaption}</caption>
            <thead>
              <tr>
                <th scope="col">{es.dashboard.date}</th>
                <th scope="col">{es.dashboard.count}</th>
              </tr>
            </thead>
            <tbody>
              {series.map((point) => (
                <tr key={point.date}>
                  <th scope="row">{formatDay(point.date)}</th>
                  <td>{formatNumber(point.count)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  );
}
