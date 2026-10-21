import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { ThemeMode } from "@/src/theme/colors";

// Picks the status-bar fill color for splash vs light/dark theme surfaces.
export const statusBarFillColor = (
  themeMode: ThemeMode,
  splash: boolean,
  splashColor: string,
  surface: string
) => {
  if (splash) {
    return splashColor;
  }
  return themeMode === "light" ? "#FFFFFF" : surface;
};

// Absolute strip that paints the status-bar area with a solid background color.
const StatusBarFill = ({ color }: { color: string }) => {
  // Safe-area insets used to size the fill to the status bar / notch height.
  const insets = useSafeAreaInsets();
  // Pixel height of the status-bar region to cover.
  const height = Math.max(insets.top, 0);
  if (height <= 0) {
    return null;
  }

  return (
    <View
      pointerEvents="none"
      style={[
        styles.fill,
        {
          height,
          backgroundColor: color,
        },
      ]}
    />
  );
};

// Layout styles for the StatusBarFill overlay strip.
const styles = StyleSheet.create({
  fill: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    elevation: 12,
  },
});

export default StatusBarFill;
