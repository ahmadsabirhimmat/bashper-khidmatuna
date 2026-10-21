import { apiRequest } from "@/src/services/api";
import type { AuthResponse } from "@/src/utils/types";

// LoginPayload is the email and password sent to sign in. This app sends role beneficiary.
interface LoginPayload {
  email: string;
  password: string;
  role?: "admin" | "provider" | "beneficiary";
}

// RegisterPayload adds the name and phone required to create a citizen account.
interface RegisterPayload extends LoginPayload {
  phoneNumber: string;
  fullName: string;
  organization?: string;
  role?: "provider" | "beneficiary";
}

// OtpPurpose is why the 6-digit code was sent: sign-in, new account, or password reset.
export type OtpPurpose = "login" | "register" | "reset";

// OtpChallengeResponse means the server will not give a token until the email code is entered.
export interface OtpChallengeResponse {
  requiresOtp: true;
  purpose: OtpPurpose;
  email: string;
  message?: string;
}

// ResetOtpResponse is returned when a reset code is correct. resetToken is used to set the new password.
export interface ResetOtpResponse {
  resetAllowed: true;
  resetToken: string;
  email: string;
  message?: string;
}

// loginRequest posts email and password. The result is either a session or an OTP challenge.
export const loginRequest = (payload: LoginPayload) =>
  apiRequest<AuthResponse | OtpChallengeResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });

// GoogleAuthPayload is the ID token from the native Google picker, or a code from the web ticket flow.
export type GoogleAuthPayload = {
  token?: string;
  user?: AuthResponse["user"];
  idToken?: string;
  code?: string;
  codeVerifier?: string;
  redirectUri?: string;
};

// googleLoginRequest sends the Google token to the API and expects a session back.
export const googleLoginRequest = (payload: GoogleAuthPayload) =>
  apiRequest<AuthResponse>("/api/auth/google", {
    method: "POST",
    body: JSON.stringify(payload),
  });

// startGoogleLoginRequest asks the API for Google's sign-in URL and a ticket id.
export const startGoogleLoginRequest = () =>
  apiRequest<{ ticketId: string; authUrl: string }>("/api/auth/google/start", {
    method: "POST",
  });

// pollGoogleTicket reads one Google ticket until it is ready, failed, or expired.
// ticketId comes from the return link after Google.
export const pollGoogleTicket = (ticketId: string) =>
  apiRequest<{
    status: "pending" | "ready" | "failed" | "expired";
    token?: string;
    user?: AuthResponse["user"];
    message?: string;
  }>(`/api/auth/google/ticket/${ticketId}`);

// registerRequest creates a citizen account. A new account usually comes back as an OTP challenge.
export const registerRequest = (payload: RegisterPayload) =>
  apiRequest<AuthResponse | OtpChallengeResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });

// verifyOtpRequest checks the 6-digit code. Login and register return a session. Reset returns a reset token.
export const verifyOtpRequest = (payload: {
  email: string;
  code: string;
  purpose: OtpPurpose;
  role?: "admin" | "provider" | "beneficiary";
}) =>
  apiRequest<AuthResponse | ResetOtpResponse>("/api/auth/verify-otp", {
    method: "POST",
    body: JSON.stringify(payload),
  });

// resendOtpRequest asks the server to email a new code for the same purpose.
export const resendOtpRequest = (payload: {
  email: string;
  purpose: OtpPurpose;
  role?: "admin" | "provider" | "beneficiary";
}) =>
  apiRequest<OtpChallengeResponse>("/api/auth/resend-otp", {
    method: "POST",
    body: JSON.stringify(payload),
  });

// forgotPasswordRequest starts a password reset for the email. The server then sends a code.
export const forgotPasswordRequest = (payload: {
  email: string;
  role?: "admin" | "provider" | "beneficiary";
}) =>
  apiRequest<OtpChallengeResponse>("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });

// resetPasswordRequest saves the new password after the reset code was accepted.
export const resetPasswordRequest = (payload: {
  email: string;
  resetToken: string;
  password: string;
}) =>
  apiRequest<{ message: string }>("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });

// deleteAccountRequest removes the signed-in citizen and the data linked to that account.
// token is the login JWT.
export const deleteAccountRequest = (token: string) =>
  apiRequest<void>("/api/auth/delete", { method: "DELETE" }, token);

// fetchCurrentUser loads the account that belongs to the saved token.
export const fetchCurrentUser = (token: string) =>
  apiRequest<AuthResponse["user"]>("/api/auth/me", undefined, token);

// updateProfileRequest changes the signed-in person's name and phone number.
export const updateProfileRequest = (
  payload: { fullName: string; phoneNumber: string },
  token: string
) =>
  apiRequest<AuthResponse["user"]>(
    "/api/auth/me",
    {
      method: "PATCH",
      body: JSON.stringify(payload),
    },
    token
  );
