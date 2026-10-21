import { useLanguage } from '../../context/LanguageContext.jsx';

// Maps status / priority strings to badge color modifier classes.
const palette = {
  approved: 'badge--positive',
  active: 'badge--positive',
  pending: 'badge--amber',
  rejected: 'badge--danger',
  suspended: 'badge--danger',
  open: 'badge--info',
  assigned: 'badge--violet',
  resolved: 'badge--positive',
  cancelled: 'badge--muted',
  high: 'badge--danger',
  medium: 'badge--amber',
  low: 'badge--muted',
  critical: 'badge--danger',
  new: 'badge--info',
  in_progress: 'badge--amber',
  closed: 'badge--positive',
};

// Colored status chip that localizes the label via tStatus for providers, calls, and related records.
const StatusBadge = ({ value }) => {
  // Status translator from the language context.
  const { tStatus } = useLanguage();
  if (!value) {
    return null;
  }
  // Lowercased status key used for palette lookup and translation.
  const normalized = value.toLowerCase();
  // CSS tone class for this status, or muted when unknown.
  const tone = palette[normalized] || 'badge--muted';
  return <span className={`badge ${tone}`}>{tStatus(normalized)}</span>;
};

export default StatusBadge;
