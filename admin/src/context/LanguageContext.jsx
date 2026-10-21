import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { DISTRICT_LABELS, messages, SERVICE_LABELS, STATUS_LABELS } from '../i18n/messages.js';

// localStorage key that remembers the admin UI language choice.
const STORAGE_KEY = 'bk-admin-language';
// Supported language codes cycled in the language switcher: English, Pashto, Dari.
const LANGUAGE_CYCLE = ['en', 'ps', 'dr'];

// React context that holds the active language and translation helpers.
const LanguageContext = createContext(null);

// Replaces {name} placeholders in a message template with values from vars.
const interpolate = (template = '', vars = {}) =>
  String(template).replace(/\{(\w+)\}/g, (_, key) =>
    vars[key] === undefined || vars[key] === null ? `{${key}}` : String(vars[key])
  );

// Picks the best localized string from an { en, ps, dr } entry for the active language.
const pickLocalized = (entry, language) => {
  if (!entry) return '';
  if (language === 'ps') return entry.ps || entry.en || '';
  if (language === 'dr') return entry.dr || entry.ps || entry.en || '';
  return entry.en || entry.ps || entry.dr || '';
};

// Reads the saved language from localStorage, defaulting to English.
const readStoredLanguage = () => {
  try {
    // Raw language code previously stored by the language switcher.
    const stored = localStorage.getItem(STORAGE_KEY);
    if (LANGUAGE_CYCLE.includes(stored)) {
      return stored;
    }
  } catch {
    // ignore
  }
  return 'en';
};

// Provides language state, document direction, and t/translate helpers to the tree.
export const LanguageProvider = ({ children }) => {
  // Active UI language code: en, ps, or dr.
  const [language, setLanguageState] = useState(readStoredLanguage);

  // Keeps html dir/lang attributes and localStorage in sync with the active language.
  useEffect(() => {
    // Whether the current language should render right-to-left.
    const isRtl = language === 'ps' || language === 'dr';
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
    document.documentElement.lang = language === 'dr' ? 'fa' : language;
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // ignore
    }
  }, [language]);

  // Updates the language when the next code is one of the supported cycle values.
  const setLanguage = useCallback((next) => {
    if (LANGUAGE_CYCLE.includes(next)) {
      setLanguageState(next);
    }
  }, []);

  // Picks among three inline strings based on the active language (legacy helper).
  const translate = useCallback(
    (englishText = '', pashtoText = '', dariText = '') => {
      if (language === 'ps') {
        return pashtoText || englishText;
      }
      if (language === 'dr') {
        return dariText || pashtoText || englishText;
      }
      return englishText || pashtoText || dariText;
    },
    [language]
  );

  // Looks up a message key in the phrase book and interpolates optional vars.
  const t = useCallback(
    (key, vars) => {
      // Message table for the active language, falling back to English.
      const table = messages[language] || messages.en;
      // Raw template string for this key, or the key itself if missing.
      const raw = table[key] ?? messages.en[key] ?? key;
      return interpolate(raw, vars);
    },
    [language]
  );

  // Translates a service-type enum into the active language label.
  const tService = useCallback((type) => pickLocalized(SERVICE_LABELS[type], language) || type, [language]);
  // Translates a status enum into the active language label.
  const tStatus = useCallback((status) => pickLocalized(STATUS_LABELS[status], language) || status, [language]);
  // Translates a district name into the active language label.
  const tDistrict = useCallback(
    (district) => pickLocalized(DISTRICT_LABELS[district], language) || district,
    [language]
  );

  // BCP 47 locale string used when formatting dates for the active language.
  const dateLocale = language === 'dr' ? 'fa-AF' : language === 'ps' ? 'ps-AF' : 'en-US';

  // Memoized context value exposed to consumers via useLanguage.
  const value = useMemo(
    () => ({ language, setLanguage, translate, t, tService, tStatus, tDistrict, dateLocale }),
    [language, setLanguage, translate, t, tService, tStatus, tDistrict, dateLocale]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

// Hook that reads LanguageContext and throws if used outside LanguageProvider.
export const useLanguage = () => {
  // Language context value; must be provided by LanguageProvider above.
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
