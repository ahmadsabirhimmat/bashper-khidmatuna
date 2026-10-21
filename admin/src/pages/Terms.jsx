import { fetchTerms, updateTerms } from '../api/site.js';
import LegalDocumentPage from './LegalDocument.jsx';

// Translation-key map for the terms of service CMS editor labels and status messages.
const TERMS_COPY = {
  eyebrow: 'termsEyebrow',
  title: 'termsTitle',
  hint: 'termsHint',
  loadError: 'loadTermsError',
  saved: 'termsSaved',
  saveError: 'saveTermsError',
  loading: 'loadingTerms',
  save: 'saveTerms',
};

// Thin wrapper that opens the shared legal-document editor for the terms of service.
const TermsPage = () => (
  <LegalDocumentPage fetchDoc={fetchTerms} updateDoc={updateTerms} copyKeys={TERMS_COPY} />
);

export default TermsPage;
