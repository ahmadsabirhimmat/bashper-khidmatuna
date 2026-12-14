import { memo, useEffect, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppContext } from "@/src/context/AppContext";

// Floating toast that animates in when a copy (or similar) success message is set.
const CopyToast = () => {
  const { toastMessage, colors } = useAppContext();
  // Safe-area insets so the toast sits above the home indicator and tab bar.
  const insets = useSafeAreaInsets();
  // Animated opacity used to fade the toast in and out.
  // Held in state so the same instance survives renders without reading a ref during render.
  const [opacity] = useState(() => new Animated.Value(0));
  // Animated vertical offset used to slide the toast up when showing.
  const [translateY] = useState(() => new Animated.Value(12));

  useEffect(() => {
    if (!toastMessage) {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 0, duration: 160, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: 12, duration: 160, useNativeDriver: true }),
      ]).start();
      return;
    }

    opacity.setValue(0);
    translateY.setValue(12);
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 180, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: 0, duration: 180, useNativeDriver: true }),
    ]).start();
  }, [opacity, toastMessage, translateY]);

  if (!toastMessage) {
    return null;
  }

  // Title line and optional detail line split from the toast message.
  const [title, detail] = toastMessage.split("\n");

  return (
    <View
      pointerEvents="none"
      style={[
        styles.wrap,
        {
          bottom: Math.max(insets.bottom, 12) + 88,
          left: 20 + insets.left,
          right: 20 + insets.right,
        },
      ]}
    >
      <Animated.View
        style={[
          styles.toast,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            opacity,
            transform: [{ translateY }],
          },
        ]}
      >
        <View style={[styles.iconWrap, { backgroundColor: colors.success }]}>
          <Ionicons name="checkmark" size={16} color="#FFFFFF" />
        </View>
        <View style={styles.copy}>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          {detail ? (
            <Text style={[styles.detail, { color: colors.primary }]}>{detail}</Text>
          ) : null}
        </View>
      </Animated.View>
    </View>
  );
};

// Layout styles for the CopyToast floating banner.
const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    zIndex: 50,
    alignItems: "center",
  },
  toast: {
    maxWidth: 420,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.16,
    shadowRadius: 16,
    elevation: 8,
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  copy: {
    flex: 1,
  },
  title: {
    fontWeight: "700",
    fontSize: 14,
  },
  detail: {
    marginTop: 2,
    fontWeight: "700",
    fontSize: 15,
    letterSpacing: 0.2,
  },
});

export default memo(CopyToast);
