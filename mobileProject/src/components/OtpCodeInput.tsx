import { Platform, StyleSheet, TextInput, type TextInputProps } from "react-native";
import { useAppContext } from "@/src/context/AppContext";

// Strips non-digits and caps the value at six characters for OTP entry.
export const digitsOnlyOtp = (value: string) => String(value || "").replace(/\D/g, "").slice(0, 6);

// Props for the six-digit OTP field with controlled value and change handler.
type OtpCodeInputProps = Omit<TextInputProps, "value" | "onChangeText" | "keyboardType" | "maxLength"> & {
  value: string;
  onChangeText: (value: string) => void;
};

// Numeric OTP input that autofills SMS codes and keeps only six digits.
const OtpCodeInput = ({ value, onChangeText, style, ...rest }: OtpCodeInputProps) => {
  const { t, colors } = useAppContext();

  return (
    <TextInput
      {...rest}
      value={value}
      onChangeText={(next) => onChangeText(digitsOnlyOtp(next))}
      placeholder={rest.placeholder || t("otpPlaceholder")}
      placeholderTextColor={colors.textMuted}
      keyboardType="number-pad"
      inputMode="numeric"
      textContentType="oneTimeCode"
      autoComplete={Platform.OS === "android" ? "sms-otp" : "one-time-code"}
      importantForAutofill="yes"
      autoCorrect={false}
      autoCapitalize="none"
      autoFocus
      maxLength={6}
      caretHidden={false}
      textAlign="center"
      style={[
        styles.input,
        {
          backgroundColor: colors.inputBg,
          color: colors.text,
          borderColor: colors.border,
        },
        style,
      ]}
    />
  );
};

// Layout styles for the OtpCodeInput field.
const styles = StyleSheet.create({
  input: {
    borderRadius: 16,
    borderWidth: 1.5,
    padding: 14,
    marginBottom: 8,
    fontSize: 22,
    letterSpacing: 8,
    fontWeight: "700",
  },
});

export default OtpCodeInput;
