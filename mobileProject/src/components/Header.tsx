import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { useAppContext } from "@/src/context/AppContext";
import BrandMark from "@/src/components/BrandMark";

// Home screen header with brand, greeting, and online/offline sync badge.
const Header = () => {
  const { t, isOffline, lastSyncedAt, colors, user } = useAppContext();

  // Human-readable last-synced time label shown when the app is online.
  const formattedSync = useMemo(() => {
    if (!lastSyncedAt) {
      return t("loading");
    }
    // Clock time portion of the last successful sync for the badge label.
    const time = new Date(lastSyncedAt).toLocaleTimeString(undefined, {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    return `${t("syncedLabel")} ${time}`;
  }, [lastSyncedAt, t]);

  // Personalized hello line using the user's first name, or the guest title.
  const greeting = user?.fullName
    ? `${t("helloGreeting")}, ${user.fullName.split(" ")[0]}`
    : t("guestTitle");

  return (
    <View style={styles.container}>
      <View style={styles.textColumn}>
        <BrandMark />
        <Text style={[styles.title, { color: colors.text }]}>{greeting}</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t("tagline")}</Text>
      </View>
      <View
        style={[
          styles.badge,
          { backgroundColor: isOffline ? colors.dangerSoft : colors.primarySoft },
        ]}
      >
        <Ionicons
          name={isOffline ? "cloud-offline" : "shield-checkmark"}
          size={16}
          color={isOffline ? colors.danger : colors.success}
        />
        <Text style={[styles.badgeText, { color: isOffline ? colors.danger : colors.text }]}>
          {isOffline ? t("offlineBadge") : formattedSync}
        </Text>
      </View>
    </View>
  );
};

// Layout styles for the Header greeting column and sync badge.
const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: 18,
    gap: 12,
  },
  textColumn: {
    flex: 1,
  },
  title: {
    marginTop: 10,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.6,
    flexShrink: 1,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 14,
    lineHeight: 20,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    gap: 6,
    maxWidth: 168,
  },
  badgeText: {
    fontWeight: "700",
    fontSize: 11,
    flexShrink: 1,
  },
});

export default Header;
