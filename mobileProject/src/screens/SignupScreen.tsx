import { useCallback, useState } from "react";
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import { useAppContext } from "@/src/context/AppContext";
import { isValidAfghanPhone } from "@/src/utils/helpers";
import PasswordInput from "@/src/components/PasswordInput";
import AuthScreenLayout from "@/src/components/AuthScreenLayout";
import AuthTextField from "@/src/components/AuthTextField";
import AppDialog from "@/src/components/AppDialog";
import GoogleSignInButton from "@/src/components/GoogleSignInButton";

// Signup screen for creating a beneficiary account or signing up with Google.
const SignupScreen = () => {
  // Expo Router instance used after signup, OTP, or legal-page navigation.
  const router = useRouter();
  // Registration and Google auth actions plus translations and colors.
  const { register, loginWithGoogle, t, colors } = useAppContext();
  // Email address entered on the signup form.
  const [email, setEmail] = useState("");
  // Password entered on the signup form.
  const [password, setPassword] = useState("");
  // Afghan phone number entered on the signup form.
  const [phoneNumber, setPhoneNumber] = useState("");
  // Full name entered on the signup form.
  const [fullName, setFullName] = useState("");
  // Whether the user accepted privacy and terms before signup.
  const [acceptedLegal, setAcceptedLegal] = useState(false);
  // True while the registration request is running.
  const [loading, setLoading] = useState(false);
  // True while Google signup/sign-in is completing.
  const [googleLoading, setGoogleLoading] = useState(false);
  // Error dialog message shown after a failed signup attempt.
  const [errorMessage, setErrorMessage] = useState("");
  // True when either email or Google signup is in progress.
  const busy = loading || googleLoading;

  // Shows a haptic error feedback and opens the signup error dialog.
  const showError = (message: string) => {
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => undefined);
    }
    setErrorMessage(message);
  };

  // Validates the form, registers the user, and routes to OTP or profile.
  const handleSubmit = async () => {
    if (!fullName.trim()) {
      showError(t("namePlaceholder"));
      return;
    }
    if (!email.trim().includes("@")) {
      showError(t("emailPlaceholder"));
      return;
    }
    if (!isValidAfghanPhone(phoneNumber)) {
      showError(t("phonePlaceholder"));
      return;
    }
    if (password.length < 8) {
      showError(t("passwordPlaceholder"));
      return;
    }
    if (!acceptedLegal) {
      showError(t("signupConsentRequired"));
      return;
    }
    try {
      setLoading(true);
      // Registration outcome, which may require OTP verification.
      const result = await register({
        email: email.trim(),
        password,
        phoneNumber: phoneNumber.trim(),
        fullName: fullName.trim(),
        role: "beneficiary",
      });
      if (result.requiresOtp) {
        router.push("/auth/otp");
        return;
      }
      router.replace("/(tabs)/profile");
    } catch (error) {
      showError(error instanceof Error ? error.message : t("signupFailedTitle"));
    } finally {
      setLoading(false);
    }
  };

  // Handles a successful Google auth payload after legal consent is accepted.
  const handleGoogleSuccess = useCallback(
    async (payload: Parameters<typeof loginWithGoogle>[0]) => {
      try {
        setGoogleLoading(true);
        await loginWithGoogle(payload);
        router.replace("/(tabs)/profile");
      } catch (error) {
        showError(error instanceof Error ? error.message : t("googleFailedTitle"));
      } finally {
        setGoogleLoading(false);
      }
    },
    [loginWithGoogle, router, t]
  );

  return (
    <>
    <AuthScreenLayout
      compact
      title={t("signup")}
      subtitle={t("signupSubtitle")}
      footer={
        <Pressable style={styles.footerLink} onPress={() => router.push("/auth/login" as const)}>
          <Text style={[styles.footerMuted, { color: colors.textSecondary }]}>{t("alreadyAccount")} </Text>
          <Text style={[styles.footerAction, { color: colors.primary }]}>{t("login")}</Text>
        </Pressable>
      }
    >
      <AuthTextField
        label={t("namePlaceholder")}
        icon="person-outline"
        placeholder={t("namePlaceholder")}
        value={fullName}
        onChangeText={setFullName}
        autoCapitalize="words"
        autoComplete="name"
        textContentType="name"
      />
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
      />
      <AuthTextField
        label={t("phonePlaceholder")}
        icon="call-outline"
        placeholder={t("phonePlaceholder")}
        value={phoneNumber}
        onChangeText={setPhoneNumber}
        keyboardType="phone-pad"
        autoComplete="tel"
        textContentType="telephoneNumber"
      />
      <PasswordInput
        label={t("passwordPlaceholder")}
        placeholder={t("passwordPlaceholder")}
        value={password}
        onChangeText={setPassword}
        autoComplete="password-new"
        textContentType="newPassword"
      />
      <View style={styles.consentRow}>
        <Pressable
          onPress={() => setAcceptedLegal((value) => !value)}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: acceptedLegal }}
          hitSlop={8}
        >
          <View
            style={[
              styles.checkbox,
              { borderColor: colors.primary },
              acceptedLegal ? { backgroundColor: colors.primary } : { backgroundColor: colors.inputBg },
            ]}
          >
            {acceptedLegal ? <Ionicons name="checkmark" size={14} color="#FFFFFF" /> : null}
          </View>
        </Pressable>
        <Text style={[styles.consentText, { color: colors.textSecondary }]}>
          {t("signupConsentPrefix")}
          <Text style={[styles.consentLink, { color: colors.primary }]} onPress={() => router.push("/privacy")}>
            {t("privacyTitle")}
          </Text>
          {t("signupConsentAnd")}
          <Text style={[styles.consentLink, { color: colors.primary }]} onPress={() => router.push("/terms")}>
            {t("termsTitle")}
          </Text>
          {t("signupConsentSuffix")}
        </Text>
      </View>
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
        onBeforePrompt={() => {
          if (!acceptedLegal) {
            showError(t("signupConsentRequired"));
            return false;
          }
          return true;
        }}
        onSuccess={handleGoogleSuccess}
        onError={showError}
      />
    </AuthScreenLayout>
      <AppDialog
        visible={Boolean(errorMessage)}
        variant="error"
        icon="person-circle"
        title={t("signupFailedTitle")}
        message={errorMessage}
        confirmLabel={t("tryAgain")}
        onConfirm={() => setErrorMessage("")}
      />
    </>
  );
};

// Layout styles for the signup screen.
const styles = StyleSheet.create({
  consentRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 18,
    marginTop: 2,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 2,
    marginTop: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  consentText: {
    flex: 1,
    lineHeight: 21,
    fontSize: 13,
  },
  consentLink: {
    fontWeight: "800",
  },
  primaryBtn: {
    minHeight: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  dividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginTop: 4,
    marginBottom: 4,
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

export default SignupScreen;
