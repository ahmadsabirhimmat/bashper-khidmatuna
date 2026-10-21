import { useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useAppContext } from "@/src/context/AppContext";
import { resendOtpRequest, type OtpPurpose } from "@/src/services/auth";
import AuthScreenLayout from "@/src/components/AuthScreenLayout";
import OtpCodeInput, { digitsOnlyOtp } from "@/src/components/OtpCodeInput";

// Normalizes an Expo Router search param that may be a string or string array.
const firstParam = (value: string | string[] | undefined) => {
  if (Array.isArray(value)) {
    return String(value[0] || "");
  }
  return String(value || "");
};

// URL-decodes a route param value, returning the original string if decoding fails.
const decodeMaybe = (value: string) => {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

// OTP verification screen used after login or signup email challenges.
const OtpScreen = () => {
  // Expo Router instance used to leave OTP or redirect signed-in users.
  const router = useRouter();
  // Optional email and purpose values passed through the OTP route.
  const params = useLocalSearchParams<{ email?: string | string[]; purpose?: string | string[] }>();
  // OTP verification action and pending challenge from app context.
  const { verifyEmailOtp, pendingOtp, user, t, colors } = useAppContext();
  // Six-digit OTP code currently entered by the user.
  const [code, setCode] = useState("");
  // True while OTP verification is in progress.
  const [loading, setLoading] = useState(false);
  // True while a resend-OTP request is running.
  const [resending, setResending] = useState(false);
  // Error message shown when verification or resend fails.
  const [error, setError] = useState("");
  // Informational message shown after a successful OTP resend.
  const [info, setInfo] = useState("");
  // Last OTP digits already submitted, used to avoid duplicate verify calls.
  const lastTried = useRef("");

  // Email being verified, prefering pending OTP state over route params.
  const email = useMemo(() => {
    if (pendingOtp?.email) {
      return pendingOtp.email.trim().toLowerCase();
    }
    return decodeMaybe(firstParam(params.email)).trim().toLowerCase();
  }, [pendingOtp?.email, params.email]);

  // OTP purpose (login or register) from pending state or route params.
  const purpose = useMemo<OtpPurpose>(() => {
    if (pendingOtp?.purpose === "register" || pendingOtp?.purpose === "login") {
      return pendingOtp.purpose;
    }
    return firstParam(params.purpose) === "register" ? "register" : "login";
  }, [pendingOtp?.purpose, params.purpose]);

  // Redirects to the profile tab once the user becomes authenticated.
  useEffect(() => {
    if (user) {
      router.replace("/(tabs)/profile");
    }
  }, [user, router]);

  // Validates and submits the OTP code to complete sign-in.
  const handleVerify = async (nextCode = code) => {
    // Digits-only OTP string extracted from the entered code.
    const digits = digitsOnlyOtp(nextCode);
    setError("");
    setInfo("");

    if (!email) {
      setError("Missing email for verification. Go back and sign up again.");
      return;
    }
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
      await verifyEmailOtp({ email, code: digits, purpose });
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
    if (error) {
      setError("");
    }
    if (digits.length === 6) {
      void handleVerify(digits);
    }
  };

  // Requests a new OTP email for the current challenge.
  const handleResend = async () => {
    if (!email) {
      setError("Missing email for verification. Go back and sign up again.");
      return;
    }
    setError("");
    setInfo("");
    try {
      setResending(true);
      await resendOtpRequest({ email, purpose, role: pendingOtp?.role || "beneficiary" });
      setInfo(t("otpSent"));
      setCode("");
      lastTried.current = "";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
    } finally {
      setResending(false);
    }
  };

  if (user) {
    return (
      <View style={[styles.container, styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <AuthScreenLayout
      title={t("otpTitle")}
      subtitle={t("otpSubtitle")}
      footer={
        <Pressable onPress={() => router.back()} disabled={loading} style={styles.footerLink}>
          <Text style={[styles.backText, { color: colors.textSecondary }]}>{t("retry")}</Text>
        </Pressable>
      }
    >
      {email ? (
        <View style={[styles.emailChip, { backgroundColor: colors.primarySoft }]}>
          <Text style={[styles.email, { color: colors.primary }]}>{email}</Text>
        </View>
      ) : null}

      <OtpCodeInput value={code} onChangeText={handleCodeChange} editable={!loading} />

      {error ? <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text> : null}
      {info ? <Text style={[styles.infoText, { color: colors.success }]}>{info}</Text> : null}

      <Pressable
        style={[styles.primaryBtn, { backgroundColor: colors.primary, opacity: loading ? 0.7 : 1 }]}
        onPress={handleVerify}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.primaryText}>{t("otpVerify")}</Text>
        )}
      </Pressable>

      <Pressable style={styles.linkBtn} onPress={handleResend} disabled={resending || loading}>
        {resending ? (
          <ActivityIndicator color={colors.primary} />
        ) : (
          <Text style={[styles.linkText, { color: colors.primary }]}>{t("otpResend")}</Text>
        )}
      </Pressable>
    </AuthScreenLayout>
  );
};

// Layout styles for the OTP screen.
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 24,
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
  },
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
    marginTop: 12,
  },
  primaryText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 16,
  },
  linkBtn: {
    marginTop: 18,
    marginBottom: 12,
    alignItems: "center",
    minHeight: 24,
  },
  linkText: {
    fontWeight: "700",
  },
  footerLink: {
    alignItems: "center",
    paddingVertical: 8,
  },
  backText: {
    fontWeight: "600",
  },
});

export default OtpScreen;
