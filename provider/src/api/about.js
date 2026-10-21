// used by About page
import { apiRequest } from './http';

// fetchAboutOverview loads the live directory counts for the About page.
// options can include an AbortSignal. The response has totals by status, service, and district.
export const fetchAboutOverview = (options = {}) =>
  apiRequest('/api/directory/about', options);
