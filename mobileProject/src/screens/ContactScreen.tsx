import { useCallback, useEffect, useState, type ComponentProps } from "react";
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DirectoryAuthGate from "@/src/components/DirectoryAuthGate";
import { useAppContext } from "@/src/context/AppContext";
import type { EmergencyContact } from "@/src/utils/types";
import {
  districtLabel,
  displayContactAltName,
  displayContactName,
  localize,
  openSMS,
  shareContact,
  resolveImageUrl,
} from "@/src/utils/helpers";
import { cardShadow } from "@/src/theme/tokens";
import type { AppColors } from "@/src/theme/colors";
import { pullRefreshControl, usePullToRefresh } from "@/src/components/pullRefresh";
import { useSafeLayout } from "@/src/theme/safeLayout";
import { afterPaint } from "@/src/utils/afterPaint";

// Props for the contact detail screen, identified by contact id.
interface ContactScreenProps {
  contactId: string;
}

// Ionicons glyph name type used by detail rows.
type IconName = ComponentProps<typeof Ionicons>["name"];

// Props for a labeled icon row on the contact detail card.
type DetailRowProps = {
  icon: IconName;
  label: string;
  value?: string;
  colors: AppColors;
  tint: string;
  onLongPress?: () => void;
};

// Renders one contact detail field with optional long-press copy behavior.
const DetailRow = ({ icon, label, value, colors, tint, onLongPress }: DetailRowProps) => {
  // Trimmed detail value; empty values are not rendered.
  const trimmed = value?.trim();
  if (!trimmed) {
    return null;
  }

  return (
    <Pressable
      style={styles.detailRow}
      onLongPress={onLongPress}
      delayLongPress={350}
      disabled={!onLongPress}
    >
      <View style={[styles.detailIcon, { backgroundColor: colors.chipBg }]}>
        <Ionicons name={icon} size={16} color={tint} />
      </View>
      <View style={styles.detailCopy}>
        <Text style={[styles.detailLabel, { color: colors.textMuted }]}>{label}</Text>
        <Text style={[styles.detailValue, { color: colors.text }]}>{trimmed}</Text>
      </View>
    </Pressable>
  );
};

