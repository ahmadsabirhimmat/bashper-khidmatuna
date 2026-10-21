import { useCallback, useRef, useState } from "react";
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { useAppContext } from "@/src/context/AppContext";
import PasswordInput from "@/src/components/PasswordInput";
import AuthScreenLayout from "@/src/components/AuthScreenLayout";
import AuthTextField from "@/src/components/AuthTextField";
import AppDialog from "@/src/components/AppDialog";
import GoogleSignInButton from "@/src/components/GoogleSignInButton";

// Login screen for email/password and Google sign-in.
const LoginScreen = () => {
  // Expo Router instance used after successful login or OTP routing.
  const router = useRouter();
  // Auth actions, translations, and theme colors from app context.
  const { login, loginWithGoogle, t, colors } = useAppContext();
  // Email address entered on the login form.
  const [email, setEmail] = useState("");
  // Password entered on the login form.
  const [password, setPassword] = useState("");
  // True while the email/password login request is running.
  const [loading, setLoading] = useState(false);
  // True while Google sign-in is completing.
  const [googleLoading, setGoogleLoading] = useState(false);
  // Error dialog message shown after a failed sign-in attempt.
  const [errorMessage, setErrorMessage] = useState("");
  // Marks the password field as invalid after a failed login.
  const [passwordInvalid, setPasswordInvalid] = useState(false);
  // Ref used to focus the password field from the email field.
  const passwordRef = useRef<TextInput>(null);

  // Clears the login error dialog message.
  const dismissError = () => setErrorMessage("");
  // True when either email or Google login is in progress.
  const busy = loading || googleLoading;

  // Handles a successful Google auth payload by signing in and opening profile.
  const handleGoogleSuccess = useCallback(
    async (payload: Parameters<typeof loginWithGoogle>[0]) => {
      try {
        setGoogleLoading(true);
        setErrorMessage("");
        await loginWithGoogle(payload);
        router.replace("/(tabs)/profile");
      } catch (error) {
        if (Platform.OS !== "web") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
        }
        setErrorMessage(error instanceof Error ? error.message : t("googleFailedTitle"));
      } finally {
        setGoogleLoading(false);
      }
    },
    [loginWithGoogle, router, t]
  );

  // Submits email/password login and routes to OTP or the profile tab.
  const handleSubmit = async () => {
    try {
      setLoading(true);
      setErrorMessage("");
      setPasswordInvalid(false);
      // Login outcome, which may require OTP verification.
      const result = await login(email.trim(), password);
      if (result.requiresOtp) {
        router.push("/auth/otp");
        return;
      }
      router.replace("/(tabs)/profile");
    } catch (error) {
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
      }
      setErrorMessage(error instanceof Error ? error.message : t("loginFailedTitle"));
      setPasswordInvalid(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AuthScreenLayout
        title={t("login")}
        subtitle={t("loginSubtitle")}
        footer={
          <Pressable style={styles.footerLink} onPress={() => router.push("/auth/signup" as const)}>
            <Text style={[styles.footerMuted, { color: colors.textSecondary }]}>{t("noAccount")} </Text>
            <Text style={[styles.footerAction, { color: colors.primary }]}>{t("signup")}</Text>
          </Pressable>
        }
      >
        <AuthTextField
          label={t("emailPlaceholder")}
          icon="mail-outline"
          placeholder={t("emailPlaceholder")}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          blurOnSubmit={false}
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        <PasswordInput
          ref={passwordRef}
          label={t("passwordPlaceholder")}
          placeholder={t("passwordPlaceholder")}
          value={password}
          error={passwordInvalid}
          onChangeText={(value) => {
            setPassword(value);
            if (passwordInvalid) {
              setPasswordInvalid(false);
            }
          }}
          autoComplete="password"
          textContentType="password"
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
        />
        <Pressable style={styles.forgotWrap} onPress={() => router.push("/auth/forgot-password")}>
          <Text style={[styles.forgot, { color: colors.primary }]}>{t("forgotTitle")}</Text>
        </Pressable>
        <Pressable
          style={[styles.primaryBtn, { backgroundColor: colors.primary, opacity: busy ? 0.7 : 1 }]}
          onPress={handleSubmit}
          disabled={busy}
        >
          {loading ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.primaryText}>{t("submit")}</Text>}
        </Pressable>
        <View style={styles.dividerRow}>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Text style={[styles.dividerText, { color: colors.textMuted }]}>{t("orContinueWith")}</Text>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
        </View>
        <GoogleSignInButton
          loading={googleLoading}
          disabled={busy}
          onSuccess={handleGoogleSuccess}
          onError={setErrorMessage}
        />
        <View style={[styles.hint, { backgroundColor: colors.primarySoft }]}>
          <Text style={[styles.hintText, { color: colors.textSecondary }]}>
            {t("emergencyDisclaimerBody")}
          </Text>
        </View>
      </AuthScreenLayout>
      <AppDialog
        visible={Boolean(errorMessage)}
        variant="error"
        icon="lock-closed"
        title={t("loginFailedTitle")}
        message={errorMessage}
        confirmLabel={t("tryAgain")}
        onConfirm={dismissError}
      />
    </>
  );
};

// Layout styles for the login screen.
const styles = StyleSheet.create({
  forgotWrap: {
    alignSelf: "flex-end",
    marginBottom: 18,
    marginTop: -4,
  },
  forgot: {
    fontSize: 13,
    fontWeight: "700",
  },
  primaryBtn: {
    minHeight: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 16,
  },
  divider: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    fontSize: 12,
    fontWeight: "700",
    textTransform: "lowercase",
  },
  primaryText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 16,
    letterSpacing: 0.2,
  },
  hint: {
    marginTop: 16,
    marginBottom: 12,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  hintText: {
    fontSize: 12,
    lineHeight: 18,
  },
  footerLink: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    paddingVertical: 8,
  },
  footerMuted: {
    fontSize: 14,
  },
  footerAction: {
    fontSize: 14,
    fontWeight: "800",
  },
});

export default LoginScreen;
