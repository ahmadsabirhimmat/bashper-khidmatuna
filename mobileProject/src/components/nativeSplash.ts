import * as SplashScreen from "expo-splash-screen";

// Tracks whether the native splash has already been hidden this session.
let hidden = false;

/** Hide the native splash once. Safe to call again after Fast Refresh. */
export const hideNativeSplash = () => {
  if (hidden) {
    return;
  }
  hidden = true;
  try {
    const result = SplashScreen.hideAsync();
    if (result && typeof result.then === "function") {
      result.catch(() => undefined);
    }
  } catch {
    // Native splash is already gone (common after reload).
  }
};
