import { Fragment, useState } from 'react';
import type { FormEvent } from 'react';
import { errorMessage } from '../api/client';
import { auditApi } from '../api/endpoints';
import type { AuditQuery } from '../api/endpoints';
import type { AuditEntry } from '../api/types';
import { ErrorText, Loading } from '../components/Banner';
import { Pagination } from '../components/Pagination';
import { formatDateTime, prettyJson } from '../format';
import { useResource } from '../hooks/useResource';
import { es } from '../i18n/es';

import { localDay, saveBlob } from './UsersScreen';

const PAGE_SIZES = [10, 20, 30, 40, 50, 100, 500, 1000];
const PAGE_SIZE = 10;
const actionLabels = { ...es.dashboard.auditActions, ...es.audit.actions };
const targetLabels: Record<string, string | undefined> = es.audit.targets;

type Filters = Omit<AuditQuery, 'page' | 'pageSize'>;

const EMPTY_FILTERS: Filters = {
  staffId: '',
  staffEmail: '',
  username: '',
  action: '',
  targetType: '',
  targetId: '',
  from: '',
  to: '',
};

const FILTER_FIELDS: { key: keyof Filters; label: string; type: string }[] = [
  { key: 'action', label: es.audit.action, type: 'text' },
  { key: 'staffEmail', label: es.audit.staff, type: 'search' },
  { key: 'username', label: es.audit.username, type: 'search' },
  { key: 'targetType', label: es.audit.targetType, type: 'text' },
  { key: 'targetId', label: es.audit.targetId, type: 'text' },
  { key: 'from', label: es.audit.from, type: 'date' },
  { key: 'to', label: es.audit.to, type: 'date' },
];

