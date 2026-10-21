import { fetchBenawa, updateBenawa } from '../api/site.js';
import LegalDocumentPage from './LegalDocument.jsx';

// Translation-key map for the Benawa University CMS editor labels and status messages.
const BENAWA_COPY = {
  eyebrow: 'benawaEyebrow',
  title: 'benawaTitle',
  hint: 'benawaHint',
  loadError: 'loadBenawaError',
  saved: 'benawaSaved',
  saveError: 'saveBenawaError',
  loading: 'loadingBenawa',
  save: 'saveBenawa',
};

// Thin wrapper that opens the shared legal-document editor for the Benawa about page.
const BenawaPage = () => (
  <LegalDocumentPage fetchDoc={fetchBenawa} updateDoc={updateBenawa} copyKeys={BENAWA_COPY} />
);

export default BenawaPage;
