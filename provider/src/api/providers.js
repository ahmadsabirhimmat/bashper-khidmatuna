// used by Home, Add Contact, Edit Contact, View Contact pages
import { apiRequest } from './http';

// fetchProviders loads every emergency contact, not only the signed-in user's.
// filters can include serviceType, status, and search. options can include an AbortSignal.
// No page in this app calls it today. The home page uses fetchMyProviders instead.
export const fetchProviders = (filters = {}, options = {}) =>
  apiRequest('/api/providers', {
    query: filters,
    ...options,
  });

// fetchMyProviders loads the contacts owned by the signed-in provider.
// filters and options work the same way as fetchProviders. The Home page calls this.
export const fetchMyProviders = (filters = {}, options = {}) =>
  apiRequest('/api/providers/mine', {
    query: filters,
    ...options,
  });

// getProviderById loads one contact. id is the Mongo id from the URL.
// options can include an AbortSignal. View Contact and Edit Contact call this.
export const getProviderById = (id, options = {}) => apiRequest(`/api/providers/${id}`, options);

// createProviderProfile saves a new contact. payload is FormData from the add form, including the optional image.
// options can include an AbortSignal. A provider's new contact is stored as pending until an admin approves it.
export const createProviderProfile = (payload, options = {}) =>
  apiRequest('/api/providers', {
    method: 'POST',
    body: payload,
    ...options,
  });

// updateProviderProfile saves edits to one contact. id is the contact id. payload is FormData.
// options can include an AbortSignal. Edit Contact calls this, including when the photo is removed.
export const updateProviderProfile = (id, payload, options = {}) =>
  apiRequest(`/api/providers/${id}`, {
    method: 'PUT',
    body: payload,
    ...options,
  });

// deleteProviderProfile removes one contact. id is the contact id. It does not delete the user account.
// options can include an AbortSignal. The Home page calls this after the user confirms.
export const deleteProviderProfile = (id, options = {}) =>
  apiRequest(`/api/providers/${id}`, {
    method: 'DELETE',
    ...options,
  });

// reviewProviderStatus sets a contact to approved, rejected, or pending. id is the contact. status is that word.
// options can include an AbortSignal. No page in this app calls it. Approval is done outside this portal.
export const reviewProviderStatus = (id, status, options = {}) =>
  apiRequest(`/api/providers/${id}/status`, {
    method: 'PATCH',
    body: { status },
    ...options,
  });
