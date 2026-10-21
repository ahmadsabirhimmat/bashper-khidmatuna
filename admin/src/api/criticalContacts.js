import { apiRequest } from './http';

// Fetches the offline-critical emergency contact list from the API.
export const fetchCriticalContacts = (options = {}) =>
  apiRequest('/api/critical-contacts', options);

// Creates a new critical contact entry with the given payload.
export const createCriticalContact = (payload, options = {}) =>
  apiRequest('/api/critical-contacts', {
    method: 'POST',
    body: payload,
    ...options,
  });

// Updates an existing critical contact identified by id.
export const updateCriticalContact = (id, payload, options = {}) =>
  apiRequest(`/api/critical-contacts/${id}`, {
    method: 'PUT',
    body: payload,
    ...options,
  });

// Deletes a critical contact by id from the registry.
export const deleteCriticalContact = (id, options = {}) =>
  apiRequest(`/api/critical-contacts/${id}`, {
    method: 'DELETE',
    ...options,
  });
