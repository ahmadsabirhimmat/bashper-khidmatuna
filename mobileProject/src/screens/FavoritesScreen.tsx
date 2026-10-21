import { useCallback } from "react";
import { View, StyleSheet, Pressable, ScrollView, Text } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import ContactCard from "@/src/components/ContactCard";
import EmptyState from "@/src/components/EmptyState";
import ScreenHeading from "@/src/components/ScreenHeading";
import { useAppContext } from "@/src/context/AppContext";
import { pullRefreshControl, usePullToRefresh } from "@/src/components/pullRefresh";
import { cardShadow } from "@/src/theme/tokens";
import { useSafeLayout } from "@/src/theme/safeLayout";

// Favorites tab screen listing the signed-in user's saved contacts.
const FavoritesScreen = () => {
  // Expo Router instance used to send guests to the login screen.
  const router = useRouter();
  // App context values for favorites list, auth gate, and refresh actions.
  const { favorites, user, t, toggleFavorite, colors, refreshFavorites } = useAppContext();
  // Bottom safe-area padding so content clears the tab bar.
  const { tabSafeBottom } = useSafeLayout();
  // Pull-to-refresh handler that reloads favorites from storage.
  const reloadFavorites = useCallback(() => refreshFavorites(user?.id), [refreshFavorites, user?.id]);
  // Pull-to-refresh state wired to the favorites reload callback.
  const { refreshing, onRefresh } = usePullToRefresh(reloadFavorites);
  // Shared refresh control props applied to favorites list and empty states.
  const refreshControl = pullRefreshControl({
    refreshing,
    onRefresh,
    color: colors.primary,
  });

  if (!user) {
    return (
      <ScrollView
        contentContainerStyle={[
          styles.screen,
          styles.centered,
          { backgroundColor: colors.background, paddingBottom: tabSafeBottom },
        ]}
        refreshControl={refreshControl}
      >
        <View
          style={[
            styles.guardCard,
            cardShadow,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <EmptyState
            icon="heart-outline"
            title={t("favoritesGuardTitle")}
            subtitle={t("favoritesGuardSubtitle")}
          />
          <Pressable
            style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
            onPress={() => router.push("/auth/login" as const)}
          >
            <Text style={styles.primaryText}>{t("goToLogin")}</Text>
          </Pressable>
        </View>
      </ScrollView>
    );
  }

  if (!favorites.length) {
    return (
      <ScrollView
        contentContainerStyle={[
          styles.screen,
          { backgroundColor: colors.background, paddingBottom: tabSafeBottom },
        ]}
        refreshControl={refreshControl}
      >
        <ScreenHeading
          brand
          title={t("favoritesTitle")}
          subtitle={t("favoritesSubtitle")}
        />
        <EmptyState icon="heart-outline" title={t("favoritesEmpty")} subtitle={t("pullToRefresh")} />
      </ScrollView>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <ScreenHeading brand title={t("favoritesTitle")} />
      <FlashList
        style={styles.list}
        contentContainerStyle={[styles.listContent, { paddingBottom: tabSafeBottom }]}
        data={favorites}
        keyExtractor={(item) => item.id}
        refreshControl={refreshControl}
        renderItem={({ item }) => (
          <ContactCard contact={item} onFavoriteToggle={() => toggleFavorite(item.id)} isFavorite />
        )}
      />
    </View>
  );
};

// Layout styles for the favorites screen.
const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 0,
  },
  guardCard: {
    width: "100%",
    paddingHorizontal: 12,
    paddingBottom: 22,
    borderRadius: 28,
    borderWidth: 1,
  },
  primaryBtn: {
    marginTop: 4,
    marginHorizontal: 14,
    minHeight: 50,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 16,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingVertical: 12,
    flexGrow: 1,
  },
});

export default FavoritesScreen;
