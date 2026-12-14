import "@/global.css";
import { useEffect, useMemo, useRef, useState } from "react";
import { Platform, StatusBar as RNStatusBar, StyleSheet, View } from "react-native";
import { StatusBar } from "expo-status-bar";
import { usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import * as SystemUI from "expo-system-ui";
import { DarkTheme, DefaultTheme, ThemeProvider } from "expo-router/react-navigation";
import { SafeAreaProvider, initialWindowMetrics } from "react-native-safe-area-context";
import { AppProvider, useAppContext } from "@/src/context/AppContext";
import AppNavigator from "@/src/navigation/AppNavigator";
import AppSplash, { SPLASH_NAVY } from "@/src/components/AppSplash";
import CopyToast from "@/src/components/CopyToast";
import StatusBarFill, { statusBarFillColor } from "@/src/components/StatusBarFill";
import { hideNativeSplash } from "@/src/components/nativeSplash";

SplashScreen.preventAutoHideAsync().catch(() => undefined);

// Minimum time the branded splash stays visible so the logo does not flash away.
const MIN_SPLASH_MS = 1200;

// Inner root shell that owns splash timing, themed navigation, and status-bar chrome.
const RootShell = () => {
  const { colors, themeMode, isReady } = useAppContext();
  // Whether the in-app branded splash overlay is still covering the navigator.
  const [showSplash, setShowSplash] = useState(true);
  // Timestamp when this shell mounted, used to enforce MIN_SPLASH_MS.
  // Filled in by the splash effect so no impure call runs during render.
  const mountedAt = useRef(0);
  // Current route path so the system UI background can refresh on navigation.
  const pathname = usePathname();
  // Status-bar / chrome fill color for splash vs light/dark theme.
  const barColor = statusBarFillColor(themeMode, showSplash, SPLASH_NAVY, colors.surface);
  // React Navigation theme object synced to app colors and bar background.
  const navigationTheme = useMemo(
    () => ({
      ...(themeMode === "dark" ? DarkTheme : DefaultTheme),
      colors: {
        ...(themeMode === "dark" ? DarkTheme.colors : DefaultTheme.colors),
        primary: colors.primary,
        background: barColor,
        card: barColor,
        text: colors.text,
        border: colors.border,
        notification: colors.accent,
      },
    }),
    [barColor, colors, themeMode]
  );

  useEffect(() => {
    if (!isReady) {
      return;
    }

    // First ready state records the mount time that the splash timer counts from.
    if (!mountedAt.current) {
      mountedAt.current = Date.now();
    }
    // Remaining ms until the splash has been visible for at least MIN_SPLASH_MS.
    const remaining = Math.max(0, MIN_SPLASH_MS - (Date.now() - mountedAt.current));
    // Timer that hides the native and in-app splash once the app is ready.
    const timer = setTimeout(() => {
      hideNativeSplash();
      setShowSplash(false);
    }, remaining);

    return () => clearTimeout(timer);
  }, [isReady]);

  useEffect(() => {
    // Failsafe that forces splash dismissal if readiness never arrives.
    const failsafe = setTimeout(() => {
      hideNativeSplash();
      setShowSplash(false);
    }, 4000);
    return () => clearTimeout(failsafe);
  }, []);

  useEffect(() => {
    // Light mode uses dark icons so the clock, battery, and notifications stay visible on white.
    const apply = () => {
      const lightIcons = showSplash || themeMode === "dark";
      RNStatusBar.setBarStyle(lightIcons ? "light-content" : "dark-content", true);
      if (Platform.OS === "android") {
        RNStatusBar.setTranslucent(true);
        RNStatusBar.setBackgroundColor("transparent");
      }
    };
    apply();
    // Re-apply after navigation, which can reset the icon color on the next frame.
    const frame = requestAnimationFrame(apply);
    const later = setTimeout(apply, 120);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(later);
    };
  }, [showSplash, themeMode, pathname]);

  useEffect(() => {
    // Applies the current bar color to the native system UI background.
    const apply = () => {
      void SystemUI.setBackgroundColorAsync(barColor);
    };
    apply();
    // Animation frame used to re-apply after the next paint.
    const frame = requestAnimationFrame(apply);
    // Delayed re-apply for platforms that ignore the immediate SystemUI update.
    const later = setTimeout(apply, 120);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(later);
    };
  }, [barColor, pathname]);

  return (
    <View style={[styles.root, { backgroundColor: barColor }]}>
      <StatusBar style={showSplash || themeMode === "dark" ? "light" : "dark"} />
      <View
        pointerEvents={showSplash ? "none" : "auto"}
        style={[styles.safeArea, { backgroundColor: barColor }, showSplash ? styles.hiddenUnderSplash : null]}
      >
        <ThemeProvider value={navigationTheme}>
          <AppNavigator />
        </ThemeProvider>
        {showSplash ? null : <CopyToast />}
      </View>
      <StatusBarFill color={barColor} />
      {showSplash ? <AppSplash onReady={hideNativeSplash} /> : null}
    </View>
  );
};

// Root Expo Router layout that wraps the app in safe-area and global providers.
export default function RootLayout() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <AppProvider>
        <RootShell />
      </AppProvider>
    </SafeAreaProvider>
  );
}

// Layout styles for the root shell container and splash-hidden navigator.
const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  hiddenUnderSplash: {
    opacity: 0,
  },
});
