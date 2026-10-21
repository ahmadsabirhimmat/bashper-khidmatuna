import { useEffect, useMemo, useState } from 'react';
import EmptyState from '../components/common/EmptyState.jsx';
import { deleteAllCallEvents, fetchCallEvents } from '../api/calls.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useDesktopTable } from '../hooks/useDesktopTable.js';

// Service-type values used in the call-log filter dropdown.
const serviceTypes = ['police', 'ambulance', 'firefighters', 'hospital', 'pharmacy', 'clinic', 'ngo', 'rescue'];

// Normalizes API payloads into a plain array of call events.
const asList = (payload) => (Array.isArray(payload) ? payload : []);

// Formats a call timestamp as a medium date string for the admin table.
const formatDate = (value, dateLocale) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(dateLocale, { dateStyle: 'medium' }).format(date);
};

// Formats a call timestamp as a short 12-hour time string.
const formatTime = (value, dateLocale) => {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat(dateLocale, { timeStyle: 'short', hour12: true }).format(date);
};

// Maps a call source code (critical/directory) to a localized label.
const sourceLabel = (source, t) => {
  if (source === 'critical') return t('callSourceCritical');
  if (source === 'directory') return t('callSourceDirectory');
  return t('callSourceUnknown');
};

// Admin page that lists emergency call-tap events and lets staff clear the log.
const CallsPage = () => {
  const { t, tService, dateLocale } = useLanguage();
  // True when the viewport is wide enough for the desktop data table layout.
  const isDesktop = useDesktopTable();
  // Search text and service-type filter applied when fetching call events.
  const [filters, setFilters] = useState({ search: '', serviceType: '' });
  // Call-tap events currently shown in the table or card list.
  const [events, setEvents] = useState([]);
  // True while call events are loading from the API.
  const [isLoading, setIsLoading] = useState(true);
  // True while the delete-all request is running.
  const [isClearing, setIsClearing] = useState(false);
  // Error message from fetch or delete failures.
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    fetchCallEvents(filters, { signal: controller.signal })
      .then((payload) => setEvents(asList(payload)))
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message || t('fetchCallsError'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [filters, t]);

  // Total number of call events currently loaded.
  const callCount = useMemo(() => events.length, [events]);

  // Updates one filter field when the search input or service select changes.
  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  // Clears search and service-type filters back to empty defaults.
  const resetFilters = () => setFilters({ search: '', serviceType: '' });

  // Confirms with the admin, then deletes every call event from the log.
  const handleDeleteAll = async () => {
    if (!events.length || isClearing) return;
    const confirmed = window.confirm(t('deleteAllCallsConfirm'));
    if (!confirmed) return;
    setIsClearing(true);
    setError(null);
    try {
      await deleteAllCallEvents();
      setEvents([]);
    } catch (err) {
      setError(err.message || t('deleteAllCallsError'));
    } finally {
      setIsClearing(false);
    }
  };

  // Picks the best display name for the caller (name, email, or guest label).
  const callerName = (event) => {
    if (event.callerName?.trim()) return event.callerName;
    if (event.callerEmail?.trim()) return event.callerEmail;
    return t('guestUser');
  };

  return (
    <div className="stack">
      <section className="panel">
        <div className="panel__header">
          <div>
            <p className="panel__eyebrow">{t('callsEyebrow')}</p>
            <h3>{t('callsTitle')}</h3>
          </div>
          <div className="panel__header-actions">
            <p>{t('callsCount', { count: callCount })}</p>
            <button
              type="button"
              className="ghost danger"
              onClick={handleDeleteAll}
              disabled={!events.length || isLoading || isClearing}
            >
              {isClearing ? t('deletingCalls') : t('deleteAllCalls')}
            </button>
          </div>
        </div>
        <p className="panel__description">{t('callsHint')}</p>
        <div className="filter-grid">
          <label>
            <span>{t('searchName')}</span>
            <input
              type="search"
              name="search"
              placeholder={t('searchCallsPlaceholder')}
              value={filters.search}
              onChange={handleFilterChange}
            />
          </label>
          <label>
            <span>{t('serviceType')}</span>
            <select name="serviceType" value={filters.serviceType} onChange={handleFilterChange}>
              <option value="">{t('allServices')}</option>
              {serviceTypes.map((type) => (
                <option key={type} value={type}>
                  {tService(type)}
                </option>
              ))}
            </select>
          </label>
          <button type="button" className="ghost" onClick={resetFilters}>
            {t('resetFilters')}
          </button>
        </div>
      </section>

      <section className="panel">
        {error ? (
          <p className="form-error">{error}</p>
        ) : isLoading ? (
          <p>{t('loadingCalls')}</p>
        ) : events.length ? (
          isDesktop ? (
            <div className="table-scroll table-scroll--x">
              <table className="data-table data-table--responsive data-table--calls">
                <thead>
                  <tr>
                    <th>{t('colCallDate')}</th>
                    <th>{t('colCallTime')}</th>
                    <th>{t('colCaller')}</th>
                    <th>{t('email')}</th>
                    <th>{t('colCallerPhone')}</th>
                    <th>{t('colService')}</th>
                    <th>{t('colCalledService')}</th>
                    <th>{t('colCalledNumber')}</th>
                    <th>{t('colCallSource')}</th>
                    <th>{t('fieldDistrict')}</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((event) => (
                    <tr key={event.id}>
                      <td dir="ltr">{formatDate(event.calledAt, dateLocale)}</td>
                      <td dir="ltr">{formatTime(event.calledAt, dateLocale)}</td>
                      <td>
                        <strong>{callerName(event)}</strong>
                      </td>
                      <td dir="ltr">{event.callerEmail || '—'}</td>
                      <td dir="ltr">{event.callerPhone || '—'}</td>
                      <td>{event.serviceType === 'unknown' ? '—' : tService(event.serviceType)}</td>
                      <td>
                        <strong>{event.serviceName || '—'}</strong>
                        {event.organization && event.organization !== event.serviceName ? (
                          <p className="table-subline">{event.organization}</p>
                        ) : null}
                      </td>
                      <td dir="ltr">{event.phoneNumber}</td>
                      <td>{sourceLabel(event.source, t)}</td>
                      <td>{event.district || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="data-cards">
              {events.map((event) => (
                <article key={`card-${event.id}`} className="data-card data-card--call">
                  <div className="data-card__body">
                    <strong>{callerName(event)}</strong>
                    <p className="table-subline" dir="ltr">
                      {formatDate(event.calledAt, dateLocale)} • {formatTime(event.calledAt, dateLocale)}
                    </p>
                  </div>
                  <dl className="user-fields">
                    <div>
                      <dt>{t('email')}</dt>
                      <dd dir="ltr">{event.callerEmail || '—'}</dd>
                    </div>
                    <div>
                      <dt>{t('colCallerPhone')}</dt>
                      <dd dir="ltr">{event.callerPhone || '—'}</dd>
                    </div>
                    <div>
                      <dt>{t('colService')}</dt>
                      <dd>{event.serviceType === 'unknown' ? '—' : tService(event.serviceType)}</dd>
                    </div>
                    <div>
                      <dt>{t('colCalledService')}</dt>
                      <dd>{event.serviceName || event.organization || '—'}</dd>
                    </div>
                    <div>
                      <dt>{t('colCalledNumber')}</dt>
                      <dd dir="ltr">{event.phoneNumber}</dd>
                    </div>
                    <div>
                      <dt>{t('colCallSource')}</dt>
                      <dd>{sourceLabel(event.source, t)}</dd>
                    </div>
                    <div>
                      <dt>{t('fieldDistrict')}</dt>
                      <dd>{event.district || '—'}</dd>
                    </div>
                  </dl>
                </article>
              ))}
            </div>
          )
        ) : (
          <EmptyState title={t('emptyCallsTitle')} description={t('emptyCallsDesc')} />
        )}
      </section>
    </div>
  );
};

export default CallsPage;
