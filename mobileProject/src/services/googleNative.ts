import { Platform } from "react-native";
import { GOOGLE_WEB_CLIENT_ID } from "@/src/utils/constants";
import { isExpoGo } from "@/src/utils/expoEnv";

// GoogleSignInLib is the native Google package. It exists only in a custom or store build.
type GoogleSignInLib = typeof import("@react-native-google-signin/google-signin");

// GoogleSignInCancelledError means the person closed the Google account picker.
export class GoogleSignInCancelledError extends Error {
  constructor() {
    super("cancelled");
    this.name = "GoogleSignInCancelledError";
  }
}

// configured is true after GoogleSignin.configure has run once.
let configured = false;
// googleLib caches the native module. undefined means it has not been loaded yet. null means it cannot be loaded.
let googleLib: GoogleSignInLib | null | undefined;

// loadGoogleLib returns the native Google module, or null inside Expo Go.
// The import is dynamic so a build without the native module never loads it.
const loadGoogleLib = async (): Promise<GoogleSignInLib | null> => {
  if (isExpoGo) {
    return null;
  }
  if (googleLib !== undefined) {
    return googleLib;
  }
  try {
    // Loaded only in a custom, preview, or store build. Expo Go has no RNGoogleSignin native module.
    googleLib = (await import("@react-native-google-signin/google-signin")) as GoogleSignInLib;
  } catch {
    googleLib = null;
  }
  return googleLib;
};

// configureGoogleSignIn tells the native SDK which Google web client to use. It runs once.
const configureGoogleSignIn = (lib: GoogleSignInLib) => {
  if (configured) {
    return;
  }
  if (!GOOGLE_WEB_CLIENT_ID) {
    throw new Error("missing-client-id");
  }
  lib.GoogleSignin.configure({
    webClientId: GOOGLE_WEB_CLIENT_ID,
    offlineAccess: false,
  });
  configured = true;
};

// signInWithGoogleNative opens the Google account picker and returns the ID token for the backend.
export const signInWithGoogleNative = async (): Promise<string> => {
  const lib = await loadGoogleLib();
  if (!lib) {
    throw new Error("needs-native-build");
  }

  configureGoogleSignIn(lib);

  if (Platform.OS === "android") {
    // playReady is false when Google Play services are missing or too old.
    const playReady = await lib.GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    if (!playReady) {
      throw new Error("Google Play Services is required for Google sign-in.");
    }
  }

  try {
    // Sign out first so the picker is shown even if a Google account was used before.
    await lib.GoogleSignin.signOut();
  } catch {
    // Keep going so the account picker still appears.
  }

  // response is the result of the account picker.
  const response = await lib.GoogleSignin.signIn();
  if (lib.isCancelledResponse(response)) {
    throw new GoogleSignInCancelledError();
  }
  if (lib.isSuccessResponse(response) && response.data.idToken) {
    return response.data.idToken;
  }
  throw new Error("Google did not return a sign-in token.");
};

// isGoogleDeveloperError is true when the Android Google client is misconfigured in Google Cloud.
export const isGoogleDeveloperError = (error: unknown) => {
  if (!error || typeof error !== "object") {
    return false;
  }
  const code = "code" in error ? String(error.code) : "";
  const message = error instanceof Error ? error.message : String(error);
  return (
    code === "10" ||
    code === "DEVELOPER_ERROR" ||
    /DEVELOPER_ERROR/i.test(message) ||
    /Developer console is not set up correctly/i.test(message)
  );
};

// isGoogleSignInCancelled is true when the person closed the picker, either through our error or the SDK code.
export const isGoogleSignInCancelled = (error: unknown) => {
  if (error instanceof GoogleSignInCancelledError) {
    return true;
  }
  const lib = googleLib;
  if (!lib) {
    return false;
  }
  return lib.isErrorWithCode(error) && error.code === lib.statusCodes.SIGN_IN_CANCELLED;
};
