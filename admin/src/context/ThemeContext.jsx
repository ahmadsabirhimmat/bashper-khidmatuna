import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

// localStorage key that remembers the admin UI theme choice.
const STORAGE_KEY = 'bk-admin-theme';
// Allowed theme identifiers for the admin panel.
const THEMES = ['dark', 'light'];

// React context that holds the active theme and theme helpers.
const ThemeContext = createContext(null);

// Reads the saved theme from localStorage, defaulting to dark.
const readStoredTheme = () => {
  try {
    // Raw theme name previously stored by the theme switcher.
    const stored = localStorage.getItem(STORAGE_KEY);
    if (THEMES.includes(stored)) {
      return stored;
    }
  } catch {
    // ignore
  }
  return 'dark';
};

// Applies the theme to the document root and optional theme-color meta tag.
const applyTheme = (theme) => {
  document.documentElement.dataset.theme = theme;
  // Browser chrome color meta tag, if present in index.html.
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', theme === 'light' ? '#eef2f8' : '#050915');
  }
};

// Provides theme state and toggle helpers to the admin component tree.
export const ThemeProvider = ({ children }) => {
  // Active theme name: dark or light.
  const [theme, setThemeState] = useState(readStoredTheme);

  // Keeps the DOM theme attribute and localStorage in sync with theme state.
  useEffect(() => {
    applyTheme(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Sets the theme when the next value is one of the allowed THEMES.
  const setTheme = useCallback((next) => {
    if (THEMES.includes(next)) {
      setThemeState(next);
    }
  }, []);

  // Flips between light and dark themes.
  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  // Memoized context value exposed to consumers via useTheme.
  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme, isLight: theme === 'light' }),
    [theme, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

// Hook that reads ThemeContext and throws if used outside ThemeProvider.
export const useTheme = () => {
  // Theme context value; must be provided by ThemeProvider above.
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
