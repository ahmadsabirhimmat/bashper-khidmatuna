import { useEffect, useMemo, useState } from 'react';
import EmptyState from '../components/common/EmptyState.jsx';
import ProviderImage from '../components/common/ProviderImage.jsx';
import StatusBadge from '../components/common/StatusBadge.jsx';
import { deleteProviderProfile, fetchProviders, reviewProviderStatus } from '../api/providers.js';
import { useLanguage } from '../context/LanguageContext.jsx';
import { useDesktopTable } from '../hooks/useDesktopTable.js';

// Service-type values used in the provider roster filter dropdown.
const serviceTypes = ['police', 'ambulance', 'firefighters', 'hospital', 'pharmacy', 'clinic', 'ngo', 'rescue'];
// Approval-status values used in the provider roster filter dropdown.
const statusOptions = ['pending', 'approved', 'rejected'];

// Approve / reject / delete button group for one provider row or card.
const ReviewActions = ({ disabled, onApprove, onReject, onDelete, t }) => (
  <div className="table-actions__group">
    <button type="button" className="ghost" disabled={disabled} onClick={onApprove}>
      {t('approve')}
    </button>
    <button type="button" className="ghost danger" disabled={disabled} onClick={onReject}>
      {t('reject')}
    </button>
    <button type="button" className="ghost danger" disabled={disabled} onClick={onDelete}>
      {t('delete')}
    </button>
  </div>
);

// Compact stack of phone, email, availability, and service notes for a provider.
const ContactLines = ({ phone, altPhone, email, availability, description, t }) => (
  <div className="contact-stack">
    <a className="contact-stack__phone" href={`tel:${phone}`} dir="ltr">
      {phone}
    </a>
    {altPhone ? (
      <a className="contact-stack__phone" href={`tel:${altPhone}`} dir="ltr">
        {altPhone}
      </a>
    ) : null}
    <span className="contact-stack__email" dir="ltr">
      {email || '—'}
    </span>
    <p className="contact-stack__meta">
      <span className="contact-stack__label">{t('fieldAvailabilityWindow')}</span>
      <span dir="auto">{availability?.trim() || '—'}</span>
    </p>
    <p className="contact-stack__meta contact-stack__meta--notes">
      <span className="contact-stack__label">{t('fieldServiceNotes')}</span>
      <span dir="auto">{description?.trim() || '—'}</span>
    </p>
  </div>
);

