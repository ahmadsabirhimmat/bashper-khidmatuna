import { createContext, useContext } from 'react';

// React context that holds the active language and translation helpers.
// Kept apart from LanguageProvider so the provider module exports only components.
export const LanguageContext = createContext(null);

// Hook that reads LanguageContext and throws if used outside LanguageProvider.
export const useLanguage = () => {
  // Language context value; must be provided by LanguageProvider above.
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
