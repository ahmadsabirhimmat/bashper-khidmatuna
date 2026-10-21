import { useSafeAreaInsets } from "react-native-safe-area-context";

// TAB_BAR_BODY_HEIGHT is the height of the icon-and-label part of the floating tab bar.
export const TAB_BAR_BODY_HEIGHT = 80;
// TAB_BAR_SIDE_GAP is the space between the tab bar and the left and right edges of the screen.
export const TAB_BAR_SIDE_GAP = 16;

// useSafeLayout reads the phone's safe areas so content stays below the notch and above the home indicator.
export function useSafeLayout() {
  // insets are the system gaps: notch, home indicator, and curved screen edges.
  const insets = useSafeAreaInsets();
  const top = Math.max(insets.top, 0);
  const bottom = Math.max(insets.bottom, 0);
  const left = Math.max(insets.left, 0);
  const right = Math.max(insets.right, 0);

  return {
    top,
    bottom,
    left,
    right,
    // tabSafeBottom is extra scroll padding so the last row is not hidden behind the tab bar.
    tabSafeBottom: TAB_BAR_BODY_HEIGHT + Math.max(bottom, 8) + 20,
    // stackSafeBottom is the same idea for a page that has no tab bar.
    stackSafeBottom: Math.max(bottom, 8) + 28,
    // These three pad the tab bar itself inside the safe area.
    tabBarPadBottom: Math.max(bottom, 8),
    tabBarPadLeft: TAB_BAR_SIDE_GAP + left,
    tabBarPadRight: TAB_BAR_SIDE_GAP + right,
  };
}
