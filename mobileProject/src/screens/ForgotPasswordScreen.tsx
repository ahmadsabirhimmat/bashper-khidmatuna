import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useAppContext } from "@/src/context/AppContext";
import {
  forgotPasswordRequest,
  resendOtpRequest,
  resetPasswordRequest,
  verifyOtpRequest,
} from "@/src/services/auth";
import PasswordInput from "@/src/components/PasswordInput";
import AuthScreenLayout from "@/src/components/AuthScreenLayout";
import AuthTextField from "@/src/components/AuthTextField";
import OtpCodeInput, { digitsOnlyOtp } from "@/src/components/OtpCodeInput";

// Wizard step for the forgot-password flow.
type Step = "email" | "otp" | "password";

// Forgot-password screen that emails an OTP then lets the user set a new password.
const ForgotPasswordScreen = () => {
  // Expo Router instance used to return to the login screen.
  const router = useRouter();
  // Translations and theme colors from the shared app context.
  const { t, colors } = useAppContext();
  // Current step in the email → OTP → new-password wizard.
  const [step, setStep] = useState<Step>("email");
  // Account email used for password reset.
  const [email, setEmail] = useState("");
  // Six-digit reset OTP entered by the user.
  const [code, setCode] = useState("");
  // Reset token returned after a successful OTP verification.
  const [resetToken, setResetToken] = useState("");
  // New password entered on the final step.
  const [password, setPassword] = useState("");
  // Confirmation of the new password.
  const [confirmPassword, setConfirmPassword] = useState("");
  // True while a forgot-password network request is running.
  const [loading, setLoading] = useState(false);
  // Error message shown when a step fails.
  const [error, setError] = useState("");
  // Informational success message for the current step.
  const [info, setInfo] = useState("");
  // Last OTP digits already submitted, used to avoid duplicate verify calls.
  const lastTried = useRef("");

  // Requests a password-reset OTP for the entered email.
  const handleSendCode = async () => {
    setError("");
    setInfo("");
    if (!email.trim().includes("@")) {
      setError(t("emailPlaceholder"));
      return;
    }
    setLoading(true);
    try {
      // API response after requesting a reset code.
      const response = await forgotPasswordRequest({
        email: email.trim().toLowerCase(),
        role: "beneficiary",
      });
      setEmail(response.email || email.trim().toLowerCase());
      setInfo(response.message || t("forgotSent"));
      setStep("otp");
      setCode("");
      lastTried.current = "";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  // Verifies the reset OTP and stores the returned reset token.
  const handleVerifyCode = async (nextCode = code) => {
    // Digits-only OTP string extracted from the entered code.
    const digits = digitsOnlyOtp(nextCode);
    setError("");
    setInfo("");
    if (!/^\d{6}$/.test(digits)) {
      setError(t("otpPlaceholder"));
      return;
    }
    if (loading || lastTried.current === digits) {
      return;
    }
    lastTried.current = digits;
    setCode(digits);
    setLoading(true);
    try {
      // OTP verification response expected to include a reset token.
      const response = await verifyOtpRequest({
        email,
        code: digits,
        purpose: "reset",
        role: "beneficiary",
      });
      if (!("resetToken" in response) || !response.resetToken) {
        throw new Error(t("forgotVerifyFailed"));
      }
      setResetToken(response.resetToken);
      setInfo(t("forgotCodeVerified"));
      setStep("password");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      lastTried.current = "";
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  // Updates the OTP input and auto-verifies when six digits are entered.
  const handleCodeChange = (value: string) => {
    // Digits-only OTP string from the input field as the user types.
    const digits = digitsOnlyOtp(value);
    setCode(digits);
    if (digits.length === 6) {
      void handleVerifyCode(digits);
    }
  };

  // Resends the password-reset OTP email.
  const handleResend = async () => {
    setError("");
    setInfo("");
    setLoading(true);
    try {
      await resendOtpRequest({ email, purpose: "reset", role: "beneficiary" });
      setInfo(t("otpSent"));
      setCode("");
      lastTried.current = "";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  // Submits the new password using the verified reset token.
  const handleResetPassword = async () => {
    setError("");
    setInfo("");
    if (password.length < 8) {
      setError(t("passwordPlaceholder"));
      return;
    }
    if (password !== confirmPassword) {
      setError(t("forgotPasswordMismatch"));
      return;
    }
    setLoading(true);
    try {
      // API response after updating the password.
      const response = await resetPasswordRequest({
        email,
        resetToken,
        password,
      });
      setInfo(response.message || t("forgotSuccess"));
      setTimeout(() => {
        router.replace("/auth/login");
      }, 900);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  // Runs the action for the current wizard step. It takes no event argument, so a
  // press event can never be read as a verification code.
  const handlePrimaryAction = () => {
    if (step === "email") {
      void handleSendCode();
      return;
    }
    if (step === "otp") {
      void handleVerifyCode();
      return;
    }
    void handleResetPassword();
  };

  // Screen title for the current forgot-password wizard step.
  const title =
    step === "email" ? t("forgotTitle") : step === "otp" ? t("forgotOtpTitle") : t("forgotNewPasswordTitle");
  // Screen subtitle for the current forgot-password wizard step.
  const subtitle =
    step === "email"
      ? t("forgotSubtitle")
      : step === "otp"
        ? t("otpSubtitle")
        : t("forgotNewPasswordSubtitle");

  return (
    <AuthScreenLayout
      title={title}
      subtitle={subtitle}
      footer={
        <Pressable style={styles.footerLink} onPress={() => router.replace("/auth/login")}>
          <Text style={[styles.linkText, { color: colors.primary }]}>{t("forgotBackToLogin")}</Text>
        </Pressable>
      }
    >
      {step !== "email" && email ? (
        <View style={[styles.emailChip, { backgroundColor: colors.primarySoft }]}>
          <Text style={[styles.email, { color: colors.primary }]}>{email}</Text>
        </View>
      ) : null}

      {step === "email" ? (
        <AuthTextField
          label={t("emailPlaceholder")}
          icon="mail-outline"
          placeholder={t("emailPlaceholder")}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
      ) : null}

      {step === "otp" ? (
        <OtpCodeInput value={code} onChangeText={handleCodeChange} editable={!loading} />
      ) : null}

      {step === "password" ? (
        <View>
          <PasswordInput
            label={t("forgotNewPasswordPlaceholder")}
            placeholder={t("forgotNewPasswordPlaceholder")}
            value={password}
            onChangeText={setPassword}
          />
          <PasswordInput
            label={t("forgotConfirmPasswordPlaceholder")}
            placeholder={t("forgotConfirmPasswordPlaceholder")}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
          />
        </View>
      ) : null}

      {error ? <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text> : null}
      {info ? <Text style={[styles.infoText, { color: colors.success }]}>{info}</Text> : null}

      <Pressable
        style={[styles.primaryBtn, { backgroundColor: colors.primary, opacity: loading ? 0.7 : 1 }]}
        onPress={handlePrimaryAction}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.primaryText}>
            {step === "email" && t("forgotSendCode")}
            {step === "otp" && t("otpVerify")}
            {step === "password" && t("forgotUpdatePassword")}
          </Text>
        )}
      </Pressable>

      {step === "otp" ? (
        <Pressable style={styles.linkBtn} onPress={handleResend} disabled={loading}>
          <Text style={[styles.linkText, { color: colors.primary }]}>{t("otpResend")}</Text>
        </Pressable>
      ) : null}
    </AuthScreenLayout>
  );
};

// Layout styles for the forgot-password screen.
const styles = StyleSheet.create({
  emailChip: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 16,
  },
  email: {
    fontWeight: "700",
    fontSize: 13,
  },
  errorText: {
    marginBottom: 8,
    textAlign: "center",
    fontWeight: "600",
  },
  infoText: {
    marginBottom: 8,
    textAlign: "center",
    fontWeight: "600",
  },
  primaryBtn: {
    minHeight: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },
  primaryText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 16,
  },
  linkBtn: {
    marginTop: 18,
    alignItems: "center",
  },
  footerLink: {
    alignItems: "center",
    paddingVertical: 8,
  },
  linkText: {
    fontWeight: "700",
  },
});

export default ForgotPasswordScreen;
