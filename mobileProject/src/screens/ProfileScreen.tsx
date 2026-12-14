import { useCallback, useState, type ReactNode } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useAppContext } from "@/src/context/AppContext";
import { LANGUAGE_CYCLE, LANGUAGE_LABELS, type LanguageCode } from "@/src/utils/types";
import { DeveloperContactPanel, ProviderPortalPanel } from "@/src/components/DeveloperContactCard";
import { pullRefreshControl, usePullToRefresh } from "@/src/components/pullRefresh";
import AppDialog from "@/src/components/AppDialog";
import { cardShadow } from "@/src/theme/tokens";
import { useSafeLayout } from "@/src/theme/safeLayout";
import type { AppColors } from "@/src/theme/colors";
import { BENAWA_UNIVERSITY_URL } from "@/src/utils/constants";
import { isExpoGo } from "@/src/utils/expoEnv";

// Display labels for each supported language option in the preferences panel.
const LANGUAGE_OPTIONS: Record<
  LanguageCode,
  { code: string; native: string; english: string }
> = {
  en: { code: "EN", native: "English", english: "English" },
  ps: { code: "PS", native: "پښتو", english: "Pashto" },
  dr: { code: "DR", native: "دری", english: "Dari" },
};

// Ionicons glyph name type used by profile menu icons.
type IconName = keyof typeof Ionicons.glyphMap;
// Which expandable profile panel is currently open, if any.
type OpenPanel = "language" | "theme" | "provider" | "developer" | null;

// Icon name and color presets for each profile menu row.
const ICON = {
  person: { name: "person" as const, bg: "#EAF1FF", fg: "#1A63F4" },
  login: { name: "log-in" as const, bg: "#EAF1FF", fg: "#1A63F4" },
  signup: { name: "person-add" as const, bg: "#EDE9FE", fg: "#7C3AED" },
  language: { name: "globe" as const, bg: "#EDE9FE", fg: "#7C3AED" },
  theme: { name: "color-palette" as const, bg: "#FEF3C7", fg: "#D97706" },
  about: { name: "information-circle" as const, bg: "#CFFAFE", fg: "#0E7490" },
  privacy: { name: "shield-checkmark" as const, bg: "#D1FAE5", fg: "#059669" },
  terms: { name: "document-text" as const, bg: "#E0E7FF", fg: "#4F46E5" },
  provider: { name: "briefcase" as const, bg: "#DBEAFE", fg: "#1D4ED8" },
  benawa: { name: "school" as const, bg: "#FEF3C7", fg: "#D97706" },
  developer: { name: "code-slash" as const, bg: "#FCE7F3", fg: "#DB2777" },
  logout: { name: "log-out" as const, bg: "#EEF3FA", fg: "#5A6B86" },
  delete: { name: "trash" as const, bg: "#FFF1F3", fg: "#E11D48" },
  update: { name: "cloud-download" as const, bg: "#D1FAE5", fg: "#059669" },
};

// Play Store page used when the in-app update flow cannot start.
const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=af.bashper.khidmatuna";

// Play update helpers. Null in Expo Go, which does not include this native module.
type StoreUpdates = {
  checkForUpdate: () => Promise<{ updateAvailable: boolean }>;
  startUpdate: (isImmediate?: boolean) => Promise<boolean>;
};

// Loads the Play update library only in a store or preview build.
// The import is dynamic so Expo Go, which has no ExpoInAppUpdates module, never loads it.
const loadStoreUpdates = async (): Promise<StoreUpdates | null> => {
  if (isExpoGo) {
    return null;
  }
  try {
    return (await import("expo-in-app-updates")) as unknown as StoreUpdates;
  } catch {
    return null;
  }
};

// Builds two-letter avatar initials from a name or email.
const initialsFrom = (name?: string, email?: string) => {
  // Fallback text used when deriving avatar initials.
  const source = (name || email || "BK").trim();
  // Name parts used to pick first and last initials.
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
};

