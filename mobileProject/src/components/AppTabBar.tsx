import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import type { BottomTabBarProps } from "expo-router/js-tabs";
import * as Haptics from "expo-haptics";
import { useAppContext } from "@/src/context/AppContext";
import { floatShadow } from "@/src/theme/tokens";
import { useSafeLayout } from "@/src/theme/safeLayout";

// MaterialCommunityIcons glyph name used for tab bar icons.
type TabIconName = keyof typeof MaterialCommunityIcons.glyphMap;

// Active and idle icon names keyed by bottom-tab route name.
const TAB_ICONS: Record<string, { active: TabIconName; idle: TabIconName }> = {
  home: { active: "home-variant", idle: "home-variant-outline" },
  search: { active: "magnify", idle: "magnify" },
  favorites: { active: "cards-heart", idle: "cards-heart-outline" },
  profile: { active: "account-circle", idle: "account-circle-outline" },
};

// Custom floating bottom tab bar that renders icons, labels, and haptic navigation.
const AppTabBar = ({ state, descriptors, navigation }: BottomTabBarProps) => {
  const { colors } = useAppContext();
  // Safe padding values so the dock clears the home indicator and side insets.
  const { tabBarPadBottom, tabBarPadLeft, tabBarPadRight } = useSafeLayout();

  return (
    <View
      style={[
        styles.dock,
        {
          paddingBottom: tabBarPadBottom,
          paddingLeft: tabBarPadLeft,
          paddingRight: tabBarPadRight,
        },
      ]}
    >
      <View
        style={[
          styles.wrap,
          floatShadow,
          {
            backgroundColor: colors.tabBar,
            borderColor: colors.border,
          },
        ]}
      >
        <View style={styles.row}>
          {state.routes.map((route, index) => {
            // Whether this tab is the currently selected route.
            const focused = state.index === index;
            const { options } = descriptors[route.key];
            // Visible label taken from tab options or falling back to the route name.
            const label =
              typeof options.tabBarLabel === "string"
                ? options.tabBarLabel
                : typeof options.title === "string"
                  ? options.title
                  : route.name;
            // Icon pair for this route, or a generic circle if the route is unknown.
            const icons = TAB_ICONS[route.name] ?? { active: "circle", idle: "circle-outline" };
            // Icon and label color that highlights the focused tab.
            const tint = focused ? colors.primary : colors.tabInactive;

            // Navigates to the pressed tab after emitting tabPress and optional haptics.
            const onPress = () => {
              // Tab press event listeners can call preventDefault to block navigation.
              const event = navigation.emit({
                type: "tabPress",
                target: route.key,
                canPreventDefault: true,
              });
              if (!focused && !event.defaultPrevented) {
                if (Platform.OS !== "web") {
                  Haptics.selectionAsync().catch(() => undefined);
                }
                navigation.navigate(route.name);
              }
            };

            return (
              <Pressable
                key={route.key}
                accessibilityRole="button"
                accessibilityState={{ selected: focused }}
                accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
                onPress={onPress}
                style={[
                  styles.tab,
                  focused ? { backgroundColor: colors.primarySoft } : null,
                ]}
              >
                <MaterialCommunityIcons
                  name={focused ? icons.active : icons.idle}
                  size={24}
                  color={tint}
                />
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                  style={[styles.label, { color: tint }]}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
};

// Layout styles for the AppTabBar floating dock and tab buttons.
const styles = StyleSheet.create({
  dock: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  wrap: {
    borderRadius: 28,
    borderWidth: 1,
    paddingTop: 6,
    paddingBottom: 6,
    paddingHorizontal: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 20,
  },
  label: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.2,
    maxWidth: "100%",
    textAlign: "center",
  },
});

export default AppTabBar;
