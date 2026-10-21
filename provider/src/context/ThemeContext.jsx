import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

// STORAGE_KEY is the localStorage name for light or dark. index.html reads the same key before React loads.
const STORAGE_KEY = "bk-provider-theme";
// THEMES is the only two values this app accepts. Anything else is ignored.
const THEMES = ["light", "dark"];

// ThemeContext shares the appearance with the toggle button. null means a component forgot the provider.
const ThemeContext = createContext(null);

// readStoredTheme returns the saved theme, or "light" when nothing valid is stored.
const readStoredTheme = () => {
  try {
    // stored is "light", "dark", or null when the key is missing.
    const stored = localStorage.getItem(STORAGE_KEY);
    if (THEMES.includes(stored)) {
      return stored;
    }
  } catch {
    // localStorage can throw in private browsing. Fall through to light.
  }
  return "light";
};

// applyTheme paints the chosen theme onto the document before the components re-render.
// theme is "light" or "dark".
const applyTheme = (theme) => {
  // root is the <html> element. The dark class is what index.css uses for dark colors.
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.dataset.theme = theme;
  // meta is the browser theme-color tag. Dark uses a near-black bar. Light uses the site blue.
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute("content", theme === "dark" ? "#0b1220" : "#3b82f6");
  }
};

// ThemeProvider holds light or dark for the whole app. children is the rest of the React tree.
export const ThemeProvider = ({ children }) => {
  // theme is the current appearance. setThemeState is the raw setter. Pages use setTheme instead.
  const [theme, setThemeState] = useState(readStoredTheme);

  useEffect(() => {
    applyTheme(theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Saving can fail in private browsing. The theme still applies for this visit.
    }
  }, [theme]);

  // setTheme switches to an exact theme. next must be "light" or "dark". Other values are ignored.
  const setTheme = useCallback((next) => {
    if (THEMES.includes(next)) {
      setThemeState(next);
    }
  }, []);

  // toggleTheme flips light to dark and dark to light. The header icon button calls this.
  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === "light" ? "dark" : "light"));
  }, []);

  // value is the object every useTheme() caller receives.
  const value = useMemo(
    () => ({
      theme,
      setTheme,
      toggleTheme,
      // isDark is a shortcut for theme === "dark".
      isDark: theme === "dark",
    }),
    [theme, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

// useTheme reads the appearance. It throws if it is used outside ThemeProvider.
export const useTheme = () => {
  // context is the value from the nearest ThemeProvider, or null when there is none.
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
