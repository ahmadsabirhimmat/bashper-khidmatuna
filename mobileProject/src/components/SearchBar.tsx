import { forwardRef } from "react";
import { Ionicons } from "@expo/vector-icons";
import {
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";
import { useAppContext } from "@/src/context/AppContext";
import { floatShadow } from "@/src/theme/tokens";

// Props for a search field that can act as an input or a pressable shortcut.
interface SearchBarProps extends Omit<TextInputProps, "style"> {
  onClear?: () => void;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
}

// Search pill that either opens a route on press or accepts typed query input.
const SearchBar = forwardRef<TextInput, SearchBarProps>(({ onClear, onPress, style, ...rest }, ref) => {
  const { colors } = useAppContext();
  // Combined shell styles for the search pill background, border, and optional override.
  const shellStyle = [
    styles.container,
    floatShadow,
    { backgroundColor: colors.surface, borderColor: colors.border },
    style,
  ];

  if (onPress) {
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={typeof rest.placeholder === "string" ? rest.placeholder : undefined}
        onPress={onPress}
        style={shellStyle}
      >
        <Ionicons name="search" size={20} color={colors.textSecondary} style={styles.icon} />
        <Text numberOfLines={1} style={[styles.input, { color: colors.textMuted }]}>
          {rest.placeholder}
        </Text>
      </Pressable>
    );
  }

  return (
    <View style={shellStyle}>
      <Ionicons name="search" size={20} color={colors.textSecondary} style={styles.icon} />
      <TextInput
        ref={ref}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, { color: colors.text }]}
        autoCorrect={false}
        {...rest}
      />
      {rest.value ? (
        <Pressable style={styles.clearBtn} onPress={onClear}>
          <Ionicons name="close" size={18} color={colors.textSecondary} />
        </Pressable>
      ) : null}
    </View>
  );
});

SearchBar.displayName = "SearchBar";

// Layout styles for the SearchBar pill, input, and clear button.
const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderWidth: 1,
  },
  icon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 16,
  },
  clearBtn: {
    padding: 6,
  },
});

export default SearchBar;
