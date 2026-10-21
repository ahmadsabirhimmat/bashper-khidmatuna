import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { FlashList } from "@shopify/flash-list";
import { useLocalSearchParams } from "expo-router";
import SearchBar from "@/src/components/SearchBar";
import ContactCard from "@/src/components/ContactCard";
import DirectoryAuthGate from "@/src/components/DirectoryAuthGate";
import EmptyState from "@/src/components/EmptyState";
import ScreenHeading from "@/src/components/ScreenHeading";
import { useAppContext } from "@/src/context/AppContext";
import { pullRefreshControl, usePullToRefresh } from "@/src/components/pullRefresh";
import { useSafeLayout } from "@/src/theme/safeLayout";

// Search screen for querying the emergency contacts directory.
const SearchScreen = () => {
  // Optional route query params, including an initial search string.
  const params = useLocalSearchParams<{ q?: string }>();
  // Current search text entered by the user.
  const [query, setQuery] = useState(params.q ?? "");
  // App context values for search results, favorites toggles, and auth gating.
  const { searchResults, performSearch, t, searchLoading, favorites, toggleFavorite, colors, refreshApp, user } =
    useAppContext();
  // Bottom safe-area padding so content clears the tab bar.
  const { tabSafeBottom } = useSafeLayout();
  // Pull-to-refresh handler that re-runs the current search or refreshes the app.
  const reloadSearch = useCallback(() => {
    if (query.trim().length >= 2) {
      return performSearch(query);
    }
    return refreshApp();
  }, [performSearch, query, refreshApp]);
  // Pull-to-refresh state wired to the search reload callback.
  const { refreshing, onRefresh } = usePullToRefresh(reloadSearch);

  // Debounces search input and clears results when the query is too short.
  useEffect(() => {
    if (query.trim().length < 2) {
      performSearch("");
      return;
    }
    // Debounce timer that waits briefly before running the search.
    const delay = setTimeout(() => {
      performSearch(query);
    }, 300);
    return () => clearTimeout(delay);
  }, [performSearch, query]);

  if (!user) {
    return (
      <View
        style={[
          styles.container,
          styles.gateScreen,
          { backgroundColor: colors.background, paddingBottom: tabSafeBottom },
        ]}
      >
        <DirectoryAuthGate />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlashList
        data={searchResults}
        keyExtractor={(item) => item.id}
        style={styles.listFill}
        contentContainerStyle={[styles.list, { paddingBottom: tabSafeBottom }]}
        keyboardShouldPersistTaps="handled"
        refreshControl={pullRefreshControl({
          refreshing,
          onRefresh,
          color: colors.primary,
        })}
        ListHeaderComponent={
          <View>
            <ScreenHeading
              brand
              title={t("searchHeading")}
              subtitle={t("searchHint")}
            />
            <SearchBar
              style={styles.searchBar}
              value={query}
              placeholder={t("searchPlaceholder")}
              onChangeText={setQuery}
              onClear={() => setQuery("")}
            />
            {searchLoading && query.length >= 2 ? (
              <View style={styles.loader}>
                <ActivityIndicator color={colors.primary} />
              </View>
            ) : null}
            {!searchLoading && query.length >= 2 && !searchResults.length ? (
              <EmptyState icon="search-outline" title={t("searchEmpty")} />
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <ContactCard
            contact={item}
            onFavoriteToggle={() => toggleFavorite(item.id)}
            isFavorite={favorites.some((fav) => fav.id === item.id)}
          />
        )}
      />
    </View>
  );
};

// Layout styles for the search screen.
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  gateScreen: {
    justifyContent: "center",
  },
  searchBar: {
    marginTop: 18,
  },
  loader: {
    marginTop: 30,
    alignItems: "center",
  },
  listFill: {
    flex: 1,
  },
  list: {
    flexGrow: 1,
  },
});

export default SearchScreen;
