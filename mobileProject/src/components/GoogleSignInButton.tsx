import { useState } from "react";
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text } from "react-native";
import { useAppContext } from "@/src/context/AppContext";
import GoogleLogo from "@/src/components/GoogleLogo";
import { googleLoginRequest, type GoogleAuthPayload } from "@/src/services/auth";
import { GOOGLE_WEB_CLIENT_ID } from "@/src/utils/constants";
import { isGoogleDeveloperError, isGoogleSignInCancelled, signInWithGoogleNative } from "@/src/services/googleNative";

// Props for the Google sign-in button including success/error callbacks and loading state.
type GoogleSignInButtonProps = {
  loading?: boolean;
  disabled?: boolean;
  onBeforePrompt?: () => boolean;
  onSuccess: (payload: GoogleAuthPayload) => void | Promise<void>;
  onError: (message: string) => void;
};

// Button that runs native Google sign-in, exchanges the token, and reports the session.
const GoogleSignInButton = ({
  loading,
  disabled,
  onBeforePrompt,
  onSuccess,
  onError,
}: GoogleSignInButtonProps) => {
  const { t, colors } = useAppContext();
  // Local busy flag while the native Google prompt and backend exchange are in flight.
  const [busy, setBusy] = useState(false);
  // Combined waiting state from local busy and the parent-controlled loading prop.
  const waiting = busy || Boolean(loading);

  // Starts Google sign-in, posts the id token to the API, and forwards success or error.
  const handlePress = async () => {
    if (onBeforePrompt && !onBeforePrompt()) {
      return;
    }
    if (!GOOGLE_WEB_CLIENT_ID) {
      onError(t("googleNotConfigured"));
      return;
    }

    try {
      setBusy(true);
      // Google ID token returned by the native sign-in SDK.
      const idToken = await signInWithGoogleNative();
      // Backend session payload after exchanging the Google ID token.
      const session = await googleLoginRequest({ idToken });
      await onSuccess(session);
    } catch (error) {
      if (isGoogleSignInCancelled(error)) {
        return;
      }
      if (isGoogleDeveloperError(error)) {
        onError(t("googleDeveloperError"));
        return;
      }
      // Error text from the thrown Error, or a generic Google failure title.
      const message = error instanceof Error ? error.message : t("googleFailedTitle");
      if (message === "needs-native-build") {
        onError(t("googleNeedsNativeBuild"));
        return;
      }
      if (message === "missing-client-id") {
        onError(t("googleNotConfigured"));
        return;
      }
      onError(message || t("googleFailedTitle"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Pressable
      style={[
        styles.button,
        { borderColor: colors.border, backgroundColor: colors.surface },
        (disabled || waiting) && styles.disabled,
      ]}
      onPress={() => {
        void handlePress();
      }}
      disabled={disabled || waiting}
    >
      {waiting ? (
        <>
          <ActivityIndicator color={colors.primary} />
          <Text style={[styles.label, { color: colors.text }]}>{t("googleSigningIn")}</Text>
        </>
      ) : (
        <>
          <GoogleLogo size={18} />
          <Text style={[styles.label, { color: colors.text }]}>{t("continueWithGoogle")}</Text>
        </>
      )}
    </Pressable>
  );
};

export default GoogleSignInButton;

// Layout styles for the GoogleSignInButton pressable and label.
const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
    marginTop: 12,
    ...Platform.select({
      web: { cursor: "pointer" },
      default: {},
    }),
  },
  disabled: {
    opacity: 0.7,
  },
  label: {
    fontWeight: "800",
    fontSize: 16,
    letterSpacing: 0.2,
  },
});