// Profile tab screen for account actions, preferences, legal links, and support.
const ProfileScreen = () => {
  // Expo Router instance used for account, auth, and legal navigation.
  const router = useRouter();
  // App context values for auth, language, theme, logout, and refresh.
  const {
    user,
    language,
    setLanguageCode,
    t,
    logout,
    deleteAccount,
    themeMode,
    setThemeMode,
    colors,
    refreshApp,
  } = useAppContext();
  // Bottom safe-area padding so content clears the tab bar.
  const { tabSafeBottom } = useSafeLayout();
  // Which expandable preferences or support panel is open.
  const [openPanel, setOpenPanel] = useState<OpenPanel>(null);
  // Whether the delete-account confirmation dialog is visible.
  const [confirmDelete, setConfirmDelete] = useState(false);
  // True only when Google Play has a newer build than the one installed on this phone.
  const [updateAvailable, setUpdateAvailable] = useState(false);
  // True while the Play update screen is opening.
  const [updating, setUpdating] = useState(false);
  // Pull-to-refresh handler that refreshes app directory data.
  const reloadProfile = useCallback(() => refreshApp(), [refreshApp]);
  // Pull-to-refresh state wired to the profile reload callback.
  const { refreshing, onRefresh } = usePullToRefresh(reloadProfile);

  // Ask Play if a newer version is published. Hide the button when the check is unavailable.
  const lookForStoreUpdate = useCallback(() => {
    // Async wrapper keeps the focus callback itself synchronous for React Navigation.
    void (async () => {
      const updates = await loadStoreUpdates();
      if (!updates) {
        setUpdateAvailable(false);
        return;
      }
      try {
        // Result of the Play update check.
        const result = await updates.checkForUpdate();
        setUpdateAvailable(Boolean(result.updateAvailable));
      } catch {
        setUpdateAvailable(false);
      }
    })();
  }, []);

  useFocusEffect(lookForStoreUpdate);

  // Opens the Play update. If that flow cannot start, open the store listing instead.
  const updateApp = async () => {
    setUpdating(true);
    try {
      const updates = await loadStoreUpdates();
      const started = updates ? await updates.startUpdate(true) : false;
      if (!started) {
        await Linking.openURL(PLAY_STORE_URL);
      }
    } catch {
      await Linking.openURL(PLAY_STORE_URL);
    } finally {
      setUpdating(false);
    }
  };

  // Name shown in the profile hero for guests or signed-in users.
  const displayName = user?.fullName || user?.email || t("guestTitle");
  // Avatar initials derived from the current user identity.
  const initials = initialsFrom(user?.fullName, user?.email);
  // Opens a profile panel, or closes it if that panel is already open.
  const togglePanel = (panel: OpenPanel) =>
    setOpenPanel((current) => (current === panel ? null : panel));

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ backgroundColor: colors.background, paddingBottom: tabSafeBottom }}
      keyboardShouldPersistTaps="handled"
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
        <View style={styles.avatarRing}>
          <View style={styles.avatar}>
            <Text style={[styles.avatarText, { color: colors.heroText }]}>{initials}</Text>
          </View>
        </View>
        <Text style={[styles.heroName, { color: colors.heroText }]}>{displayName}</Text>
        <View style={[styles.statusPill, { backgroundColor: "rgba(255,255,255,0.12)" }]}>
          <View style={[styles.statusDot, { backgroundColor: user ? colors.success : colors.accent }]} />
          <Text style={[styles.statusText, { color: colors.heroText }]}>
            {user ? t("signedInAs") : t("guestTitle")}
          </Text>
        </View>
      </View>

      {updateAvailable ? (
        <MenuGroup overlap colors={colors}>
          <MenuItem
            icon={ICON.update}
            title={updating ? t("loading") : t("updateApp")}
            subtitle={t("updateAppHint")}
            colors={colors}
            last
            onPress={() => {
              if (!updating) {
                void updateApp();
              }
            }}
          />
        </MenuGroup>
      ) : null}

      <MenuGroup title={t("accountSection")} overlap={updateAvailable ? false : true} colors={colors}>
        {user ? (
          <MenuItem
            icon={ICON.person}
            title={t("accountDetails")}
            colors={colors}
            last
            onPress={() => router.push("/account")}
          />
        ) : (
          <>
            <MenuItem
              icon={ICON.login}
              title={t("login")}
              subtitle={t("loginSubtitle")}
              colors={colors}
              onPress={() => router.push("/auth/login")}
            />
            <MenuItem
              icon={ICON.signup}
              title={t("signup")}
              subtitle={t("signupSubtitle")}
              colors={colors}
              last
              onPress={() => router.push("/auth/signup")}
            />
          </>
        )}
      </MenuGroup>

      <MenuGroup title={t("preferencesSection")} colors={colors}>
        <MenuItem
          icon={ICON.language}
          title={t("languagePreferences")}
          subtitle={LANGUAGE_LABELS[language]}
          colors={colors}
          expanded={openPanel === "language"}
          onPress={() => togglePanel("language")}
        />
        {openPanel === "language" ? (
          <View style={[styles.panel, { borderColor: colors.border, backgroundColor: colors.surfaceAlt }]}>
            {LANGUAGE_CYCLE.map((code, index) => {
              // Whether this language option is the currently selected language.
              const active = language === code;
              // Display labels for the language option being rendered.
              const option = LANGUAGE_OPTIONS[code];
              return (
                <Pressable
                  key={code}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  style={[
                    styles.langOption,
                    index < LANGUAGE_CYCLE.length - 1
                      ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border }
                      : null,
                    active ? { backgroundColor: colors.primarySoft } : null,
                  ]}
                  onPress={() => setLanguageCode(code)}
                >
                  <View
                    style={[
                      styles.langCodeBadge,
                      {
                        backgroundColor: active ? colors.primary : colors.chipBg,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text style={[styles.langCodeText, { color: active ? "#FFFFFF" : colors.textSecondary }]}>
                      {option.code}
                    </Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.langNative, { color: colors.text }]}>{option.native}</Text>
                    <Text style={[styles.langEnglish, { color: colors.textSecondary }]}>{option.english}</Text>
                  </View>
                  {active ? <Ionicons name="checkmark-circle" size={20} color={colors.primary} /> : null}
                </Pressable>
              );
            })}
          </View>
        ) : null}

        <MenuItem
          icon={ICON.theme}
          title={t("themeSection")}
          subtitle={themeMode === "dark" ? t("themeDark") : t("themeLight")}
          colors={colors}
          last
          expanded={openPanel === "theme"}
          onPress={() => togglePanel("theme")}
        />
        {openPanel === "theme" ? (
          <View style={styles.themeRow}>
            <Pressable
              style={[
                styles.themeCard,
                {
                  borderColor: themeMode === "light" ? colors.primary : colors.border,
                  backgroundColor: themeMode === "light" ? colors.primarySoft : colors.chipBg,
                },
              ]}
              onPress={() => setThemeMode("light")}
            >
              <View style={[styles.themePreview, { backgroundColor: "#FFFFFF" }]}>
                <Ionicons name="sunny" size={20} color="#F5A524" />
              </View>
              <Text style={[styles.themeBtnText, { color: colors.text }]}>{t("themeLight")}</Text>
            </Pressable>
            <Pressable
              style={[
                styles.themeCard,
                {
                  borderColor: themeMode === "dark" ? colors.primary : colors.border,
                  backgroundColor: themeMode === "dark" ? colors.primarySoft : colors.chipBg,
                },
              ]}
              onPress={() => setThemeMode("dark")}
            >
              <View style={[styles.themePreview, { backgroundColor: "#0B1F3A" }]}>
                <Ionicons name="moon" size={18} color="#F2F6FC" />
              </View>
              <Text style={[styles.themeBtnText, { color: colors.text }]}>{t("themeDark")}</Text>
            </Pressable>
          </View>
        ) : null}
      </MenuGroup>

      <MenuGroup title={t("privacyLegal")} colors={colors}>
        <MenuItem
          icon={ICON.about}
          title={t("aboutTitle")}
          subtitle={t("aboutMissionTitle")}
          colors={colors}
          onPress={() => router.push("/about")}
        />
        <MenuItem
          icon={ICON.privacy}
          title={t("privacyTitle")}
          subtitle={t("privacyOpen")}
          colors={colors}
          onPress={() => router.push("/privacy")}
        />
        <MenuItem
          icon={ICON.terms}
          title={t("termsTitle")}
          subtitle={t("termsOpen")}
          colors={colors}
          last
          onPress={() => router.push("/terms")}
        />
      </MenuGroup>

      <MenuGroup title={t("profileSupport")} colors={colors}>
        <MenuItem
          icon={ICON.provider}
          title={t("providerPortalTitle")}
          subtitle={t("providerTab")}
          colors={colors}
          expanded={openPanel === "provider"}
          onPress={() => togglePanel("provider")}
        />
        {openPanel === "provider" ? (
          <View style={styles.embed}>
            <ProviderPortalPanel colors={colors} />
          </View>
        ) : null}
        <MenuItem
          icon={ICON.benawa}
          title={t("benawaTitle")}
          subtitle="benawa.edu.af"
          colors={colors}
          onPress={() => {
            void Linking.openURL(BENAWA_UNIVERSITY_URL);
          }}
        />
        <MenuItem
          icon={ICON.developer}
          title={t("developerTitle")}
          subtitle={t("developerName")}
          colors={colors}
          last
          expanded={openPanel === "developer"}
          onPress={() => togglePanel("developer")}
        />
        {openPanel === "developer" ? (
          <View style={styles.embed}>
            <DeveloperContactPanel colors={colors} />
          </View>
        ) : null}
      </MenuGroup>

      {user ? (
        <MenuGroup colors={colors}>
          <MenuItem
            icon={ICON.logout}
            title={t("logout")}
            colors={colors}
            onPress={() => void logout()}
          />
          <MenuItem
            icon={ICON.delete}
            title={t("deleteAccount")}
            colors={colors}
            danger
            last
            onPress={() => setConfirmDelete(true)}
          />
        </MenuGroup>
      ) : null}

      <AppDialog
        visible={confirmDelete}
        variant="danger"
        icon="trash"
        title={t("deleteAccount")}
        message={t("deleteAccountWarning")}
        cancelLabel={t("cancel")}
        confirmLabel={t("deleteAccount")}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          setConfirmDelete(false);
          void deleteAccount();
        }}
      />
    </ScrollView>
  );
};