export function AuditScreen() {
  const [downloading, setDownloading] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [draft, setDraft] = useState<Filters>(EMPTY_FILTERS);
  const [query, setQuery] = useState<AuditQuery>({
    ...EMPTY_FILTERS,
    page: 1,
    pageSize: PAGE_SIZE,
  });
  const [expanded, setExpanded] = useState<string | null>(null);
  const { data, error, loading } = useResource(JSON.stringify(query), () =>
    auditApi.list(query),
  );

  function trimmed(filters: Filters): Filters {
    return {
      staffId: filters.staffId.trim(),
      staffEmail: filters.staffEmail.trim(),
      username: filters.username.trim(),
      action: filters.action.trim(),
      targetType: filters.targetType.trim(),
      targetId: filters.targetId.trim(),
      from: filters.from,
      to: filters.to,
    };
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    setExpanded(null);
    setQuery((prev) => ({
      ...trimmed(draft),
      page: 1,
      pageSize: prev.pageSize,
    }));
  }

  function clear() {
    setDraft(EMPTY_FILTERS);
    setExpanded(null);
    setQuery((prev) => ({
      ...EMPTY_FILTERS,
      page: 1,
      pageSize: prev.pageSize,
    }));
  }

  async function exportCsv() {
    setDownloading(true);
    setExportError(null);
    try {
      const {
        action,
        targetType,
        targetId,
        staffId,
        staffEmail,
        username,
        from,
        to,
      } = query;
      const blob = await auditApi.exportCsv({
        action,
        targetType,
        targetId,
        staffId,
        staffEmail,
        username,
        from,
        to,
      });
      saveBlob(blob, `auditoria-${localDay(new Date())}.csv`);
    } catch (err) {
      setExportError(errorMessage(err));
    } finally {
      setDownloading(false);
    }
  }

  return (
    <section aria-labelledby="audit-title">
      <h1 id="audit-title">{es.audit.title}</h1>
      <form className="card" onSubmit={submit} aria-labelledby="audit-filters">
        <h2 id="audit-filters">{es.audit.filters}</h2>
        <div className="filter-grid">
          {FILTER_FIELDS.map((field) => (
            <div key={field.key} className="field">
              <label htmlFor={`audit-${field.key}`}>{field.label}</label>
              {field.key === 'action' || field.key === 'targetType' ? (
                <select
                  id={`audit-${field.key}`}
                  value={draft[field.key]}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }))
                  }
                >
                  <option value="">{es.audit.all}</option>
                  {Object.entries(
                    field.key === 'action' ? actionLabels : targetLabels,
                  ).map(([key, label]) => (
                    <option key={key} value={key}>
                      {label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  id={`audit-${field.key}`}
                  type={field.type}
                  value={draft[field.key]}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }))
                  }
                />
              )}
            </div>
          ))}
        </div>
        <div className="button-row">
          <button
            type="button"
            className="button button--secondary"
            onClick={clear}
          >
            {es.audit.clear}
          </button>
          <button type="submit" className="button button--primary">
            {es.audit.apply}
          </button>
        </div>
      </form>

      <div className="filters">
        <label className="field">
          {es.audit.pageSize}
          <select
            value={query.pageSize}
            onChange={(event) => {
              setExpanded(null);
              setQuery((prev) => ({
                ...prev,
                page: 1,
                pageSize: Number(event.target.value),
              }));
            }}
          >
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          className="button button--secondary"
          disabled={downloading}
          onClick={() => void exportCsv()}
        >
          {downloading ? es.audit.exporting : es.audit.export}
        </button>
      </div>
      <p className="hint">{es.audit.exportHint}</p>
      {exportError ? <ErrorText>{exportError}</ErrorText> : null}
      {error ? <ErrorText>{errorMessage(error)}</ErrorText> : null}
      {loading && !data ? <Loading /> : null}
      {data ? (
        <>
          {data.items.length === 0 ? (
            <p>{es.audit.empty}</p>
          ) : (
            <div className="table-wrap">
              <table>
                <caption className="visually-hidden">
                  {es.audit.caption}
                </caption>
                <thead>
                  <tr>
                    <th scope="col">{es.audit.createdAt}</th>
                    <th scope="col">{es.audit.action}</th>
                    <th scope="col">{es.audit.staff}</th>
                    <th scope="col">{es.audit.target}</th>
                    <th scope="col">{es.audit.ip}</th>
                    <th scope="col">{es.audit.details}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((entry) => (
                    <AuditRow
                      key={entry.id}
                      entry={entry}
                      open={expanded === entry.id}
                      onToggle={() =>
                        setExpanded((prev) =>
                          prev === entry.id ? null : entry.id,
                        )
                      }
                    />
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pagination
            page={data.page}
            pageSize={data.pageSize}
            total={data.total}
            onPage={(page) => {
              setExpanded(null);
              setQuery((prev) => ({ ...prev, page }));
            }}
          />
        </>
      ) : null}
    </section>
  );
}

function auditValues(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

const changeLabels: Record<string, string | undefined> = {
  email: 'Correo',
  username: 'Usuario',
  status: 'Estado',
  displayName: 'Nombre visible',
  name: 'Nombre',
  roleId: 'Rol',
  permissions: 'Permisos',
  maintenanceEnabled: 'Aviso visible',
  maintenanceTone: 'Tono del aviso',
  maintenanceMessageEs: 'Aviso en español',
  maintenanceMessageEn: 'Aviso en inglés',
  minAndroidVersionCode: 'Versión mínima de Android',
  rows: 'Cantidad de registros',
  step: 'Etapa',
};

function displayAuditValue(value: unknown): string {
  if (value === null || value === undefined) return es.common.dash;
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  if (typeof value === 'string') return value;
  if (typeof value === 'number') return value.toString();
  return JSON.stringify(value) ?? es.common.dash;
}

function describeChanges(before: unknown, after: unknown): string[] {
  const previous = auditValues(before);
  const current = auditValues(after);
  return [
    ...new Set([...Object.keys(previous), ...Object.keys(current)]),
  ].flatMap((key) => {
    if (JSON.stringify(previous[key]) === JSON.stringify(current[key]))
      return [];
    const label = changeLabels[key] ?? key;
    if (!(key in previous))
      return [`${label}: ${displayAuditValue(current[key])}.`];
    return [
      `${label}: antes ${displayAuditValue(previous[key])}, ahora ${displayAuditValue(current[key])}.`,
    ];
  });
}

function AuditRow({
  entry,
  open,
  onToggle,
}: {
  entry: AuditEntry;
  open: boolean;
  onToggle: () => void;
}) {
  const detailsId = `audit-details-${entry.id}`;
  const targetType = entry.targetType
    ? (targetLabels[entry.targetType] ?? entry.targetType)
    : null;
  const target = [targetType, entry.targetId].filter(Boolean).join(' · ');
  const action = actionLabels[entry.action] ?? es.audit.unknownAction;
  const changes = describeChanges(entry.before, entry.after);
  return (
    <Fragment>
      <tr>
        <th scope="row">{formatDateTime(entry.createdAt)}</th>
        <td>
          <div>{action}</div>
          <code>{entry.action}</code>
        </td>
        <td>{entry.staffEmail ?? es.common.dash}</td>
        <td className="break">{target || es.common.dash}</td>
        <td>{entry.ip ?? es.common.dash}</td>
        <td>
          <button
            type="button"
            className="button button--ghost"
            aria-expanded={open}
            aria-controls={detailsId}
            onClick={onToggle}
          >
            {open ? es.audit.hide : es.audit.show}
          </button>
        </td>
      </tr>
      <tr id={detailsId} hidden={!open} className="audit-details">
        <td colSpan={6}>
          {open ? (
            <>
              <p>
                {action}
                {entry.staffEmail ? ` · ${entry.staffEmail}` : ''}
              </p>
              {changes.length ? (
                <ul>
                  {changes.map((change) => (
                    <li key={change}>{change}</li>
                  ))}
                </ul>
              ) : (
                <p>{es.audit.noChanges}</p>
              )}
              <details>
                <summary>{es.audit.technical}</summary>
                <p>
                  <code>{entry.action}</code>
                </p>
                <div className="diff">
                  <div>
                    <h3>{es.audit.before}</h3>
                    <pre>{prettyJson(entry.before)}</pre>
                  </div>
                  <div>
                    <h3>{es.audit.after}</h3>
                    <pre>{prettyJson(entry.after)}</pre>
                  </div>
                </div>
              </details>
            </>
          ) : null}
        </td>
      </tr>
    </Fragment>
  );
}
