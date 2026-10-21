import { Platform } from "react-native";
import { Stack } from "expo-router";
import { getHeaderTitle } from "expo-router/react-navigation";
import { useAppContext } from "@/src/context/AppContext";
import StackAppBar from "@/src/components/StackAppBar";
import { statusBarFillColor } from "@/src/components/StatusBarFill";
import { useSafeLayout } from "@/src/theme/safeLayout";
import { isExpoGo } from "@/src/utils/expoEnv";

// Root stack navigator that registers app screens and themed stack headers.
const AppNavigator = () => {
  const { t, colors, themeMode } = useAppContext();
  // Horizontal safe insets applied to stack screen content padding.
  const { left, right } = useSafeLayout();
  // Background color for the status bar and stack header chrome.
  const barColor = statusBarFillColor(themeMode, false, "", colors.surface);
  // Status bar content style for light vs dark theme (skipped in Expo Go).
  const statusBarStyle = themeMode === "light" ? "dark" : "light";

  return (
    <Stack
      screenOptions={{
        header: ({ options, route, back, navigation }) => (
          <StackAppBar
            title={getHeaderTitle(options, route.name)}
            canGoBack={Boolean(back)}
            onBack={navigation.goBack}
            backgroundColor={barColor}
            tintColor={colors.text}
            titleAlign={options.headerTitleAlign === "center" ? "center" : "left"}
            shadowVisible={themeMode === "light"}
          />
        ),
        headerStyle: { backgroundColor: barColor },
        headerTintColor: colors.text,
        headerTitleStyle: { fontWeight: "700", color: colors.text },
        contentStyle: { backgroundColor: barColor, paddingLeft: left, paddingRight: right },
        headerShadowVisible: false,
        // Expo Go on iOS cannot change this. Android always needs dark icons in light mode.
        ...(Platform.OS === "ios" && isExpoGo ? null : { statusBarStyle }),
        // Draw behind the Android status bar so the app bar padding is the only top gap.
        ...(Platform.OS === "android"
          ? { statusBarTranslucent: true, unstable_headerInsets: { top: false } }
          : null),
      }}
    >
      <Stack.Screen
        name="(tabs)"
        options={{ headerShown: false, contentStyle: { backgroundColor: barColor } }}
      />
      <Stack.Screen
        name="category/[type]"
        options={{
          title: t("categoriesTitle"),
          contentStyle: {
            flex: 1,
            backgroundColor: colors.background,
            paddingLeft: left,
            paddingRight: right,
          },
        }}
      />
      <Stack.Screen name="contact/[id]" options={{ title: t("contactDetails") }} />
      <Stack.Screen
        name="auth/login"
        options={{ title: t("login"), presentation: "modal", headerTitleAlign: "center" }}
      />
      <Stack.Screen
        name="auth/signup"
        options={{ title: t("signup"), presentation: "modal", headerTitleAlign: "center" }}
      />
      <Stack.Screen
        name="auth/otp"
        options={{ title: t("otpTitle"), presentation: "modal", headerTitleAlign: "center" }}
      />
      <Stack.Screen
        name="auth/forgot-password"
        options={{ title: t("forgotTitle"), presentation: "modal", headerTitleAlign: "center" }}
      />
      <Stack.Screen
        name="auth/google"
        options={{ headerShown: false, animation: "none" }}
      />
      <Stack.Screen
        name="about"
        options={{ title: t("aboutTitle"), headerTitleAlign: "center" }}
      />
      <Stack.Screen
        name="account"
        options={{ title: t("accountDetails"), headerTitleAlign: "center" }}
      />
      <Stack.Screen
        name="privacy"
        options={{ title: t("privacyTitle"), headerTitleAlign: "center" }}
      />
      <Stack.Screen
        name="terms"
        options={{ title: t("termsTitle"), headerTitleAlign: "center" }}
      />
    </Stack>
  );
};

export default AppNavigator;
