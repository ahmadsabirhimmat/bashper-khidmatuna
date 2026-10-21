import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import {
  clearAuthSession,
  getAuthToken,
  getStoredUser,
  saveAuthSession,
} from "../utils/authStorage";

// AuthContext shares the signed-in user with every page. undefined means a component forgot the provider.
const AuthContext = createContext(undefined);

// readInitialSession loads the token and user saved in the browser so a refresh stays logged in.
// It returns { token, user } only when both exist. Otherwise the visitor starts signed out.
const readInitialSession = () => {
  // token is the JWT. user is the account object. Both come from localStorage.
  const token = getAuthToken();
  const user = getStoredUser();
  if (token && user) {
    return { token, user };
  }
  return null;
};

// AuthProvider holds the session for the whole app. children is the rest of the React tree.
export const AuthProvider = ({ children }) => {
  // session is null when signed out, or { token, user } when signed in. The first value comes from storage.
  const [session, setSession] = useState(() => readInitialSession());
  // pendingOtp is the email challenge started by Login or Sign Up before the OTP page opens. null means there is none.
  const [pendingOtp, setPendingOtp] = useState(null);

  // persistSession saves a successful login. token is the JWT. user is the account.
  // Pages call this through the name login. It does nothing if either value is missing.
  const persistSession = useCallback((token, user) => {
    if (!token || !user) {
      return;
    }
    saveAuthSession(token, user);
    // flushSync writes the session before the OTP page navigates, so Home already sees the user.
    flushSync(() => {
      setSession({ token, user });
      setPendingOtp(null);
    });
  }, []);

  // logout deletes the saved session and the OTP challenge, then marks the app as signed out.
  const logout = useCallback(() => {
    clearAuthSession();
    setSession(null);
    setPendingOtp(null);
  }, []);

  // value is the object every useAuth() caller receives.
  const value = useMemo(
    () => ({
      // user is the account, or null when signed out.
      user: session?.user || null,
      // token is the JWT, or an empty string when signed out.
      token: session?.token || "",
      // isAuthenticated is true only when a token is present.
      isAuthenticated: Boolean(session?.token),
      // login is persistSession. Login, Sign Up, OTP, and Google sign-in call it.
      login: persistSession,
      logout,
      // pendingOtp tells the OTP page which email and purpose to verify.
      pendingOtp,
      // setPendingOtp is how Login and Sign Up hand the challenge to the OTP page.
      setPendingOtp,
    }),
    [session, persistSession, logout, pendingOtp]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// useAuth reads the session. It throws if it is used outside AuthProvider.
export const useAuth = () => {
  // context is the value from the nearest AuthProvider, or undefined when there is none.
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
