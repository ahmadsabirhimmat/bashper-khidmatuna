// used by Login, Sign Up, OTP, Forgot Password, Profile, Delete Account, Google Login pages
import { apiRequest } from './http';

// registerUser creates a provider account. payload is full name, organization, email, phone, password, and role.
// The Sign Up page calls this. A success that needs a code returns requiresOtp instead of a token.
export const registerUser = (payload) =>
  apiRequest('/api/auth/register', {
    method: 'POST',
    body: payload,
  });

// loginUser checks email and password. payload also includes role "provider".
// The Login page calls this. When the server wants a code, the response says requiresOtp.
export const loginUser = (payload) =>
  apiRequest('/api/auth/login', {
    method: 'POST',
    body: payload,
  });

// verifyOtp checks the 6-digit code. payload is email, code, purpose (login, register, or reset), and role.
// Login and forgot-password both call this. A matching login code returns the token and the user.
export const verifyOtp = (payload) =>
  apiRequest('/api/auth/verify-otp', {
    method: 'POST',
    body: payload,
  });

// resendOtp asks the server to email a new code. payload is email, purpose, and role.
// The OTP page and the forgot-password page call this.
export const resendOtp = (payload) =>
  apiRequest('/api/auth/resend-otp', {
    method: 'POST',
    body: payload,
  });

// forgotPassword starts a password reset. payload is the email and role "provider".
// The server emails a reset code when that provider account exists.
export const forgotPassword = (payload) =>
  apiRequest('/api/auth/forgot-password', {
    method: 'POST',
    body: payload,
  });

// resetPassword saves the new password after the reset code was accepted.
// payload is email, resetToken from verifyOtp, and the new password.
export const resetPassword = (payload) =>
  apiRequest('/api/auth/reset-password', {
    method: 'POST',
    body: payload,
  });

// fetchCurrentUser loads the signed-in account from GET /api/auth/me.
// options can include an AbortSignal so the Profile page can cancel the request.
export const fetchCurrentUser = (options = {}) => apiRequest('/api/auth/me', options);

// deleteAccount removes the signed-in user and the contacts they own.
// options can include an AbortSignal. The Profile page calls this after the user confirms.
export const deleteAccount = (options = {}) =>
  apiRequest('/api/auth/delete', {
    method: 'DELETE',
    ...options,
  });

// startGoogleLogin asks the server for Google's sign-in URL.
// payload is role, allowCreate, and returnTo. The browser is then sent to the returned authUrl.
export const startGoogleLogin = (payload) =>
  apiRequest('/api/auth/google/start', {
    method: 'POST',
    body: payload,
  });

// getGoogleTicket reads one Google login ticket. ticketId comes from the google_ticket query parameter.
// The hook polls this until the ticket is ready, failed, or expired.
export const getGoogleTicket = (ticketId) =>
  apiRequest(`/api/auth/google/ticket/${ticketId}`);