// Card group that wraps related profile menu rows under an optional title.
const MenuGroup = ({
  title,
  overlap,
  colors,
  children,
}: {
  title?: string;
  overlap?: boolean;
  colors: AppColors;
  children: ReactNode;
}) => (
  <View style={[overlap ? styles.overlapWrap : styles.groupWrap]}>
    {title ? <Text style={[styles.groupTitle, { color: colors.textMuted }]}>{title}</Text> : null}
    <View style={[styles.group, cardShadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {children}
    </View>
  </View>
);

// Single profile menu row with icon, title, optional subtitle, and chevron.
const MenuItem = ({
  icon,
  title,
  subtitle,
  colors,
  onPress,
  last,
  expanded,
  danger,
}: {
  icon: { name: IconName; bg: string; fg: string };
  title: string;
  subtitle?: string;
  colors: AppColors;
  onPress?: () => void;
  last?: boolean;
  expanded?: boolean;
  danger?: boolean;
}) => {
  // Theme mode used to adjust menu icon well colors in dark mode.
  const { themeMode } = useAppContext();
  // Chevron icon reflecting whether an expandable row is open.
  const chevron = onPress ? (expanded ? "chevron-up" : "chevron-forward") : undefined;
  // Shared icon/title/subtitle content used for pressable and static menu rows.
  const content = (
    <>
      <View style={[styles.iconWell, { backgroundColor: themeMode === "dark" ? colors.surfaceAlt : icon.bg }]}>
        <Ionicons name={icon.name} size={18} color={icon.fg} />
      </View>
      <View style={styles.itemCopy}>
        <Text style={[styles.itemTitle, { color: danger ? colors.danger : colors.text }]} numberOfLines={1}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={[styles.itemSubtitle, { color: colors.textSecondary }]} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {chevron ? <Ionicons name={chevron} size={18} color={colors.textMuted} /> : null}
    </>
  );

  return onPress ? (
    <Pressable
      style={[styles.item, !last ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border } : null]}
      onPress={onPress}
    >
      {content}
    </Pressable>
  ) : (
    <View
      style={[styles.item, !last ? { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.border } : null]}
    >
      {content}
    </View>
  );
};

// Layout styles for the profile screen.
const styles = StyleSheet.create({
  hero: {
    overflow: "hidden",
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 48,
    alignItems: "center",
  },
  heroOrb: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: "rgba(26,99,244,0.30)",
    top: -80,
    right: -60,
  },
  heroOrbAccent: {
    position: "absolute",
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: "rgba(255,77,58,0.16)",
    bottom: -40,
    left: -50,
  },
  avatarRing: {
    padding: 4,
    borderRadius: 44,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.35)",
    marginBottom: 14,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(255,255,255,0.16)",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 28,
    fontWeight: "800",
  },
  heroName: {
    fontSize: 24,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.4,
  },
  statusPill: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: 999,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontWeight: "700",
    fontSize: 12,
  },
  overlapWrap: {
    marginTop: -28,
    marginHorizontal: 16,
  },
  groupWrap: {
    marginTop: 18,
    marginHorizontal: 16,
  },
  groupTitle: {
    marginLeft: 6,
    marginBottom: 8,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  group: {
    borderRadius: 24,
    borderWidth: 1,
    overflow: "hidden",
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  iconWell: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  itemCopy: {
    flex: 1,
    minWidth: 0,
  },
  itemTitle: {
    fontSize: 15,
    fontWeight: "800",
  },
  itemSubtitle: {
    marginTop: 2,
    fontSize: 12,
    lineHeight: 17,
  },
  panel: {
    marginHorizontal: 10,
    marginBottom: 10,
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  langOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 12,
  },
  langCodeBadge: {
    minWidth: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  langCodeText: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.6,
  },
  langNative: {
    fontSize: 15,
    fontWeight: "800",
  },
  langEnglish: {
    marginTop: 2,
    fontSize: 12,
    fontWeight: "600",
  },
  themeRow: {
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  themeCard: {
    flex: 1,
    borderWidth: 1.5,
    borderRadius: 18,
    paddingVertical: 14,
    alignItems: "center",
    gap: 8,
  },
  themePreview: {
    width: 44,
    height: 44,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  themeBtnText: {
    fontWeight: "800",
  },
  embed: {
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
});

export default ProfileScreen;
