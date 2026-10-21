import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useAppContext } from "@/src/context/AppContext";
import { useAuthFieldFocus } from "@/src/components/AuthScreenLayout";

// Props for a labeled auth input that adds an icon beside the TextInput.
type AuthTextFieldProps = TextInputProps & {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

// Labeled text field with leading icon used on authentication screens.
const AuthTextField = ({ label, icon, style, onFocus, onBlur, ...rest }: AuthTextFieldProps) => {
  const { colors } = useAppContext();
  // Whether the input currently has focus, used to highlight the border and icon.
  const [focused, setFocused] = useState(false);
  // Scrolls the auth form so this field stays visible above the keyboard.
  const keepFieldVisible = useAuthFieldFocus();

  return (
    <View style={styles.wrap}>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
      <View
        style={[
          styles.field,
          {
            backgroundColor: colors.inputBg,
            borderColor: focused ? colors.primary : colors.border,
          },
        ]}
      >
        <Ionicons name={icon} size={18} color={focused ? colors.primary : colors.textMuted} />
        <TextInput
          {...rest}
          onFocus={(event) => {
            setFocused(true);
            keepFieldVisible();
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { color: colors.text }, style]}
        />
      </View>
    </View>
  );
};

// Layout styles for the AuthTextField label and input row.
const styles = StyleSheet.create({
  wrap: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    marginBottom: 8,
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderWidth: 1.5,
    borderRadius: 16,
    paddingHorizontal: 14,
    minHeight: 52,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
  },
});

export default AuthTextField;
