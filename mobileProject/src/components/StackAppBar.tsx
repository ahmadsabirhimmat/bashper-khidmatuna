import { StyleSheet, Text, View } from "react-native";
import { HeaderBackButton } from "expo-router/react-navigation";
import { useSafeAreaInsets } from "react-native-safe-area-context";

// Props for the stack screen app bar with back button and title alignment.
type StackAppBarProps = {
  title: string;
  canGoBack: boolean;
  onBack?: () => void;
  backgroundColor: string;
  tintColor: string;
  titleAlign?: "left" | "center";
  shadowVisible?: boolean;
};

// Returns the top inset for the stack app bar. Zero when the screen is already below the status bar.
export const stackStatusBarHeight = (insetsTop: number) => Math.max(insetsTop, 0);

// Custom stack header that pads for the status bar and shows an optional back button.
const StackAppBar = ({
  title,
  canGoBack,
  onBack,
  backgroundColor,
  tintColor,
  titleAlign = "left",
  shadowVisible = false,
}: StackAppBarProps) => {
  // Safe-area insets used for top and side padding of the app bar.
  const insets = useSafeAreaInsets();
  // Top padding that clears the status bar or notch.
  const padTop = stackStatusBarHeight(insets.top);
  // Whether the title should be centered between fixed-width side slots.
  const centered = titleAlign === "center";

  return (
    <View
      style={[
        styles.wrap,
        {
          backgroundColor,
          paddingTop: padTop,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
        shadowVisible ? styles.shadow : null,
      ]}
    >
      <View style={styles.bar}>
        <View style={[styles.side, centered ? styles.sideFixed : null]}>
          {canGoBack ? (
            <HeaderBackButton
              onPress={onBack}
              tintColor={tintColor}
              displayMode="minimal"
            />
          ) : null}
        </View>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.8}
          style={[
            styles.title,
            { color: tintColor, textAlign: centered ? "center" : "left" },
            centered ? styles.titleFlex : styles.titleGrow,
          ]}
        >
          {title}
        </Text>
        <View style={[styles.side, centered ? styles.sideFixed : styles.sideEnd]} />
      </View>
    </View>
  );
};

// Layout styles for the StackAppBar header bar and title.
const styles = StyleSheet.create({
  wrap: {
    width: "100%",
  },
  shadow: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(11, 31, 58, 0.08)",
  },
  bar: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingEnd: 12,
  },
  side: {
    minWidth: 12,
    justifyContent: "center",
  },
  sideFixed: {
    width: 56,
  },
  sideEnd: {
    width: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    minWidth: 0,
  },
  titleGrow: {
    flex: 1,
  },
  titleFlex: {
    flex: 1,
  },
});

export default StackAppBar;
