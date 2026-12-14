import { useEffect, useRef } from 'react';

// Strips non-digits and caps the value at six characters for OTP inputs.
export const digitsOnlyOtp = (value = '') => String(value).replace(/\D/g, '').slice(0, 6);

// Shared input props that make OTP fields mobile-friendly and numeric.
export const OTP_FIELD_PROPS = {
  type: 'text',
  inputMode: 'numeric',
  autoComplete: 'one-time-code',
  name: 'one-time-code',
  id: 'one-time-code',
  autoCorrect: 'off',
  autoCapitalize: 'off',
  spellCheck: false,
  autoFocus: true,
  maxLength: 6,
  pattern: '[0-9]*',
  enterKeyHint: 'done',
};

// Listens for Web OTP autofill and forwards a 6-digit code to onCode when available.
export const useWebOtpAutofill = (onCode, enabled = true) => {
  // Latest onCode callback kept in a ref so the credentials listener stays stable.
  const onCodeRef = useRef(onCode);

  // Sync the ref after render, so the listener always calls the current callback.
  useEffect(() => {
    onCodeRef.current = onCode;
  }, [onCode]);

  // Requests an SMS OTP credential when supported and enabled, then aborts on cleanup.
  useEffect(() => {
    if (!enabled || typeof navigator === 'undefined' || !navigator.credentials?.get) {
      return undefined;
    }
    // AbortController used to cancel the pending Web OTP request on unmount.
    const abort = new AbortController();
    navigator.credentials
      .get({
        otp: { transport: ['sms'] },
        signal: abort.signal,
      })
      .then((credential) => {
        // Digits-only code extracted from the Web OTP credential.
        const code = digitsOnlyOtp(credential?.code);
        if (code.length === 6) {
          onCodeRef.current(code);
        }
      })
      .catch(() => undefined);
    return () => abort.abort();
  }, [enabled]);
};
