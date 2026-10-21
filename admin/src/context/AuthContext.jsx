import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { flushSync } from 'react-dom';
import { loginUser, verifyOtp, resendOtp } from '../api/auth';
import { subscribeToAuthReset } from '../api/http';
import { clearSession, persistSession, readSession } from '../utils/session';

// React context that holds the admin auth session and login helpers.
const AuthContext = createContext(null);

// Provides login, OTP, Google completion, and logout state to the admin tree.
export const AuthProvider = ({ children }) => {
  // Current persisted session ({ token, user }) or null when signed out.
  const [session, setSession] = useState(() => readSession());
  // Latest auth error message shown on login/OTP screens.
  const [authError, setAuthError] = useState(null);
  // True while a login, OTP, or Google completion request is in flight.
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  // Pending email OTP challenge details when login requires verification.
  const [pendingOtp, setPendingOtp] = useState(null);

  // Clears session when the HTTP layer broadcasts an auth-expired event.
  useEffect(() => subscribeToAuthReset(() => setSession(null)), []);

  // Signs in with email/password; may return an OTP challenge instead of a session.
  const login = useCallback(async (credentials) => {
    setIsAuthenticating(true);
    setAuthError(null);
    try {
      // Backend response: either a token/user session or an OTP challenge.
      const response = await loginUser({ ...credentials, role: 'admin' });
      if (response?.requiresOtp) {
        // Challenge payload stored so the OTP page can finish verification.
        const challenge = {
          email: response.email,
          purpose: response.purpose || 'login',
          role: 'admin',
          message: response.message,
        };
        setPendingOtp(challenge);
        return { requiresOtp: true, ...challenge };
      }

      persistSession(response.token, response.user);
      setSession({ token: response.token, user: response.user });
      setPendingOtp(null);
      return response;
    } catch (error) {
      setAuthError(error.message || 'Unable to sign in');
      throw error;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  // Persists a Google OAuth success response after verifying the user is an admin.
  const completeGoogleLogin = useCallback(async (response) => {
    setIsAuthenticating(true);
    setAuthError(null);
    try {
      if (response?.user?.role !== 'admin') {
        clearSession();
        flushSync(() => {
          setSession(null);
          setPendingOtp(null);
        });
        throw new Error('Admin credentials required. Non-admin accounts cannot access this panel.');
      }

      persistSession(response.token, response.user);
      flushSync(() => {
        setSession({ token: response.token, user: response.user });
        setPendingOtp(null);
      });
      return response;
    } catch (error) {
      setAuthError(error.message || 'Unable to sign in');
      throw error;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  // Verifies an OTP code and commits the admin session before navigation.
  const completeOtp = useCallback(async ({ email, code, purpose }) => {
    setIsAuthenticating(true);
    setAuthError(null);
    try {
      // Backend verify-otp response containing token and user when successful.
      const response = await verifyOtp({ email, code, purpose, role: 'admin' });
      if (response?.user?.role !== 'admin') {
        clearSession();
        flushSync(() => {
          setSession(null);
          setPendingOtp(null);
        });
        throw new Error('Admin credentials required. Non-admin accounts cannot access this panel.');
      }

      persistSession(response.token, response.user);
      // Commit auth state before the OTP page navigates, so ProtectedRoute sees the session.
      flushSync(() => {
        setSession({ token: response.token, user: response.user });
        setPendingOtp(null);
      });
      return response;
    } catch (error) {
      setAuthError(error.message || 'Unable to verify code');
      throw error;
    } finally {
      setIsAuthenticating(false);
    }
  }, []);

  // Resends the OTP for the currently pending verification challenge.
  const resendPendingOtp = useCallback(async () => {
    if (!pendingOtp?.email || !pendingOtp?.purpose) {
      throw new Error('No pending verification found');
    }
    return resendOtp({ email: pendingOtp.email, purpose: pendingOtp.purpose, role: pendingOtp.role || 'admin' });
  }, [pendingOtp]);

  // Clears stored session and pending OTP so the admin is signed out.
  const logout = useCallback(() => {
    clearSession();
    setSession(null);
    setPendingOtp(null);
  }, []);

  // Memoized context value exposed to consumers via useAuth.
  const value = useMemo(
    () => ({
      user: session?.user || null,
      token: session?.token || '',
      role: session?.user?.role,
      isAuthenticated: Boolean(session?.token),
      login,
      completeGoogleLogin,
      completeOtp,
      resendPendingOtp,
      pendingOtp,
      setPendingOtp,
      logout,
      authError,
      isAuthenticating,
    }),
    [
      session,
      login,
      completeGoogleLogin,
      completeOtp,
      resendPendingOtp,
      pendingOtp,
      logout,
      authError,
      isAuthenticating,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// Hook that reads AuthContext and throws if used outside AuthProvider.
export const useAuth = () => {
  // Auth context value; must be provided by AuthProvider above.
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
