import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAppContext } from "@/src/context/AppContext";
import { cardShadow } from "@/src/theme/tokens";

// Gate card that asks signed-out users to log in or sign up before viewing the directory.
const DirectoryAuthGate = () => {
  const router = useRouter();
  const { t, colors } = useAppContext();

  return (
    <View style={[styles.card, cardShadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.iconWrap, { backgroundColor: colors.primarySoft }]}>
        <Ionicons name="lock-closed" size={22} color={colors.primary} />
      </View>
      <Text style={[styles.title, { color: colors.text }]}>{t("directoryGuardTitle")}</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{t("directoryGuardSubtitle")}</Text>
      <Pressable
        style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
        onPress={() => router.push("/auth/login")}
      >
        <Text style={styles.primaryText}>{t("login")}</Text>
      </Pressable>
      <Pressable
        style={[styles.secondaryBtn, { borderColor: colors.border }]}
        onPress={() => router.push("/auth/signup")}
      >
        <Text style={[styles.secondaryText, { color: colors.text }]}>{t("signup")}</Text>
      </Pressable>
    </View>
  );
};

// Layout styles for the DirectoryAuthGate login/signup card.
const styles = StyleSheet.create({
  card: {
    width: "100%",
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 20,
    borderRadius: 28,
    borderWidth: 1,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.3,
  },
  subtitle: {
    marginTop: 8,
    textAlign: "center",
    lineHeight: 21,
  },
  primaryBtn: {
    marginTop: 22,
    alignSelf: "stretch",
    minHeight: 52,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 16,
    textAlign: "center",
    includeFontPadding: false,
  },
  secondaryBtn: {
    marginTop: 10,
    alignSelf: "stretch",
    minHeight: 52,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  secondaryText: {
    fontWeight: "800",
    fontSize: 16,
    textAlign: "center",
    includeFontPadding: false,
  },
});

export default DirectoryAuthGate;
