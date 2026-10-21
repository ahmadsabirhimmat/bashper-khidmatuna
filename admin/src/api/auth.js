import { apiRequest } from './http';

// Posts admin credentials to the backend login endpoint and returns the auth or OTP challenge response.
export const loginUser = (credentials) =>
  apiRequest('/api/auth/login', {
    method: 'POST',
    body: credentials,
  });

// Submits a one-time passcode so the backend can finish login or password recovery.
export const verifyOtp = (payload) =>
  apiRequest('/api/auth/verify-otp', {
    method: 'POST',
    body: payload,
  });

// Asks the backend to email a fresh OTP for the current verification challenge.
export const resendOtp = (payload) =>
  apiRequest('/api/auth/resend-otp', {
    method: 'POST',
    body: payload,
  });

// Starts the forgot-password flow by requesting a reset OTP for the given email.
export const forgotPassword = (payload) =>
  apiRequest('/api/auth/forgot-password', {
    method: 'POST',
    body: payload,
  });

// Completes password reset with the reset token and the new password.
export const resetPassword = (payload) =>
  apiRequest('/api/auth/reset-password', {
    method: 'POST',
    body: payload,
  });

// Begins Google sign-in for the admin panel and returns the Google URL.
export const startGoogleLogin = (payload) =>
  apiRequest('/api/auth/google/start', {
    method: 'POST',
    body: payload,
  });

// Fetches one Google sign-in ticket so the login page can finish or expire the flow.
export const getGoogleTicket = (ticketId) =>
  apiRequest(`/api/auth/google/ticket/${ticketId}`);
