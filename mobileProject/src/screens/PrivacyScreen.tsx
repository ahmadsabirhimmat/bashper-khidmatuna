import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useAppContext } from "@/src/context/AppContext";
import { fetchPolicy, fetchTerms, type PrivacyPolicy } from "@/src/services/api";
import { pullRefreshControl, usePullToRefresh } from "@/src/components/pullRefresh";
import { localize } from "@/src/utils/helpers";
import { rewriteLegalCopy } from "@/src/utils/constants";
import type { LocalizedCopy } from "@/src/utils/types";
import { cardShadow } from "@/src/theme/tokens";
import { useSafeLayout } from "@/src/theme/safeLayout";
import { afterPaint } from "@/src/utils/afterPaint";

// Normalizes optional localized legal copy through rewriteLegalCopy for each language.
const asCopy = (value?: Partial<LocalizedCopy>): LocalizedCopy | undefined => {
  if (!value) return undefined;
  return {
    en: rewriteLegalCopy(value.en || ""),
    ps: rewriteLegalCopy(value.ps || ""),
    dr: rewriteLegalCopy(value.dr || ""),
  };
};

// Which legal document this screen is displaying.
type LegalKind = "privacy" | "terms";

// Lookup of fetchers and translation keys for privacy versus terms screens.
const LEGAL_KEYS: Record<
  LegalKind,
  {
    fetch: () => Promise<PrivacyPolicy>;
    title: "privacyTitle" | "termsTitle";
    loading: "privacyLoading" | "termsLoading";
    error: "privacyError" | "termsError";
    empty: "privacyEmpty" | "termsEmpty";
  }
> = {
  privacy: {
    fetch: fetchPolicy,
    title: "privacyTitle",
    loading: "privacyLoading",
    error: "privacyError",
    empty: "privacyEmpty",
  },
  terms: {
    fetch: fetchTerms,
    title: "termsTitle",
    loading: "termsLoading",
    error: "termsError",
    empty: "termsEmpty",
  },
};

