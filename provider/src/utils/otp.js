import { useEffect, useRef } from "react";

// digitsOnlyOtp keeps only numbers and stops at 6 digits.
// Pasted text such as "12a-3456" becomes "123456". value is whatever the user typed or the browser offered.
export const digitsOnlyOtp = (value = "") => String(value).replace(/\D/g, "").slice(0, 6);

// OTP_FIELD_PROPS is the shared set of attributes for the 6-digit code input.
// Spreading these onto the field makes phones show a numeric keyboard and offer the SMS code.
export const OTP_FIELD_PROPS = {
  // text, not number, so leading zeros and the full 6 digits stay intact.
  type: "text",
  // inputMode asks the phone for the number pad without changing the stored value.
  inputMode: "numeric",
  // autoComplete tells the browser this field is a one-time code so it can suggest the SMS.
  autoComplete: "one-time-code",
  name: "one-time-code",
  id: "one-time-code",
  // Turn off spelling fixes so the browser does not rewrite the code.
  autoCorrect: "off",
  autoCapitalize: "off",
  spellCheck: false,
  // Focus the field as soon as the OTP page opens.
  autoFocus: true,
  maxLength: 6,
  // pattern is a hint that only digits are expected.
  pattern: "[0-9]*",
  // enterKeyHint labels the phone keyboard button as Done.
  enterKeyHint: "done",
};

// useWebOtpAutofill listens for an SMS code through the browser Web OTP API.
// onCode is called with the 6 digits when a code arrives. enabled turns the listener off when it is false.
export const useWebOtpAutofill = (onCode, enabled = true) => {
  // onCodeRef always points at the latest onCode so the effect does not restart on every render.
  const onCodeRef = useRef(onCode);

  // Sync the ref after render, so the listener always calls the current callback.
  useEffect(() => {
    onCodeRef.current = onCode;
  }, [onCode]);

  useEffect(() => {
    // Skip when the page turned the hook off, or when this browser has no Web OTP support.
    if (!enabled || typeof navigator === "undefined" || !navigator.credentials?.get) {
      return undefined;
    }
    // abort cancels the waiting request when the page unmounts or enabled changes.
    const abort = new AbortController();
    navigator.credentials
      .get({
        // Ask only for a code that arrived by SMS.
        otp: { transport: ["sms"] },
        signal: abort.signal,
      })
      .then((credential) => {
        // code is the SMS value reduced to at most 6 digits.
        const code = digitsOnlyOtp(credential?.code);
        if (code.length === 6) {
          onCodeRef.current(code);
        }
      })
      // A cancelled request or an unsupported browser is ignored. The user can still type the code.
      .catch(() => undefined);
    return () => abort.abort();
  }, [enabled]);
};
