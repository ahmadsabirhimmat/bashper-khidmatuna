import { ReactNode, createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardEvent,
} from "react-native";
import { useHeaderHeight } from "expo-router/react-navigation";
import { useAppContext } from "@/src/context/AppContext";
import BrandMark, { BrandWordmark } from "@/src/components/BrandMark";
import { cardShadow } from "@/src/theme/tokens";
import { useSafeLayout } from "@/src/theme/safeLayout";

// Props for the shared auth screen shell with hero, form card, and optional footer.
type AuthScreenLayoutProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
  compact?: boolean;
};

// Context that lets focused auth fields request a scroll so they stay visible above the keyboard.
const AuthKeyboardContext = createContext<() => void>(() => undefined);

// Hook that returns the scroll-into-view callback for the current auth form field.
export const useAuthFieldFocus = () => useContext(AuthKeyboardContext);

// Shared layout for auth screens with a branded hero, keyboard-aware scroll, and form card.
const AuthScreenLayout = ({
  title,
  subtitle,
  children,
  footer,
  compact = false,
}: AuthScreenLayoutProps) => {
  const { t, colors } = useAppContext();
  // Bottom safe padding used when the keyboard is open or closed.
  const { stackSafeBottom } = useSafeLayout();
  // Navigation header height so KeyboardAvoidingView offsets correctly on iOS.
  const headerHeight = useHeaderHeight();
  // Ref to the ScrollView used to scroll focused fields into view.
  const scrollRef = useRef<ScrollView>(null);
  // Current vertical scroll offset of the auth form ScrollView.
  const scrollY = useRef(0);
  // Y position of the top of the on-screen keyboard in window coordinates.
  const keyboardTop = useRef(0);
  // Whether the software keyboard is currently visible.
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  // Scrolls the currently focused TextInput up so it sits above the keyboard.
  const scrollFocusedFieldIntoView = useCallback((top = keyboardTop.current) => {
    if (!top) {
      return;
    }
    // Currently focused TextInput instance, if any, measured for scroll offset.
    const input = TextInput.State.currentlyFocusedInput?.();
    if (!input) {
      return;
    }
    input.measureInWindow((_x, y, _width, height) => {
      // Bottom edge of the focused field plus padding, in window coordinates.
      const fieldBottom = y + height + 20;
      if (fieldBottom <= top) {
        return;
      }
      scrollRef.current?.scrollTo({
        y: Math.max(0, scrollY.current + (fieldBottom - top)),
        animated: true,
      });
    });
  }, []);

  // Called when an auth field gains focus to keep it visible above the keyboard.
  const onFieldFocus = useCallback(() => {
    requestAnimationFrame(() => {
      setTimeout(() => scrollFocusedFieldIntoView(), 80);
    });
  }, [scrollFocusedFieldIntoView]);

  useEffect(() => {
    // Platform-specific keyboard show event name.
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    // Platform-specific keyboard hide event name.
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    // Records keyboard top edge and scrolls the focused field into view when shown.
    const onShow = (event: KeyboardEvent) => {
      keyboardTop.current = event.endCoordinates.screenY;
      setKeyboardOpen(true);
      requestAnimationFrame(() => {
        setTimeout(() => scrollFocusedFieldIntoView(keyboardTop.current), Platform.OS === "ios" ? 60 : 120);
      });
    };
    // Clears keyboard tracking state when the keyboard hides.
    const onHide = () => {
      keyboardTop.current = 0;
      setKeyboardOpen(false);
    };

    // Subscription for keyboard show events.
    const showSub = Keyboard.addListener(showEvent, onShow);
    // Subscription for keyboard hide events.
    const hideSub = Keyboard.addListener(hideEvent, onHide);
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [scrollFocusedFieldIntoView]);

  // Whether the hero should use the compact layout (forced or keyboard open).
  const shrinkHero = compact || keyboardOpen;

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.background }]}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={Platform.OS === "ios" ? headerHeight : 0}
    >
      <AuthKeyboardContext.Provider value={onFieldFocus}>
      <ScrollView
        ref={scrollRef}
        style={styles.flex}
        contentContainerStyle={[
          styles.scroll,
          { paddingBottom: keyboardOpen ? stackSafeBottom + 24 : stackSafeBottom },
        ]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        automaticallyAdjustKeyboardInsets
        showsVerticalScrollIndicator={false}
        onScroll={(event) => {
          scrollY.current = event.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={16}
      >
        <View
          style={[
            styles.hero,
            { backgroundColor: colors.hero },
            shrinkHero ? styles.heroCompact : null,
          ]}
        >
          <View style={styles.heroOrb} />
          <View style={styles.heroOrbAccent} />
          {keyboardOpen ? (
            <View style={styles.lockupCompact}>
              <BrandWordmark tone="onDark" />
            </View>
          ) : (
            <View style={styles.lockup}>
              <BrandMark tone="onDark" />
            </View>
          )}
          {keyboardOpen ? null : (
            <Text style={[styles.tagline, { color: colors.heroMuted }]}>{t("tagline")}</Text>
          )}
        </View>

        <View
          style={[
            styles.card,
            cardShadow,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
          {keyboardOpen ? null : (
            <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text>
          )}
          {children}
        </View>

        {footer ? <View style={styles.footer}>{footer}</View> : null}
      </ScrollView>
      </AuthKeyboardContext.Provider>
    </KeyboardAvoidingView>
  );
};

// Layout styles for the AuthScreenLayout hero, form card, and footer.
const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    flexGrow: 1,
  },
  hero: {
    overflow: "hidden",
    paddingHorizontal: 24,
    paddingTop: 18,
    paddingBottom: 36,
  },
  heroCompact: {
    paddingTop: 10,
    paddingBottom: 22,
  },
  heroOrb: {
    position: "absolute",
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: "rgba(26,99,244,0.35)",
    top: -50,
    right: -30,
  },
  heroOrbAccent: {
    position: "absolute",
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: "rgba(255,77,58,0.18)",
    bottom: -36,
    left: -20,
  },
  lockup: {
    marginBottom: 12,
  },
  lockupCompact: {
    marginBottom: 4,
  },
  tagline: {
    marginTop: 2,
    fontSize: 13,
    lineHeight: 18,
  },
  card: {
    marginHorizontal: 16,
    marginTop: -18,
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    letterSpacing: -0.4,
  },
  subtitle: {
    marginTop: 8,
    marginBottom: 22,
    fontSize: 14,
    lineHeight: 21,
  },
  footer: {
    paddingHorizontal: 24,
    paddingTop: 8,
  },
});

export default AuthScreenLayout;
