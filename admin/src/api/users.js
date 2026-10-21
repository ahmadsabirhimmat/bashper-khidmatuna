import { apiRequest } from './http';

// Lists app user accounts, optionally filtered by query params.
export const fetchAppUsers = (filters = {}, options = {}) =>
  apiRequest('/api/users', {
    query: filters,
    ...options,
  });

// Deletes an app user account by id.
export const deleteAppUser = (id, options = {}) =>
  apiRequest(`/api/users/${id}`, {
    method: 'DELETE',
    ...options,
  });
