import { Tabs } from "expo-router";
import AppTabBar from "@/src/components/AppTabBar";
import { useAppContext } from "@/src/context/AppContext";
import { statusBarFillColor } from "@/src/components/StatusBarFill";
import { useSafeLayout } from "@/src/theme/safeLayout";

// Bottom tab navigator that hosts home, search, favorites, and profile with a custom tab bar.
const BottomTabNavigator = () => {
  const { t, colors, themeMode } = useAppContext();
  // Safe-area insets used for scene padding around the tab screens.
  const { top, left, right } = useSafeLayout();
  // Background color for tab scene chrome matching the themed status bar fill.
  const barColor = statusBarFillColor(themeMode, false, "", colors.surface);

  return (
    <Tabs
      initialRouteName="home"
      detachInactiveScreens={false}
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        lazy: false,
        sceneStyle: {
          flex: 1,
          backgroundColor: barColor,
          paddingTop: top,
          paddingLeft: left,
          paddingRight: right,
        },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{ title: t("tabHome"), tabBarLabel: t("tabHome"), href: "/home" }}
      />
      <Tabs.Screen
        name="search"
        options={{ title: t("tabSearch"), tabBarLabel: t("tabSearch"), href: "/search" }}
      />
      <Tabs.Screen
        name="favorites"
        options={{ title: t("tabFavorites"), tabBarLabel: t("tabFavorites"), href: "/favorites" }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: t("tabProfile"), tabBarLabel: t("tabProfile"), href: "/profile" }}
      />
    </Tabs>
  );
};

export default BottomTabNavigator;
