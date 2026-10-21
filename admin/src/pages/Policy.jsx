import { fetchPolicy, updatePolicy } from '../api/site.js';
import LegalDocumentPage from './LegalDocument.jsx';

// Translation-key map for the privacy policy CMS editor labels and status messages.
const POLICY_COPY = {
  eyebrow: 'policyEyebrow',
  title: 'policyTitle',
  hint: 'policyHint',
  loadError: 'loadPolicyError',
  saved: 'policySaved',
  saveError: 'savePolicyError',
  loading: 'loadingPolicy',
  save: 'savePolicy',
};

// Thin wrapper that opens the shared legal-document editor for the privacy policy.
const PolicyPage = () => (
  <LegalDocumentPage fetchDoc={fetchPolicy} updateDoc={updatePolicy} copyKeys={POLICY_COPY} />
);

export default PolicyPage;
