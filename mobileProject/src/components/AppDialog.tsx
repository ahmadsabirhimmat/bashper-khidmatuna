import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppContext } from "@/src/context/AppContext";
import { floatShadow } from "@/src/theme/tokens";

// Dialog visual tone that drives icon and accent color (error, danger, or info).
type AppDialogVariant = "error" | "danger" | "info";

// Props for the shared confirm/cancel modal used across the app.
type AppDialogProps = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  variant?: AppDialogVariant;
  icon?: keyof typeof Ionicons.glyphMap;
  onConfirm: () => void;
  onCancel?: () => void;
};

// Default Ionicons glyph for each dialog variant when no custom icon is passed.
const VARIANT_ICON: Record<AppDialogVariant, keyof typeof Ionicons.glyphMap> = {
  error: "lock-closed",
  danger: "warning",
  info: "information-circle",
};

// Modal dialog that shows a titled message with confirm and optional cancel actions.
const AppDialog = ({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel,
  variant = "error",
  icon,
  onConfirm,
  onCancel,
}: AppDialogProps) => {
  const { colors } = useAppContext();
  // Safe-area insets so the dialog padding clears notches and home indicators.
  const insets = useSafeAreaInsets();
  // Primary accent color for the icon and confirm button based on variant.
  const accent = variant === "info" ? colors.primary : colors.danger;
  // Soft background tint behind the dialog icon for the current variant.
  const accentSoft = variant === "info" ? colors.primarySoft : colors.dangerSoft;

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel ?? onConfirm}>
      <Pressable
        style={[
          styles.backdrop,
          {
            paddingTop: insets.top + 16,
            paddingBottom: insets.bottom + 16,
            paddingLeft: 24 + insets.left,
            paddingRight: 24 + insets.right,
          },
        ]}
        onPress={onCancel ?? onConfirm}
      >
        <Pressable
          style={[styles.card, floatShadow, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={() => undefined}
        >
          <View style={[styles.iconWrap, { backgroundColor: accentSoft }]}>
            <Ionicons name={icon ?? VARIANT_ICON[variant]} size={26} color={accent} />
          </View>
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>
          <View style={styles.actions}>
            {cancelLabel && onCancel ? (
              <Pressable
                style={[styles.btn, styles.btnGhost, { borderColor: colors.border }]}
                onPress={onCancel}
              >
                <Text style={[styles.btnGhostText, { color: colors.text }]}>{cancelLabel}</Text>
              </Pressable>
            ) : null}
            <Pressable
              style={[
                styles.btn,
                styles.btnFill,
                { backgroundColor: variant === "info" ? colors.primary : colors.danger },
                cancelLabel ? styles.btnFlex : styles.btnSolo,
              ]}
              onPress={onConfirm}
            >
              <Text style={styles.btnFillText}>{confirmLabel}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

// Layout styles for the AppDialog modal card and action buttons.
const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(7, 26, 54, 0.55)",
    alignItems: "center",
    justifyContent: "center",
  },
  card: {
    width: "100%",
    maxWidth: 400,
    borderRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 22,
    paddingTop: 26,
    paddingBottom: 20,
    alignItems: "center",
  },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: -0.4,
  },
  message: {
    marginTop: 8,
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
  actions: {
    marginTop: 22,
    width: "100%",
    flexDirection: "row",
    gap: 10,
  },
  btn: {
    minHeight: 50,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  btnFlex: {
    flex: 1,
  },
  btnSolo: {
    width: "100%",
  },
  btnGhost: {
    flex: 1,
    borderWidth: 1,
  },
  btnGhostText: {
    fontWeight: "800",
    fontSize: 15,
  },
  btnFill: {},
  btnFillText: {
    color: "#FFFFFF",
    fontWeight: "800",
    fontSize: 15,
  },
});

export default AppDialog;
