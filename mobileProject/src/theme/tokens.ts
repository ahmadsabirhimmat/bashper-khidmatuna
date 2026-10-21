import { StyleSheet, type ViewStyle } from "react-native";

// radii are the corner sizes used on cards, inputs, and pills.
export const radii = {
  sm: 12,
  md: 16,
  lg: 22,
  xl: 28,
  // pill is a full round end, used on buttons.
  pill: 999,
};

// cardShadow is the soft drop shadow under a normal card.
export const cardShadow: ViewStyle = {
  shadowColor: "#0B254A",
  shadowOffset: { width: 0, height: 10 },
  shadowOpacity: 0.08,
  shadowRadius: 22,
  elevation: 5,
};

// floatShadow is a stronger shadow for bars that sit above the page, such as the tab bar.
export const floatShadow: ViewStyle = {
  shadowColor: "#0B254A",
  shadowOffset: { width: 0, height: 12 },
  shadowOpacity: 0.14,
  shadowRadius: 24,
  elevation: 10,
};

// hairline is the thinnest border the current phone can draw.
export const hairline = StyleSheet.hairlineWidth;

// tabSafeBottom is a fallback padding so the last list row clears the tab bar.
// Screens that can read insets should use useSafeLayout().tabSafeBottom instead.
export const tabSafeBottom = 118;
