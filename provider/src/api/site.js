// used by Footer, Contact, Privacy, Terms, About pages
import { apiRequest } from './http';

// fetchSiteContact loads the public support block: title, phones, email, and address.
// options can include an AbortSignal. The Contact page and the footer call this.
export const fetchSiteContact = (options = {}) =>
  apiRequest('/api/site/contact', options);

// fetchPolicy loads the live privacy policy in English, Pashto, and Dari.
// options can include an AbortSignal. The Privacy page calls this.
export const fetchPolicy = (options = {}) =>
  apiRequest('/api/policy', options);

// fetchTerms loads the live terms of use in English, Pashto, and Dari.
// options can include an AbortSignal. The Terms page calls this.
export const fetchTerms = (options = {}) =>
  apiRequest('/api/policy/terms', options);

// fetchBenawa loads the Benawa University text shown on the About page.
// options can include an AbortSignal. If this call fails, the About page still shows the directory stats.
export const fetchBenawa = (options = {}) =>
  apiRequest('/api/policy/benawa', options);
