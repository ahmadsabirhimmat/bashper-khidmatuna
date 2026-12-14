import { createContext, useContext } from "react";

// ThemeContext shares the appearance with the toggle button. null means a component forgot the provider.
// Kept apart from ThemeProvider so the provider module exports only components.
export const ThemeContext = createContext(null);

// useTheme reads the appearance. It throws if it is used outside ThemeProvider.
export const useTheme = () => {
  // context is the value from the nearest ThemeProvider, or null when there is none.
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
