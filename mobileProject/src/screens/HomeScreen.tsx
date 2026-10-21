import { useCallback } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import Header from "@/src/components/Header";
import CategoryCard from "@/src/components/CategoryCard";
import SearchBar from "@/src/components/SearchBar";
import { useAppContext } from "@/src/context/AppContext";
import { sanitizeCriticalContacts } from "@/src/utils/constants";
import { pullRefreshControl, usePullToRefresh } from "@/src/components/pullRefresh";
import { useSafeLayout } from "@/src/theme/safeLayout";

// Home tab screen showing critical SOS lines and service categories.
const HomeScreen = () => {
  // Expo Router instance used to navigate to search and category screens.
  const router = useRouter();
  // App context values needed for home content, refresh, and SOS call/copy actions.
  const { categories, t, criticalContacts, colors, user, refreshApp, copyNumber, callContact } = useAppContext();
  // Bottom safe-area padding so content clears the tab bar.
  const { tabSafeBottom } = useSafeLayout();
  // Pull-to-refresh handler that reloads categories and critical contacts.
  const reloadHome = useCallback(() => refreshApp(), [refreshApp]);
  // Pull-to-refresh state wired to the home reload callback.
  const { refreshing, onRefresh } = usePullToRefresh(reloadHome);

  // Opens the search screen when the search bar is pressed.
  const navigateToSearch = () => {
    router.push("/search");
  };

  // Navigates to the category contacts list for the given category slug.
  const navigateToCategory = (slug: string) => {
    router.push(`/category/${slug}` as const);
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        { backgroundColor: colors.background, paddingBottom: tabSafeBottom },
      ]}
      refreshControl={pullRefreshControl({
        refreshing,
        onRefresh,
        color: colors.primary,
      })}
    >
      <Header />
      {user ? (
        <SearchBar placeholder={t("searchPlaceholder")} onPress={navigateToSearch} />
      ) : null}

      <View style={[styles.sosCard, { backgroundColor: colors.hero }]}>
        <View style={styles.sosGlow} />
        <Text style={[styles.sosKicker, { color: colors.accent }]}>{t("criticalBadge")}</Text>
        <Text style={[styles.sosTitle, { color: colors.heroText }]}>{t("offlineReadyTitle")}</Text>
        <Text style={[styles.sosSubtitle, { color: colors.heroMuted }]}>{t("offlineReadySubtitle")}</Text>
        <View style={styles.sosGrid}>
          {sanitizeCriticalContacts(criticalContacts).map((contact) => (
            <Pressable
              key={contact.id}
              style={[styles.sosTile, { backgroundColor: colors.overlay }]}
              onPress={() => void callContact(contact)}
              onLongPress={() => void copyNumber(contact.phoneNumber)}
              delayLongPress={350}
            >
              <Ionicons name="call" size={16} color={colors.accent} />
              <Text style={[styles.sosName, { color: colors.heroText }]} numberOfLines={1}>
                {contact.name}
              </Text>
              <Text selectable={false} pointerEvents="none" numberOfLines={1} style={styles.sosPhone}>
                {contact.phoneNumber}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t("categoriesTitle")}</Text>
      </View>
      <View style={styles.grid}>
        {categories.map((category) => (
          <CategoryCard
            key={category.id}
            category={category}
            onPress={() => navigateToCategory(category.slug)}
          />
        ))}
      </View>
    </ScrollView>
  );
};

// Layout styles for the home screen.
const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  sosCard: {
    borderRadius: 28,
    padding: 18,
    marginTop: 18,
    overflow: "hidden",
  },
  sosGlow: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(255,77,58,0.18)",
    top: -60,
    right: -40,
  },
  sosKicker: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  sosTitle: {
    marginTop: 6,
    fontSize: 22,
    fontWeight: "800",
  },
  sosSubtitle: {
    marginTop: 6,
    lineHeight: 20,
    fontSize: 13,
  },
  sosGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
    marginTop: 16,
  },
  sosTile: {
    width: "48%",
    maxWidth: "48%",
    borderRadius: 18,
    padding: 12,
    minHeight: 92,
  },
  sosName: {
    marginTop: 10,
    fontWeight: "700",
    fontSize: 13,
  },
  sosPhone: {
    marginTop: 4,
    color: "#FFB4A8",
    fontWeight: "800",
    fontSize: 20,
    letterSpacing: 0.4,
  },
  sectionHeader: {
    marginTop: 26,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 12,
  },
});

export default HomeScreen;
