import { forwardRef, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { useAppContext } from "@/src/context/AppContext";
import { useAuthFieldFocus } from "@/src/components/AuthScreenLayout";

// Props for a password field with optional label, error state, and show/hide toggle.
type PasswordInputProps = Omit<TextInputProps, "secureTextEntry"> & {
  value: string;
  onChangeText: (value: string) => void;
  label?: string;
  error?: boolean;
};

// Password TextInput with visibility toggle, focus highlight, and keyboard scroll support.
const PasswordInput = forwardRef<TextInput, PasswordInputProps>(({
  value,
  onChangeText,
  label,
  error,
  onFocus,
  onBlur,
  ...rest
}, ref) => {
  // Whether the password characters are currently visible in plain text.
  const [visible, setVisible] = useState(false);
  // Whether the input currently has focus, used to highlight the border and icons.
  const [focused, setFocused] = useState(false);
  const { colors } = useAppContext();
  // Scrolls the auth form so this field stays visible above the keyboard.
  const keepFieldVisible = useAuthFieldFocus();
  // Border color reflecting error, focus, or default state.
  const borderColor = error ? colors.danger : focused ? colors.primary : colors.border;
  // Leading lock icon color matching the current field state.
  const iconColor = error ? colors.danger : focused ? colors.primary : colors.textMuted;

  return (
    <View style={styles.wrap}>
      {label ? (
        <Text style={[styles.label, { color: error ? colors.danger : colors.textSecondary }]}>{label}</Text>
      ) : null}
      <View
        style={[
          styles.field,
          {
            backgroundColor: error ? colors.dangerSoft : colors.inputBg,
            borderColor,
          },
        ]}
      >
        <Ionicons name="lock-closed-outline" size={18} color={iconColor} />
        <TextInput
          ref={ref}
          {...rest}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={!visible}
          onFocus={(event) => {
            setFocused(true);
            keepFieldVisible();
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, { color: colors.text }]}
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <Pressable
          style={styles.toggle}
          onPress={() => setVisible((prev) => !prev)}
          accessibilityRole="button"
          accessibilityLabel={visible ? "Hide password" : "Show password"}
          hitSlop={8}
        >
          <Ionicons
            name={visible ? "eye-off-outline" : "eye-outline"}
            size={20}
            color={error ? colors.danger : colors.textSecondary}
          />
        </Pressable>
      </View>
    </View>
  );
});

PasswordInput.displayName = "PasswordInput";

// Layout styles for the PasswordInput field and visibility toggle.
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
    paddingLeft: 14,
    paddingRight: 6,
    minHeight: 52,
  },
  input: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 12,
  },
  toggle: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default PasswordInput;
