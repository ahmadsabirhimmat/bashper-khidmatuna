import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAppContext } from "@/src/context/AppContext";
import { floatShadow } from "@/src/theme/tokens";
import { useSafeLayout } from "@/src/theme/safeLayout";
import { isValidAfghanPhone } from "@/src/utils/helpers";
import { afterPaint } from "@/src/utils/afterPaint";
import type { AppColors } from "@/src/theme/colors";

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

// Account details screen for editing the signed-in user's name and phone.
const AccountScreen = () => {
  // Expo Router instance used to bounce guests back to profile.
  const router = useRouter();
  // Auth user, profile update action, and theme values from app context.
  const { user, isReady, t, colors, themeMode, updateProfile, showToast } = useAppContext();
  // Bottom safe-area padding for stacked (non-tab) screens.
  const { stackSafeBottom } = useSafeLayout();
  // Editable full name draft for the profile form.
  const [editName, setEditName] = useState(user?.fullName || "");
  // Editable phone number draft for the profile form.
  const [editPhone, setEditPhone] = useState(user?.phoneNumber || "");
  // Validation or API error message for the profile form.
  const [editError, setEditError] = useState("");
  // True while a profile update request is in progress.
  const [savingProfile, setSavingProfile] = useState(false);

  // Redirects to profile when hydration finished and no user is signed in.
  useEffect(() => {
    if (isReady && !user) {
      router.replace("/profile");
    }
  }, [isReady, user, router]);

  // Resyncs the editable fields whenever the stored user profile changes.
  // Deferred so the effect body starts no synchronous state update.
  useEffect(
    () =>
      afterPaint(() => {
        setEditName(user?.fullName || "");
        setEditPhone(user?.phoneNumber || "");
      }),
    [user?.fullName, user?.phoneNumber]
  );

  // True when name or phone differs from the saved user profile.
  const dirty = useMemo(() => {
    if (!user) {
      return false;
    }
    return (
      editName.trim() !== (user.fullName || "").trim() ||
      editPhone.trim() !== (user.phoneNumber || "").trim()
    );
  }, [editName, editPhone, user]);

  // Validates and saves the edited name and phone to the server.
  const handleSaveProfile = async () => {
    // Trimmed name value about to be saved.
    const nextName = editName.trim();
    // Trimmed phone value about to be saved.
    const nextPhone = editPhone.trim();
    if (!nextName) {
      setEditError(t("nameRequired"));
      return;
    }
    if (!isValidAfghanPhone(nextPhone)) {
      setEditError(t("invalidPhone"));
      return;
    }
    if (!dirty) {
      return;
    }
    setEditError("");
    setSavingProfile(true);
    try {
      await updateProfile({ fullName: nextName, phoneNumber: nextPhone });
      showToast(t("profileSaved"));
    } catch (error) {
      setEditError(error instanceof Error && error.message ? error.message : t("profileUpdateFailed"));
    } finally {
      setSavingProfile(false);
    }
  };

  if (!user) {
    return null;
  }

  // Whether the save button should be enabled.
  const canSave = dirty && !savingProfile;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={{
          backgroundColor: colors.background,
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: stackSafeBottom + 28,
        }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.intro}>
          <View style={[styles.avatar, { backgroundColor: colors.primarySoft, borderColor: colors.border }]}>
            <Text style={[styles.avatarText, { color: colors.primary }]}>
              {initialsFrom(editName || user.fullName, user.email)}
            </Text>
          </View>
          <Text style={[styles.introHint, { color: colors.textSecondary }]}>{t("profileSettingHint")}</Text>
        </View>

        <View style={styles.fields}>
          <ProfileField
            colors={colors}
            dark={themeMode === "dark"}
            icon="person"
            label={t("nameLabel")}
            placeholder={t("namePlaceholder")}
            value={editName}
            onChangeText={(value) => {
              setEditName(value);
              setEditError("");
            }}
            autoCapitalize="words"
            autoComplete="name"
            textContentType="name"
            editable={!savingProfile}
          />
          <ProfileField
            colors={colors}
            dark={themeMode === "dark"}
            icon="mail"
            label={t("emailLabel")}
            value={user.email}
            editable={false}
            locked
            helper={t("emailLocked")}
          />
          <ProfileField
            colors={colors}
            dark={themeMode === "dark"}
            icon="call"
            label={t("phoneLabel")}
            placeholder={t("phonePlaceholder")}
            value={editPhone}
            onChangeText={(value) => {
              setEditPhone(value);
              setEditError("");
            }}
            keyboardType="phone-pad"
            autoComplete="tel"
            textContentType="telephoneNumber"
            editable={!savingProfile}
          />
        </View>

        {editError ? <Text style={[styles.error, { color: colors.danger }]}>{editError}</Text> : null}

        <Pressable
          style={[
            styles.saveBtn,
            floatShadow,
            { backgroundColor: canSave ? colors.primary : colors.chipBg },
          ]}
          onPress={() => void handleSaveProfile()}
          disabled={!canSave}
        >
          {savingProfile ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={[styles.saveBtnText, { color: canSave ? "#FFFFFF" : colors.textMuted }]}>
              {t("saveProfile")}
            </Text>
          )}
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

