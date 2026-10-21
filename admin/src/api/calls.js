import { apiRequest } from './http';

// Loads emergency call-event records, optionally filtered by query params.
export const fetchCallEvents = (filters = {}, options = {}) =>
  apiRequest('/api/calls', {
    query: filters,
    ...options,
  });

// Removes every stored call event from the backend (admin cleanup action).
export const deleteAllCallEvents = (options = {}) =>
  apiRequest('/api/calls', {
    method: 'DELETE',
    ...options,
  });
