import { createContext, useContext } from "react";

// LanguageContext shares the current language and the translate function with every page.
// Kept apart from LanguageProvider so the provider module exports only components.
export const LanguageContext = createContext(undefined);

// useLanguage reads the language and translate. It throws if it is used outside LanguageProvider.
export const useLanguage = () => {
  // context is the value from the nearest LanguageProvider, or undefined when there is none.
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
};
