import { useEffect, useState } from 'react';
import { useLanguage } from '../context/LanguageContext.jsx';

// Builds an empty English / Pashto / Dari string map for localized CMS fields.
const emptyLocalized = () => ({ en: '', ps: '', dr: '' });
// Builds one empty policy/terms section with blank heading and body in all languages.
const emptySection = () => ({ heading: emptyLocalized(), body: emptyLocalized() });

// Renders EN/PS/DR inputs (or textareas) for one localized string field.
const LocalizedFields = ({ label, name, values, onChange, multiline = false }) => (
  <fieldset className="site-contact-fieldset">
    <legend>{label}</legend>
    <div className="site-contact-grid">
      {['en', 'ps', 'dr'].map((lang) => (
        <label key={lang}>
          <span>{lang.toUpperCase()}</span>
          {multiline ? (
            <textarea
              rows={5}
              dir={lang === 'en' ? 'ltr' : 'rtl'}
              value={values?.[lang] || ''}
              onChange={(event) => onChange(name, lang, event.target.value)}
              placeholder={`${label} (${lang.toUpperCase()})`}
            />
          ) : (
            <input
              type="text"
              dir={lang === 'en' ? 'ltr' : 'rtl'}
              value={values?.[lang] || ''}
              onChange={(event) => onChange(name, lang, event.target.value)}
              placeholder={`${label} (${lang.toUpperCase()})`}
            />
          )}
        </label>
      ))}
    </div>
  </fieldset>
);

// Shared CMS editor used by Policy, Terms, and Benawa to load and save multilingual documents.
const LegalDocumentPage = ({ fetchDoc, updateDoc, copyKeys }) => {
  const { t } = useLanguage();
  // Page title strings in English, Pashto, and Dari.
  const [title, setTitle] = useState(emptyLocalized());
  // Page subtitle strings in all three languages.
  const [subtitle, setSubtitle] = useState(emptyLocalized());
  // Ordered list of heading/body section blocks for the document.
  const [sections, setSections] = useState([emptySection()]);
  // True while the document is being fetched from the API.
  const [loading, setLoading] = useState(true);
  // True while a save request is in flight.
  const [saving, setSaving] = useState(false);
  // Error message shown when load or save fails.
  const [error, setError] = useState('');
  // Success message shown after a successful save.
  const [success, setSuccess] = useState('');

  // Copies API document data into local title, subtitle, and sections state.
  const applyDocument = (data) => {
    setTitle({ ...emptyLocalized(), ...(data.title || {}) });
    setSubtitle({ ...emptyLocalized(), ...(data.subtitle || {}) });
    const nextSections = Array.isArray(data.sections) && data.sections.length
      ? data.sections.map((section) => ({
          heading: { ...emptyLocalized(), ...(section.heading || {}) },
          body: { ...emptyLocalized(), ...(section.body || {}) },
        }))
      : [emptySection()];
    setSections(nextSections);
  };

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    fetchDoc({ signal: controller.signal })
      .then(applyDocument)
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message || t(copyKeys.loadError));
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [t, fetchDoc, copyKeys.loadError]);

  // Returns a change handler that updates one language value on title or subtitle.
  const handleLocalized = (setter) => (field, lang, value) => {
    setter((prev) => ({ ...prev, [lang]: value }));
  };

  // Updates one language value inside a section's heading or body field.
  const handleSectionChange = (index, field, lang, value) => {
    setSections((prev) =>
      prev.map((section, i) =>
        i === index
          ? {
              ...section,
              [field]: {
                ...section[field],
                [lang]: value,
              },
            }
          : section
      )
    );
  };

  // Appends a new blank section to the document.
  const addSection = () => {
    setSections((prev) => [...prev, emptySection()]);
  };

  // Removes a section by index, keeping at least one section.
  const removeSection = (index) => {
    setSections((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  // Saves the current title, subtitle, and sections through the provided update API.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const saved = await updateDoc({ title, subtitle, sections });
      applyDocument(saved);
      setSuccess(t(copyKeys.saved));
    } catch (err) {
      setError(err.message || t(copyKeys.saveError));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="stack">
      <section className="panel">
        <div className="panel__header">
          <div>
            <p className="panel__eyebrow">{t(copyKeys.eyebrow)}</p>
            <h3>{t(copyKeys.title)}</h3>
          </div>
          <p>{t(copyKeys.hint)}</p>
        </div>

        {loading ? <p>{t(copyKeys.loading)}</p> : null}
        {error ? <p className="form-error">{error}</p> : null}
        {success ? <p className="form-success">{success}</p> : null}

        {!loading ? (
          <form className="site-contact-form" onSubmit={handleSubmit}>
            <LocalizedFields
              label={t('pageTitle')}
              name="title"
              values={title}
              onChange={(name, lang, value) => handleLocalized(setTitle)(name, lang, value)}
            />
            <LocalizedFields
              label={t('pageSubtitle')}
              name="subtitle"
              values={subtitle}
              onChange={(name, lang, value) => handleLocalized(setSubtitle)(name, lang, value)}
              multiline
            />

            {sections.map((section, index) => (
              <div key={`legal-section-${index}`} className="policy-section">
                <div className="policy-section__header">
                  <p>{t('policySection', { count: index + 1 })}</p>
                  {sections.length > 1 ? (
                    <button type="button" className="ghost" onClick={() => removeSection(index)}>
                      {t('removePolicySection')}
                    </button>
                  ) : null}
                </div>
                <LocalizedFields
                  label={t('policyHeading')}
                  name="heading"
                  values={section.heading}
                  onChange={(name, lang, value) => handleSectionChange(index, name, lang, value)}
                />
                <LocalizedFields
                  label={t('policyBody')}
                  name="body"
                  values={section.body}
                  onChange={(name, lang, value) => handleSectionChange(index, name, lang, value)}
                  multiline
                />
              </div>
            ))}

            <div className="site-contact-actions policy-actions">
              <button type="button" className="ghost" onClick={addSection}>
                {t('addPolicySection')}
              </button>
              <button className="primary" type="submit" disabled={saving}>
                {saving ? t('saving') : t(copyKeys.save)}
              </button>
            </div>
          </form>
        ) : null}
      </section>
    </div>
  );
};

export default LegalDocumentPage;
