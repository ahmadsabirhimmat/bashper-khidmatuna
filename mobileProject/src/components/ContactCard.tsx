import { memo } from "react";
import { Alert, Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import type { EmergencyContact } from "@/src/utils/types";
import {
  localize,
  openSMS,
  shareContact,
  districtLabel,
  displayContactName,
  displayContactAltName,
  resolveImageUrl,
} from "@/src/utils/helpers";
import { useAppContext } from "@/src/context/AppContext";
import { cardShadow } from "@/src/theme/tokens";

// Props for a contact list row with optional favorite toggle and custom press handler.
interface ContactCardProps {
  contact: EmergencyContact;
  onPress?: () => void;
  onFavoriteToggle?: () => void;
  isFavorite?: boolean;
}

// Card that shows contact summary and actions for call, SMS, share, and favorite.
const ContactCard = ({ contact, onPress, onFavoriteToggle, isFavorite }: ContactCardProps) => {
  const router = useRouter();
  const { t, categories, language, colors, copyNumber, callContact } = useAppContext();

  // Category metadata matching this contact's category slug.
  const categoryMeta = categories.find((c) => c.slug === contact.category);
  // Localized category label shown as a pill on the card.
  const categoryLabel = localize(categoryMeta?.title, language, contact.category);
  // Primary display name for the contact in the current language.
  const title = displayContactName(contact, language);
  // Alternate name line when the contact has a secondary localized name.
  const altName = displayContactAltName(contact, language);
  // Resolved absolute URL for the contact photo, if any.
  const photoUrl = resolveImageUrl(contact.imageUrl);
  // Combined district and location string shown under the name.
  const place = [districtLabel(contact.district, language), contact.location].filter(Boolean).join(" • ");
  // Opens contact details via custom handler or the contact detail route.
  const openDetails = () => {
    if (onPress) {
      onPress();
      return;
    }
    router.push(`/contact/${contact.id}` as const);
  };

  // Opens the device SMS composer for this contact's phone number.
  const handleSms = async () => {
    try {
      await openSMS(contact.phoneNumber);
    } catch {
      Alert.alert(t("sendSms"), t("smsUnavailable"));
    }
  };

  return (
    <Pressable
      style={[styles.card, cardShadow, { backgroundColor: colors.surface, borderColor: colors.border }]}
      onPress={openDetails}
    >
      <View style={styles.topRow}>
        {photoUrl ? (
          <Image source={{ uri: photoUrl }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarFallback, { backgroundColor: colors.primarySoft }]}>
            <Ionicons name="call" size={20} color={colors.primary} />
          </View>
        )}
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>
            {title}
          </Text>
          {altName ? (
            <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
              {altName}
            </Text>
          ) : null}
          {place ? (
            <Text style={[styles.subtitle, { color: colors.textSecondary }]} numberOfLines={1}>
              {place}
            </Text>
          ) : null}
          <View style={styles.metaRow}>
            {contact.category ? (
              <View style={[styles.pill, { backgroundColor: colors.primarySoft }]}>
                <Text style={[styles.pillText, { color: colors.primary }]}>{categoryLabel}</Text>
              </View>
            ) : null}
            {contact.isCritical ? (
              <View style={[styles.pill, { backgroundColor: colors.accentSoft }]}>
                <Text style={[styles.pillText, { color: colors.accent }]}>{t("criticalBadge")}</Text>
              </View>
            ) : null}
          </View>
        </View>
        {onFavoriteToggle ? (
          <Pressable
            style={[styles.iconButton, { backgroundColor: colors.chipBg }]}
            onPress={onFavoriteToggle}
          >
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={18}
              color={isFavorite ? colors.danger : colors.textMuted}
            />
          </Pressable>
        ) : null}
      </View>

      <Pressable
        style={styles.phoneRow}
        onPress={openDetails}
        onLongPress={() => void copyNumber(contact.phoneNumber)}
        delayLongPress={350}
      >
        <Text selectable={false} pointerEvents="none" style={[styles.phone, { color: colors.text }]}>
          {contact.phoneNumber}
        </Text>
      </Pressable>

      <View style={styles.actionsRow}>
        <Pressable
          style={[styles.callBtn, { backgroundColor: colors.accent }]}
          onPress={() => void callContact(contact)}
        >
          <Ionicons name="call" color="#FFFFFF" size={16} />
          <Text style={styles.callText}>{t("callNow")}</Text>
        </Pressable>
        <Pressable
          style={[styles.ghostBtn, { backgroundColor: colors.chipBg }]}
          onPress={handleSms}
        >
          <Ionicons name="chatbox-ellipses" color={colors.text} size={16} />
        </Pressable>
        <Pressable
          style={[styles.ghostBtn, { backgroundColor: colors.chipBg }]}
          onPress={() => shareContact(contact, language)}
        >
          <Ionicons name="share-social" size={16} color={colors.text} />
        </Pressable>
      </View>
    </Pressable>
  );
};

// Layout styles for the ContactCard summary, phone row, and action buttons.
const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    marginVertical: 7,
    padding: 14,
    borderWidth: 1,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 16,
    overflow: "hidden",
  },
  avatarFallback: {
    alignItems: "center",
    justifyContent: "center",
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    fontSize: 16,
    fontWeight: "800",
  },
  subtitle: {
    marginTop: 3,
    fontSize: 13,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 8,
  },
  pill: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  pillText: {
    fontSize: 11,
    fontWeight: "800",
  },
  iconButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  phoneRow: {
    marginTop: 12,
  },
  phone: {
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 12,
    gap: 8,
  },
  callBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    paddingVertical: 11,
    gap: 6,
  },
  callText: {
    color: "#FFFFFF",
    fontWeight: "800",
  },
  ghostBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
});

export default memo(ContactCard);