// Legal document screen for privacy policy or terms of use.
const PrivacyScreen = ({ kind = "privacy" }: { kind?: LegalKind }) => {
  // Expo Router instance used to navigate back from the legal screen.
  const router = useRouter();
  // Translations, theme colors, and active language from app context.
  const { t, colors, language } = useAppContext();
  // Bottom safe-area padding for stacked (non-tab) screens.
  const { stackSafeBottom } = useSafeLayout();
  // Fetcher and copy keys for the selected legal document kind.
  const keys = LEGAL_KEYS[kind];
  // Fetched privacy or terms document payload.
  const [policy, setPolicy] = useState<PrivacyPolicy | null>(null);
  // True while the legal document request is in flight.
  const [loading, setLoading] = useState(true);
  // Error message when the legal document fails to load.
  const [error, setError] = useState("");

  // Latest translator, kept in a ref so a language change does not restart the fetch.
  const translateRef = useRef(t);

  useEffect(() => {
    translateRef.current = t;
  }, [t]);

  // Fetches the privacy or terms document for the current kind.
  const loadPolicy = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      // Legal document returned by the configured API fetcher.
      const data = await keys.fetch();
      setPolicy(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : translateRef.current(keys.error));
    } finally {
      setLoading(false);
    }
  }, [keys]);

  // Loads the legal document whenever the privacy/terms kind changes.
  // Deferred so the effect body starts no synchronous state update.
  useEffect(() => afterPaint(() => { void loadPolicy(); }), [loadPolicy]);

  // Pull-to-refresh handler that reloads the legal document.
  const reloadPolicy = useCallback(() => {
    void loadPolicy();
  }, [loadPolicy]);
  // Pull-to-refresh state wired to the legal reload callback.
  const { refreshing, onRefresh } = usePullToRefresh(reloadPolicy);

  // Localized document title with a translated fallback.
  const title = localize(asCopy(policy?.title), language, t(keys.title));
  // Localized document subtitle for the hero section.
  const subtitle = localize(asCopy(policy?.subtitle), language, "");
  // Legal document sections to render, or an empty list.
  const sections = Array.isArray(policy?.sections) ? policy.sections : [];
  // Formatted last-updated date for the legal document, if present.
  const updatedAt = policy?.updatedAt
    ? new Intl.DateTimeFormat(language === "dr" ? "fa-AF" : language === "ps" ? "ps-AF" : "en-GB", {
        dateStyle: "medium",
      }).format(new Date(policy.updatedAt))
    : "";

  return (
    <ScrollView
      contentContainerStyle={{ backgroundColor: colors.background, paddingBottom: stackSafeBottom }}
      showsVerticalScrollIndicator={false}
      refreshControl={pullRefreshControl({
        refreshing,
        onRefresh,
        color: colors.primary,
      })}
    >
      <View style={[styles.hero, { backgroundColor: colors.hero }]}>
        <View style={styles.heroOrb} />
        <View style={styles.heroOrbAccent} />
        <Text style={[styles.brand, { color: colors.accent }]}>{t("privacyLegal")}</Text>
        <Text style={[styles.title, { color: colors.heroText }]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.tagline, { color: colors.heroMuted }]}>{subtitle}</Text>
        ) : null}
        {updatedAt ? (
          <Text style={[styles.updated, { color: colors.heroMuted }]}>
            {t("privacyUpdated")}: {updatedAt}
          </Text>
        ) : null}
      </View>

      {loading ? (
        <View style={[styles.section, cardShadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <ActivityIndicator color={colors.primary} />
          <Text style={[styles.body, { color: colors.textSecondary, marginTop: 12 }]}>
            {t(keys.loading)}
          </Text>
        </View>
      ) : null}

      {error ? (
        <View style={[styles.section, cardShadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.error, { color: colors.danger }]}>{error}</Text>
        </View>
      ) : null}

      {!loading && !error
        ? sections.length
          ? sections.map((section, index) => {
              // Localized heading for one legal section.
              const heading = localize(asCopy(section.heading), language, "");
              // Localized body text for one legal section.
              const body = localize(asCopy(section.body), language, "");
              if (!heading && !body) return null;
              return (
                <View key={`${heading}-${index}`} style={[styles.section, cardShadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  {heading ? (
                    <Text style={[styles.sectionTitle, { color: colors.text }]}>{heading}</Text>
                  ) : null}
                  {body ? <Text style={[styles.body, { color: colors.textSecondary }]}>{body}</Text> : null}
                </View>
              );
            })
          : (
              <View style={[styles.section, cardShadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.body, { color: colors.textSecondary }]}>{t(keys.empty)}</Text>
              </View>
            )
        : null}

      <Pressable
        style={[styles.backBtn, cardShadow, { borderColor: colors.border, backgroundColor: colors.surface }]}
        onPress={() => router.back()}
      >
        <Text style={[styles.backText, { color: colors.text }]}>{t("aboutBack")}</Text>
      </Pressable>
    </ScrollView>
  );
};

// Layout styles for the privacy and terms screen.
const styles = StyleSheet.create({
  hero: {
    overflow: "hidden",
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 32,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  heroOrb: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(26,99,244,0.32)",
    top: -60,
    right: -40,
  },
  heroOrbAccent: {
    position: "absolute",
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: "rgba(255,77,58,0.18)",
    bottom: -40,
    left: -24,
  },
  brand: {
    fontWeight: "800",
    letterSpacing: 0.8,
    textTransform: "uppercase",
    fontSize: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    marginTop: 8,
    letterSpacing: -0.4,
  },
  tagline: {
    marginTop: 8,
    lineHeight: 22,
  },
  updated: {
    marginTop: 12,
    fontWeight: "700",
    fontSize: 12,
  },
  section: {
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
  },
  sectionTitle: {
    fontWeight: "800",
    fontSize: 16,
    marginBottom: 8,
  },
  body: {
    lineHeight: 22,
  },
  error: {
    marginTop: 8,
  },
  backBtn: {
    marginHorizontal: 16,
    marginTop: 18,
    borderRadius: 16,
    borderWidth: 1,
    paddingVertical: 14,
    alignItems: "center",
  },
  backText: {
    fontWeight: "800",
  },
});

export default PrivacyScreen;
