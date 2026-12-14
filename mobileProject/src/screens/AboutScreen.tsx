import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAppContext } from "@/src/context/AppContext";
import { fetchAboutOverview, fetchBenawa, type AboutOverview, type PrivacyPolicy } from "@/src/services/api";
import { DeveloperContactCard } from "@/src/components/DeveloperContactCard";
import BenawaUniversityCard from "@/src/components/BenawaUniversityCard";
import { pullRefreshControl, usePullToRefresh } from "@/src/components/pullRefresh";
import { cardShadow } from "@/src/theme/tokens";
import { useSafeLayout } from "@/src/theme/safeLayout";
import { afterPaint } from "@/src/utils/afterPaint";

// About screen showing app mission, Benawa info, coverage stats, and developer contact.
const AboutScreen = () => {
  // Expo Router instance used to navigate back from the about screen.
  const router = useRouter();
  // Translations and theme colors from the shared app context.
  const { t, colors } = useAppContext();
  // Bottom safe-area padding for stacked (non-tab) screens.
  const { stackSafeBottom } = useSafeLayout();
  // Remote about overview payload with coverage and totals.
  const [about, setAbout] = useState<AboutOverview | null>(null);
  // Benawa University policy document shown in the about section.
  const [benawa, setBenawa] = useState<PrivacyPolicy | null>(null);
  // Error message when the Benawa document fails to load.
  const [benawaError, setBenawaError] = useState("");
  // True while the about overview request is in flight.
  const [loading, setLoading] = useState(true);
  // Error message when the about overview request fails.
  const [error, setError] = useState("");

  // Latest translator, kept in a ref so a language change does not restart the fetch.
  const translateRef = useRef(t);

  useEffect(() => {
    translateRef.current = t;
  }, [t]);

  // Fetches about overview and Benawa content in parallel for this screen.
  const loadAbout = useCallback(async () => {
    setLoading(true);
    setError("");
    setBenawaError("");
    try {
      // Settled results for about overview and Benawa fetch attempts.
      const [data, university] = await Promise.all([
        fetchAboutOverview(),
        fetchBenawa().catch((err) => {
          setBenawaError(err instanceof Error ? err.message : translateRef.current("benawaError"));
          return null;
        }),
      ]);
      setAbout(data);
      setBenawa(university);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load about info");
    } finally {
      setLoading(false);
    }
  }, []);

  // Loads about content once when the screen mounts.
  // Deferred so the effect body starts no synchronous state update.
  useEffect(() => afterPaint(() => { void loadAbout(); }), [loadAbout]);

  // Pull-to-refresh handler that reloads about content.
  const reloadAbout = useCallback(() => loadAbout(), [loadAbout]);
  // Pull-to-refresh state wired to the about reload callback.
  const { refreshing, onRefresh } = usePullToRefresh(reloadAbout);

  // Stat cards derived from about totals for the coverage grid.
  const rows = [
    { label: t("aboutServices"), value: about?.totals?.approved, icon: "checkmark-circle-outline" as const },
    { label: t("aboutHospitals"), value: about?.totals?.hospitals, icon: "medkit-outline" as const },
    { label: t("aboutPharmacies"), value: about?.totals?.pharmacies, icon: "flask-outline" as const },
    { label: t("aboutFieldUnits"), value: about?.totals?.fieldUnits, icon: "car-outline" as const },
    { label: t("aboutDistricts"), value: about?.coverage?.districtsCovered, icon: "map-outline" as const },
    { label: t("aboutCritical"), value: about?.totals?.criticalLines, icon: "flash-outline" as const },
  ];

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
        <Text style={[styles.brand, { color: colors.accent }]}>{t("appName")}</Text>
        <Text style={[styles.title, { color: colors.heroText }]}>{t("aboutTitle")}</Text>
        <Text style={[styles.tagline, { color: colors.heroMuted }]}>{t("tagline")}</Text>
      </View>

      <View style={[styles.section, cardShadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t("aboutMissionTitle")}</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>{t("aboutMissionBody")}</Text>
      </View>

      <BenawaUniversityCard doc={benawa} error={benawaError} />

      <View style={[styles.section, cardShadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t("aboutCoverageTitle")}</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>{t("aboutCoverageBody")}</Text>
        {about?.coverage?.province ? (
          <Text style={[styles.province, { color: colors.primary }]}>
            {about.coverage.province}
            {about.coverage.totalDistricts
              ? ` · ${about.coverage.districtsCovered ?? 0}/${about.coverage.totalDistricts}`
              : ""}
          </Text>
        ) : null}
      </View>

      <View style={[styles.section, cardShadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t("aboutStatsTitle")}</Text>
        {loading ? <ActivityIndicator color={colors.primary} style={{ marginTop: 12 }} /> : null}
        {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
        {!loading && !error ? (
          <View style={styles.grid}>
            {rows.map((row) => (
              <View
                key={row.label}
                style={[styles.gridItem, { backgroundColor: colors.primarySoft }]}
              >
                <Ionicons name={row.icon} size={20} color={colors.primary} />
                <Text style={[styles.gridValue, { color: colors.text }]}>{row.value ?? "—"}</Text>
                <Text style={[styles.gridLabel, { color: colors.textSecondary }]}>{row.label}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>

      <DeveloperContactCard showProviderLink colors={colors} />

      <View style={[styles.section, cardShadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t("emergencyDisclaimerTitle")}</Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>{t("emergencyDisclaimerBody")}</Text>
      </View>

      <Pressable
        style={[styles.backBtn, cardShadow, { borderColor: colors.border, backgroundColor: colors.surface }]}
        onPress={() => router.back()}
      >
        <Text style={[styles.backText, { color: colors.text }]}>{t("aboutBack")}</Text>
      </Pressable>
    </ScrollView>
  );
};

// Layout styles for the about screen.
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
  province: {
    marginTop: 12,
    fontWeight: "700",
  },
  error: {
    marginTop: 8,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: 8,
  },
  gridItem: {
    width: "47%",
    maxWidth: "48%",
    flexGrow: 1,
    borderRadius: 16,
    padding: 14,
    gap: 4,
  },
  gridValue: {
    fontSize: 20,
    fontWeight: "800",
  },
  gridLabel: {
    fontWeight: "600",
    fontSize: 12,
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

export default AboutScreen;
