import { apiRequest } from './http';

// Reads the public site contact details managed by the admin panel.
export const fetchSiteContact = (options = {}) =>
  apiRequest('/api/site/contact', options);

// Saves updated site contact fields to the backend.
export const updateSiteContact = (payload, options = {}) =>
  apiRequest('/api/site/contact', {
    method: 'PUT',
    body: payload,
    ...options,
  });

// Fetches the privacy policy document content.
export const fetchPolicy = (options = {}) => apiRequest('/api/policy', options);

// Updates the privacy policy document on the server.
export const updatePolicy = (payload, options = {}) =>
  apiRequest('/api/policy', {
    method: 'PUT',
    body: payload,
    ...options,
  });

// Fetches the terms of service document content.
export const fetchTerms = (options = {}) => apiRequest('/api/policy/terms', options);

// Updates the terms of service document on the server.
export const updateTerms = (payload, options = {}) =>
  apiRequest('/api/policy/terms', {
    method: 'PUT',
    body: payload,
    ...options,
  });

// Fetches the Benawa University about content.
export const fetchBenawa = (options = {}) => apiRequest('/api/policy/benawa', options);

// Updates the Benawa University about content on the server.
export const updateBenawa = (payload, options = {}) =>
  apiRequest('/api/policy/benawa', {
    method: 'PUT',
    body: payload,
    ...options,
  });