// Props for a labeled profile input row with optional lock state.
type ProfileFieldProps = TextInputProps & {
  colors: AppColors;
  dark: boolean;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  helper?: string;
  locked?: boolean;
};

// Reusable labeled input row used for name, email, and phone fields.
const ProfileField = ({
  colors,
  dark,
  icon,
  label,
  helper,
  locked,
  editable = true,
  onFocus,
  onBlur,
  ...inputProps
}: ProfileFieldProps) => {
  // Whether this profile field currently has keyboard focus.
  const [focused, setFocused] = useState(false);
  // True when the field should show the focused accent styling.
  const active = focused && editable && !locked;

  return (
    <View
      style={[
        styles.fieldCard,
        {
          backgroundColor: locked ? colors.surfaceAlt : colors.surface,
          borderColor: active ? colors.primary : colors.border,
        },
      ]}
    >
      <View
        style={[
          styles.fieldIcon,
          { backgroundColor: dark ? colors.chipBg : active ? colors.primarySoft : "#EEF3FA" },
        ]}
      >
        <Ionicons name={icon} size={18} color={active ? colors.primary : colors.textSecondary} />
      </View>
      <View style={styles.fieldCopy}>
        <Text style={[styles.fieldLabel, { color: active ? colors.primary : colors.textMuted }]}>{label}</Text>
        <TextInput
          {...inputProps}
          editable={editable && !locked}
          placeholderTextColor={colors.textMuted}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.fieldInput, { color: locked ? colors.textSecondary : colors.text }]}
        />
        {helper ? <Text style={[styles.fieldHelper, { color: colors.textMuted }]}>{helper}</Text> : null}
      </View>
      {locked ? <Ionicons name="lock-closed" size={16} color={colors.textMuted} /> : null}
    </View>
  );
};

// Layout styles for the account screen.
const styles = StyleSheet.create({
  intro: {
    alignItems: "center",
    marginBottom: 22,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  avatarText: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: 0.4,
  },
  introHint: {
    marginTop: 6,
    fontSize: 13,
    lineHeight: 19,
    textAlign: "center",
    paddingHorizontal: 12,
  },
  fields: {
    gap: 12,
  },
  fieldCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  fieldIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  fieldCopy: {
    flex: 1,
    minWidth: 0,
  },
  fieldLabel: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  fieldInput: {
    marginTop: 2,
    fontSize: 16,
    fontWeight: "700",
    paddingVertical: Platform.OS === "ios" ? 4 : 2,
  },
  fieldHelper: {
    marginTop: 4,
    fontSize: 11,
    fontWeight: "600",
  },
  error: {
    marginTop: 14,
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center",
  },
  saveBtn: {
    marginTop: 22,
    minHeight: 54,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  saveBtnText: {
    fontWeight: "800",
    fontSize: 16,
  },
});

export default AccountScreen;
