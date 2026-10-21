// ThemeMode is the two appearances the phone can use.
export type ThemeMode = "light" | "dark";

// AppColors is the set of color names screens use instead of hard-coded hex values.
export type AppColors = {
  // background is the page. surface is a card. surfaceAlt is a second card shade.
  background: string;
  surface: string;
  surfaceAlt: string;
  // text is the main writing. textSecondary and textMuted are quieter lines.
  text: string;
  textSecondary: string;
  textMuted: string;
  // primary is the main blue. primarySoft is the pale blue behind icons.
  primary: string;
  primarySoft: string;
  border: string;
  // danger and dangerSoft are the red used for delete and errors.
  danger: string;
  dangerSoft: string;
  success: string;
  // hero colors are the dark banner at the top of some screens.
  hero: string;
  heroText: string;
  heroMuted: string;
  inputBg: string;
  // tabBar is the bottom bar. tabInactive is an unselected tab.
  tabBar: string;
  tabInactive: string;
  overlay: string;
  chipBg: string;
  // accent is the small highlight color, used for stickers and toasts.
  accent: string;
  accentSoft: string;
};

// lightColors is the palette used when themeMode is light.
export const lightColors: AppColors = {
  background: "#F3F6FB",
  surface: "#FFFFFF",
  surfaceAlt: "#EEF3FA",
  text: "#0B1F3A",
  textSecondary: "#5A6B86",
  textMuted: "#8A9BB3",
  primary: "#1A63F4",
  primarySoft: "#EAF1FF",
  border: "#E2EAF6",
  danger: "#E11D48",
  dangerSoft: "#FFF1F3",
  success: "#0F9F6E",
  hero: "#071A36",
  heroText: "#FFFFFF",
  heroMuted: "rgba(255,255,255,0.74)",
  inputBg: "#F7F9FD",
  tabBar: "#FFFFFF",
  tabInactive: "#90A0B8",
  overlay: "rgba(255,255,255,0.10)",
  chipBg: "#F3F6FB",
  accent: "#FF4D3A",
  accentSoft: "#FFECE9",
};

// darkColors is the palette used when themeMode is dark.
export const darkColors: AppColors = {
  background: "#070E1A",
  surface: "#121B2C",
  surfaceAlt: "#182338",
  text: "#F2F6FC",
  textSecondary: "#A7B6CE",
  textMuted: "#7C8BA6",
  primary: "#5B9BFF",
  primarySoft: "#1A2744",
  border: "#24324A",
  danger: "#FF6B81",
  dangerSoft: "#2C1720",
  success: "#34D399",
  hero: "#0A1426",
  heroText: "#FFFFFF",
  heroMuted: "rgba(255,255,255,0.70)",
  inputBg: "#182338",
  tabBar: "#0E1626",
  tabInactive: "#7C8BA6",
  overlay: "rgba(255,255,255,0.08)",
  chipBg: "#182338",
  accent: "#FF6A57",
  accentSoft: "#3A1D1A",
};

// getColors returns the palette for the active mode. AppContext stores the result as colors.
export const getColors = (mode: ThemeMode): AppColors =>
  mode === "dark" ? darkColors : lightColors;
