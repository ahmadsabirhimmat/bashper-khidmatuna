import { useLanguage } from '../../context/LanguageContext.jsx';

// Placeholder block when a list or table has no rows; falls back to translated default title and description.
const EmptyState = ({ title, description }) => {
  // Translator for default empty-state copy when props are omitted.
  const { t } = useLanguage();
  // Title shown in the empty panel (prop or localized default).
  const resolvedTitle = title || t('emptyDefaultTitle');
  // Supporting description under the title (prop or localized default).
  const resolvedDescription = description || t('emptyDefaultDesc');
  return (
    <div className="empty-state">
      <p className="empty-state__title">{resolvedTitle}</p>
      <p className="empty-state__description">{resolvedDescription}</p>
    </div>
  );
};

export default EmptyState;
