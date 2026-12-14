import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { FlashList } from "@shopify/flash-list";
import DirectoryAuthGate from "@/src/components/DirectoryAuthGate";
import ContactCard from "@/src/components/ContactCard";
import EmptyState from "@/src/components/EmptyState";
import ScreenHeading from "@/src/components/ScreenHeading";
import { useAppContext } from "@/src/context/AppContext";
import { KANDAHAR_DISTRICTS } from "@/src/utils/constants";
import { localize, districtLabel } from "@/src/utils/helpers";
import type { EmergencyContact } from "@/src/utils/types";
import { pullRefreshControl, usePullToRefresh } from "@/src/components/pullRefresh";
import { useSafeLayout } from "@/src/theme/safeLayout";
import { afterPaint } from "@/src/utils/afterPaint";
import { Ionicons } from "@expo/vector-icons";

// Props for the category contacts list, identified by category slug.
interface CategoryScreenProps {
  categoryId: string;
}

// Category screen listing contacts for one service category with district filters.
const CategoryScreen = ({ categoryId }: CategoryScreenProps) => {
  // App context values for loading contacts, favorites, location, and district filters.
  const {
    loadContacts,
    categories,
    t,
    toggleFavorite,
    favorites,
    isSyncing,
    language,
    selectedDistrict,
    setSelectedDistrict,
    userDistrict,
    requestLocation,
    colors,
    user,
    isOffline,
  } = useAppContext();
  // Bottom safe-area padding for stacked (non-tab) screens.
  const { stackSafeBottom } = useSafeLayout();
  // Contacts currently shown for this category after filters.
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);

  // Category metadata matching the route slug for headings.
  const currentCategory = categories.find((category) => category.slug === categoryId);

  // Loads contacts for this category, optionally forcing a network refresh.
  const fetchContacts = useCallback(
    async (force = false) => {
      // Contact list returned from context for the current category.
      const data = await loadContacts(categoryId, force);
      setContacts(data);
    },
    [categoryId, loadContacts]
  );
  // Pull-to-refresh handler that force-reloads category contacts.
  const reloadCategory = useCallback(() => fetchContacts(true), [fetchContacts]);
  // Pull-to-refresh state wired to the category reload callback.
  const { refreshing, onRefresh } = usePullToRefresh(reloadCategory);

  // Reloads contacts when the category, district filter, user, or location district changes.
  useEffect(() => {
    if (!user) {
      return undefined;
    }
    // Deferred so the effect body starts no synchronous state update.
    return afterPaint(() => {
      void fetchContacts(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [categoryId, selectedDistrict, user, userDistrict]);

  if (!user) {
    return (
      <View style={[styles.gateScreen, { backgroundColor: colors.background }]}>
        <DirectoryAuthGate />
      </View>
    );
  }

  if (!contacts.length && isSyncing) {
    return (
      <View style={[styles.loaderContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator color={colors.primary} />
        <Text style={[styles.loaderText, { color: colors.textSecondary }]}>{t("loading")}</Text>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <FlashList
        style={styles.listFill}
        contentContainerStyle={[styles.list, { paddingBottom: stackSafeBottom }]}
        data={contacts}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ContactCard
            contact={item}
            onFavoriteToggle={() => toggleFavorite(item.id)}
            isFavorite={favorites.some((fav) => fav.id === item.id)}
          />
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <ScreenHeading
              kicker={t("categoriesTitle")}
              title={localize(currentCategory?.title, language)}
              subtitle={localize(currentCategory?.description, language)}
            />
            <Pressable
              style={[styles.locationChip, { backgroundColor: colors.primarySoft }]}
              onPress={() => {
                if (!userDistrict) {
                  void requestLocation();
                }
              }}
            >
              <Ionicons name="navigate" size={14} color={colors.primary} />
              <Text style={[styles.locationText, { color: colors.primary }]}>
                {userDistrict ? `${t("nearYou")}: ${userDistrict}` : t("useMyLocation")}
              </Text>
            </Pressable>
            {isOffline && !isSyncing ? (
              <View style={[styles.offlineBox, { backgroundColor: colors.dangerSoft, borderColor: colors.danger }]}>
                <Ionicons name="cloud-offline-outline" size={18} color={colors.danger} />
                <View style={styles.offlineCopy}>
                  <Text style={[styles.offlineTitle, { color: colors.text }]}>{t("noInternetTitle")}</Text>
                  <Text style={[styles.offlineBody, { color: colors.textSecondary }]}>{t("noInternetBody")}</Text>
                </View>
              </View>
            ) : null}
            <Text style={[styles.filterLabel, { color: colors.text }]}>{t("filterByDistrict")}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
              <Pressable
                style={[
                  styles.chip,
                  {
                    backgroundColor: !selectedDistrict ? colors.primary : colors.chipBg,
                  },
                ]}
                onPress={() => setSelectedDistrict(null)}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: !selectedDistrict ? "#FFFFFF" : colors.text },
                  ]}
                >
                  {t("allDistricts")}
                </Text>
              </Pressable>
              {KANDAHAR_DISTRICTS.map((district) => {
                // Whether this district chip is the currently selected filter.
                const active = selectedDistrict === district;
                return (
                  <Pressable
                    key={district}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.primary : colors.chipBg,
                      },
                    ]}
                    onPress={() => setSelectedDistrict(active ? null : district)}
                  >
                    <Text style={[styles.chipText, { color: active ? "#FFFFFF" : colors.text }]}>
                      {districtLabel(district, language)}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        }
        refreshControl={pullRefreshControl({
          refreshing,
          onRefresh,
          color: colors.primary,
        })}
        ListEmptyComponent={
          !isSyncing && !isOffline ? (
            <EmptyState icon="search-outline" title={t("searchEmpty")} subtitle={t("pullToRefresh")} />
          ) : null
        }
      />
    </View>
  );
};

// Layout styles for the category screen.
const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  listFill: {
    flex: 1,
  },
  list: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    marginBottom: 16,
  },
  locationChip: {
    marginTop: 14,
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  locationText: {
    fontWeight: "800",
    fontSize: 12,
  },
  offlineBox: {
    marginTop: 16,
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  offlineCopy: {
    flex: 1,
  },
  offlineTitle: {
    fontWeight: "800",
    fontSize: 15,
  },
  offlineBody: {
    marginTop: 4,
    lineHeight: 20,
    fontSize: 13,
  },
  filterLabel: {
    marginTop: 18,
    marginBottom: 10,
    fontWeight: "800",
    fontSize: 13,
  },
  chips: {
    gap: 8,
    paddingBottom: 4,
  },
  chip: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  chipText: {
    fontWeight: "800",
    fontSize: 13,
  },
  gateScreen: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loaderText: {
    marginTop: 8,
  },
});

export default CategoryScreen;