// Admin roster where staff filter, approve, reject, or delete emergency provider contacts.
const ProvidersPage = () => {
  const { t, tService, tStatus, tDistrict } = useLanguage();
  // True when the viewport is wide enough for the desktop table layout.
  const isDesktop = useDesktopTable();
  // Search, status, and service-type filters sent to the providers API.
  const [filters, setFilters] = useState({ search: '', status: '', serviceType: '' });
  // Provider profiles currently shown in the roster.
  const [providers, setProviders] = useState([]);
  // True while the provider list is loading.
  const [isLoading, setIsLoading] = useState(true);
  // Error message when fetching providers fails.
  const [error, setError] = useState(null);
  // Id of the provider currently being approved, rejected, or deleted.
  const [actionId, setActionId] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    setIsLoading(true);
    setError(null);
    fetchProviders(filters, { signal: controller.signal })
      .then(setProviders)
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message || t('fetchProvidersError'));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      });

    return () => controller.abort();
  }, [filters, t]);

  // How many loaded providers are still waiting for approval.
  const pendingCount = useMemo(
    () => providers.filter((provider) => provider.status === 'pending').length,
    [providers]
  );

  // Updates one filter field when search or select controls change.
  const handleFilterChange = (event) => {
    const { name, value } = event.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  // Clears search, status, and service-type filters.
  const resetFilters = () => setFilters({ search: '', status: '', serviceType: '' });

  // Approves or rejects a provider and updates the local roster row.
  const handleStatusChange = async (id, status) => {
    setActionId(id);
    try {
      await reviewProviderStatus(id, status);
      setProviders((prev) => prev.map((provider) => (provider._id === id ? { ...provider, status } : provider)));
    } catch (err) {
      alert(err.message || t('updateStatusError'));
    } finally {
      setActionId(null);
    }
  };

  // Confirms and permanently deletes a provider profile from the roster.
  const handleDelete = async (id) => {
    const confirmed = window.confirm(t('deleteProviderConfirm'));
    if (!confirmed) return;
    setActionId(id);
    try {
      await deleteProviderProfile(id);
      setProviders((prev) => prev.filter((provider) => provider._id !== id));
    } catch (err) {
      alert(err.message || t('deleteProviderError'));
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="stack">
      <section className="panel">
        <div className="panel__header">
          <div>
            <p className="panel__eyebrow">{t('providersEyebrow')}</p>
            <h3>{t('providersTitle')}</h3>
          </div>
          <p>{t('providersPending', { count: pendingCount })}</p>
        </div>
        <div className="filter-grid">
          <label>
            <span>{t('searchName')}</span>
            <input
              type="search"
              name="search"
              placeholder={t('searchPlaceholder')}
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
          <label>
            <span>{t('status')}</span>
            <select name="status" value={filters.status} onChange={handleFilterChange}>
              <option value="">{t('anyStatus')}</option>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {tStatus(status)}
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
          <p>{t('loadingRoster')}</p>
        ) : providers.length ? (
          isDesktop ? (
          <table className="data-table data-table--responsive data-table--providers">
            <thead>
              <tr>
                <th>{t('colImage')}</th>
                <th>{t('colOrganization')}</th>
                <th>{t('colService')}</th>
                <th>{t('colContact')}</th>
                <th>{t('colStatus')}</th>
                <th>{t('colReview')}</th>
              </tr>
            </thead>
            <tbody>
              {providers.map((provider) => (
                <tr key={provider._id}>
                  <td>
                    <ProviderImage
                      src={provider.imageUrl}
                      alt={provider.organizationName}
                      emptyLabel={t('noImage')}
                    />
                  </td>
                  <td>
                    <strong>{provider.organizationName}</strong>
                    {provider.organizationNameLocal ? (
                      <p className="table-subline" dir="auto">
                        {provider.organizationNameLocal}
                      </p>
                    ) : null}
                    <p>{provider.location}</p>
                    {provider.district ? <p className="table-subline">{tDistrict(provider.district)}</p> : null}
                  </td>
                  <td>
                    <p>{tService(provider.serviceType)}</p>
                    <p className="table-subline">{provider.capabilities?.join(', ')}</p>
                  </td>
                  <td className="contact-cell">
                    <ContactLines
                      phone={provider.phoneNumber}
                      altPhone={provider.altPhoneNumber}
                      email={provider.email}
                      availability={provider.availability}
                      description={provider.description}
                      t={t}
                    />
                  </td>
                  <td>
                    <StatusBadge value={provider.status} />
                  </td>
                  <td className="table-actions">
                    <ReviewActions
                      disabled={actionId === provider._id}
                      onApprove={() => handleStatusChange(provider._id, 'approved')}
                      onReject={() => handleStatusChange(provider._id, 'rejected')}
                      onDelete={() => handleDelete(provider._id)}
                      t={t}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          ) : (
          <div className="data-cards">
            {providers.map((provider) => (
              <article key={`card-${provider._id}`} className="data-card data-card--provider">
                <div className="data-card__top">
                  <ProviderImage
                    src={provider.imageUrl}
                    alt={provider.organizationName}
                    emptyLabel={t('noImage')}
                  />
                  <div className="data-card__body">
                    <strong>{provider.organizationName}</strong>
                    {provider.organizationNameLocal ? (
                      <p className="table-subline" dir="auto">
                        {provider.organizationNameLocal}
                      </p>
                    ) : null}
                    <p className="table-subline">{tService(provider.serviceType)}</p>
                    <StatusBadge value={provider.status} />
                  </div>
                </div>
                <div className="data-card__field">
                  <p className="data-card__label">{t('colContact')}</p>
                  <ContactLines
                    phone={provider.phoneNumber}
                    altPhone={provider.altPhoneNumber}
                    email={provider.email}
                    availability={provider.availability}
                    description={provider.description}
                    t={t}
                  />
                </div>
                <div className="data-card__field">
                  <p className="data-card__label">{t('colOrganization')}</p>
                  <p className="data-card__value">{provider.location}</p>
                  {provider.district ? <p className="table-subline">{tDistrict(provider.district)}</p> : null}
                </div>
                <div className="table-actions">
                  <ReviewActions
                    disabled={actionId === provider._id}
                    onApprove={() => handleStatusChange(provider._id, 'approved')}
                    onReject={() => handleStatusChange(provider._id, 'rejected')}
                    onDelete={() => handleDelete(provider._id)}
                    t={t}
                  />
                </div>
              </article>
            ))}
          </div>
          )
        ) : (
          <EmptyState title={t('emptyFilterTitle')} description={t('emptyFilterDesc')} />
        )}
      </section>
    </div>
  );
};

export default ProvidersPage;
