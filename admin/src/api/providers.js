import { apiRequest } from './http';

// Lists provider profiles, optionally filtered by search or status query params.
export const fetchProviders = (filters = {}, options = {}) =>
  apiRequest('/api/providers', {
    query: filters,
    ...options,
  });

// Loads a single provider profile by its id.
export const getProviderById = (id, options = {}) => apiRequest(`/api/providers/${id}`, options);

// Creates a new provider profile with the submitted payload.
export const createProviderProfile = (payload, options = {}) =>
  apiRequest('/api/providers', {
    method: 'POST',
    body: payload,
    ...options,
  });

// Replaces fields on an existing provider profile by id.
export const updateProviderProfile = (id, payload, options = {}) =>
  apiRequest(`/api/providers/${id}`, {
    method: 'PUT',
    body: payload,
    ...options,
  });

// Removes a provider profile from the registry by id.
export const deleteProviderProfile = (id, options = {}) =>
  apiRequest(`/api/providers/${id}`, {
    method: 'DELETE',
    ...options,
  });

// Patches a provider's approval status (pending, approved, rejected, etc.).
export const reviewProviderStatus = (id, status, options = {}) =>
  apiRequest(`/api/providers/${id}/status`, {
    method: 'PATCH',
    body: { status },
    ...options,
  });
