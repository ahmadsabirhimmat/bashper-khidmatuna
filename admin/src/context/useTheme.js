import { createContext, useContext } from 'react';

// React context that holds the active theme and theme helpers.
// Kept apart from ThemeProvider so the provider module exports only components.
export const ThemeContext = createContext(null);

// Hook that reads ThemeContext and throws if used outside ThemeProvider.
export const useTheme = () => {
  // Theme context value; must be provided by ThemeProvider above.
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
