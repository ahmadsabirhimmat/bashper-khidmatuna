import { apiRequest } from './http';

// Hits the backend /health endpoint to confirm the API is reachable.
export const pingHealth = (options = {}) => apiRequest('/health', options);