// Contact detail screen with call, SMS, share, and favorite actions.
const ContactScreen = ({ contactId }: ContactScreenProps) => {
  // App context values for loading the contact, favorites, and call/copy actions.
  const {
    getContact,
    t,
    toggleFavorite,
    favorites,
    colors,
    user,
    criticalContacts,
    language,
    copyNumber,
    categories,
    callContact,
  } = useAppContext();
  // Bottom safe-area padding for stacked (non-tab) screens.
  const { stackSafeBottom } = useSafeLayout();
  // Contact record currently shown on the detail screen.
  const [contact, setContact] = useState<EmergencyContact | null>(null);
  // True while the initial contact fetch is in progress.
  const [loading, setLoading] = useState(true);
  // Whether this contact is a critical SOS line that guests may view.
  const isCritical = criticalContacts.some((item) => item.id === contactId);

  // Loads the contact by id, allowing guests only for critical lines.
  const loadContact = useCallback(
    async (force = false) => {
      if (!user && !isCritical) {
        setContact(null);
        setLoading(false);
        return;
      }
      if (!force) {
        setLoading(true);
      }
      try {
        // Contact details returned from context for this id.
        const data = await getContact(contactId, force);
        setContact(data);
      } finally {
        setLoading(false);
      }
    },
    [contactId, getContact, isCritical, user]
  );
  // Pull-to-refresh handler that force-reloads the contact.
  const reloadContact = useCallback(() => loadContact(true), [loadContact]);
  // Pull-to-refresh state wired to the contact reload callback.
  const { refreshing, onRefresh } = usePullToRefresh(reloadContact);

  // Loads contact details whenever the loadContact callback identity changes.
  // Deferred so the effect body starts no synchronous state update.
  useEffect(() => afterPaint(() => { void loadContact(false); }), [loadContact]);

  // Shared refresh control props for loading and detail scroll views.
  const refreshControl = pullRefreshControl({
    refreshing,
    onRefresh,
    color: colors.primary,
  });

  if (!user && !isCritical) {
    return (
      <View style={[styles.loader, { backgroundColor: colors.background, padding: 20 }]}>
        <DirectoryAuthGate />
      </View>
    );
  }

  if (loading && !contact) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={[styles.loader, { flexGrow: 1 }]}
        refreshControl={refreshControl}
      >
        <ActivityIndicator color={colors.primary} />
      </ScrollView>
    );
  }

  if (!contact) {
    return (
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={[styles.loader, { flexGrow: 1 }]}
        refreshControl={refreshControl}
      >
        <Text style={[styles.empty, { color: colors.textSecondary }]}>{t("searchEmpty")}</Text>
      </ScrollView>
    );
  }

  // Whether the current contact is already in favorites.
  const isFavorite = favorites.some((fav) => fav.id === contact.id);
  // Primary display name localized for the active language.
  const title = displayContactName(contact, language);
  // Alternate display name when a secondary localized name exists.
  const altName = displayContactAltName(contact, language);
  // Absolute image URL for the contact photo, if any.
  const photoUrl = resolveImageUrl(contact.imageUrl);
  // Category metadata used to label the contact service type.
  const categoryMeta = categories.find((item) => item.slug === contact.category);
  // Localized service category label for this contact.
  const serviceType = localize(categoryMeta?.title, language, contact.category);
  // Trimmed availability text shown in the details card.
  const availability = contact.availability?.trim() || "";
  // Trimmed description text used when it differs from availability.
  const description = contact.description?.trim() || "";
  // Description shown only when it adds information beyond availability.
  const notes = description && description !== availability ? description : "";
  // Whether the details card has any fields worth rendering.
  const hasDetails = Boolean(serviceType || availability || contact.location || contact.district || notes);

  // Opens the SMS composer for the contact number, with an alert on failure.
  const handleSms = async () => {
    try {
      await openSMS(contact.phoneNumber);
    } catch {
      Alert.alert(t("sendSms"), t("smsUnavailable"));
    }
  };

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.container,
        { backgroundColor: colors.background, paddingBottom: stackSafeBottom },
      ]}
      refreshControl={refreshControl}
    >
      {photoUrl ? (
        <Image
          source={{ uri: photoUrl }}
          style={[styles.hero, { backgroundColor: colors.surfaceAlt }]}
          resizeMode="cover"
        />
      ) : (
        <View style={[styles.heroPlaceholder, { backgroundColor: colors.hero }]}>
          <View style={styles.heroOrb} />
          <Ionicons name="call" size={42} color="#FFFFFF" />
        </View>
      )}

      <View style={styles.headerRow}>
        <View style={styles.headerCopy}>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          {altName ? (
            <Text style={{ color: colors.textSecondary }}>{altName}</Text>
          ) : contact.organization && contact.organization !== contact.name ? (
            <Text style={{ color: colors.textSecondary }}>{contact.organization}</Text>
          ) : null}
        </View>
        <Pressable
          onPress={() => toggleFavorite(contact.id)}
          style={[styles.favoriteBtn, { backgroundColor: colors.chipBg }]}
        >
          <Ionicons
            name={isFavorite ? "heart" : "heart-outline"}
            size={20}
            color={isFavorite ? colors.danger : colors.textSecondary}
          />
        </Pressable>
      </View>

      <View style={[styles.infoCard, cardShadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Pressable
          style={styles.infoRow}
          onLongPress={() => void copyNumber(contact.phoneNumber)}
          delayLongPress={350}
        >
          <Ionicons name="call" size={18} color={colors.primary} />
          <Text selectable={false} pointerEvents="none" style={[styles.infoValue, { color: colors.primary }]}>
            {contact.phoneNumber}
          </Text>
        </Pressable>
        {contact.altPhoneNumber ? (
          <Pressable
            style={styles.infoRow}
            onLongPress={() => void copyNumber(contact.altPhoneNumber!)}
            delayLongPress={350}
          >
            <Ionicons name="call-outline" size={18} color={colors.textMuted} />
            <Text selectable={false} pointerEvents="none" style={[styles.infoLabel, { color: colors.textSecondary }]}>
              {contact.altPhoneNumber}
            </Text>
          </Pressable>
        ) : null}
      </View>

      {hasDetails ? (
        <View style={[styles.infoCard, cardShadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <DetailRow
            icon="grid-outline"
            label={t("serviceTypeLabel")}
            value={serviceType}
            colors={colors}
            tint={colors.primary}
          />
          <DetailRow
            icon="time-outline"
            label={t("availabilityLabel")}
            value={availability}
            colors={colors}
            tint={colors.accent}
          />
          <DetailRow
            icon="location-outline"
            label={t("locationLabel")}
            value={contact.location}
            colors={colors}
            tint={colors.accent}
          />
          <DetailRow
            icon="map-outline"
            label={t("districtLabel")}
            value={districtLabel(contact.district, language)}
            colors={colors}
            tint={colors.primary}
          />
          <DetailRow
            icon="document-text-outline"
            label={t("descriptionLabel")}
            value={notes}
            colors={colors}
            tint={colors.primary}
          />
        </View>
      ) : null}

      <View style={styles.actionsRow}>
        <Text style={[styles.sectionLabel, { color: colors.text }]}>{t("contactActionsTitle")}</Text>
        <View style={styles.buttons}>
          <Pressable
            style={[styles.callBtn, { backgroundColor: colors.accent }]}
            onPress={() => void callContact(contact)}
          >
            <Ionicons name="call" size={18} color="#FFFFFF" />
            <Text style={styles.primaryText}>{t("callNow")}</Text>
          </Pressable>
          <Pressable
            style={[styles.ghostBtn, { backgroundColor: colors.chipBg }]}
            onPress={handleSms}
          >
            <Ionicons name="chatbox" size={18} color={colors.text} />
          </Pressable>
          <Pressable
            style={[styles.ghostBtn, { backgroundColor: colors.chipBg }]}
            onPress={() => shareContact(contact, language)}
          >
            <Ionicons name="share-social" size={18} color={colors.text} />
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
};

// Layout styles for the contact detail screen.
const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  hero: {
    width: "100%",
    maxWidth: "100%",
    height: 220,
    borderRadius: 28,
    marginBottom: 18,
    overflow: "hidden",
  },
  loader: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  empty: {
    fontSize: 16,
  },
  heroPlaceholder: {
    width: "100%",
    maxWidth: "100%",
    height: 180,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 18,
    overflow: "hidden",
  },
  heroOrb: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(26,99,244,0.35)",
    top: -40,
    right: -20,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  headerCopy: {
    flex: 1,
    paddingRight: 12,
  },
  favoriteBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
  },
  infoCard: {
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "transparent",
    gap: 14,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  infoValue: {
    fontSize: 18,
    fontWeight: "700",
  },
  infoLabel: {
    fontWeight: "500",
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  detailIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  detailCopy: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.4,
    textTransform: "uppercase",
    marginBottom: 3,
  },
  detailValue: {
    fontSize: 15,
    fontWeight: "600",
    lineHeight: 22,
  },
  actionsRow: {
    marginTop: 8,
  },
  sectionLabel: {
    marginBottom: 12,
    fontWeight: "800",
  },
  buttons: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  callBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingVertical: 13,
    borderRadius: 16,
  },
  ghostBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
});

export default ContactScreen;
