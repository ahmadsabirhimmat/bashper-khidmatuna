import { useRef } from "react";
import { ActivityIndicator, Image, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppContext } from "@/src/context/AppContext";
import { BrandWordmark } from "@/src/components/BrandMark";

// Benawa University seal image shown on the branded splash overlay.
const benawaLogo = require("../../assets/images/benawa-logo-dark.png");

// Deep navy background color used by the native and in-app splash screens.
const SPLASH_NAVY = "#071A36";

// Optional callback props fired once the splash layout is ready to hide.
interface AppSplashProps {
  onReady?: () => void;
}

// Full-screen branded splash overlay shown while the app finishes loading.
const AppSplash = ({ onReady }: AppSplashProps) => {
  const { t } = useAppContext();
  // Safe-area insets so splash content clears notches and home indicators.
  const insets = useSafeAreaInsets();
  // Tracks whether onReady was already fired so layout only notifies once.
  const notified = useRef(false);

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top + 16,
          paddingBottom: Math.max(insets.bottom, 16),
          paddingLeft: 32 + insets.left,
          paddingRight: 32 + insets.right,
        },
      ]}
      onLayout={() => {
        if (notified.current) {
          return;
        }
        notified.current = true;
        requestAnimationFrame(() => {
          onReady?.();
        });
      }}
    >
      <View style={styles.orbBlue} />
      <View style={styles.orbAccent} />
      <Image source={benawaLogo} style={styles.logo} resizeMode="contain" accessibilityLabel="Benawa University" />
      <BrandWordmark tone="onDark" size="hero" align="center" />
      <Text style={styles.subtitle}>{t("tagline")}</Text>
      <ActivityIndicator color="#FF4D3A" style={styles.loader} />
    </View>
  );
};

// Layout styles for the AppSplash branded overlay.
const styles = StyleSheet.create({
  screen: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: SPLASH_NAVY,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    zIndex: 9999,
  },
  orbBlue: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(26,99,244,0.28)",
    top: -80,
    right: -70,
  },
  orbAccent: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: "rgba(255,77,58,0.16)",
    bottom: 80,
    left: -50,
  },
  logo: {
    width: 236,
    height: 264,
    marginBottom: 22,
  },
  subtitle: {
    marginTop: 14,
    color: "rgba(255,255,255,0.78)",
    fontSize: 15,
    lineHeight: 22,
    textAlign: "center",
  },
  loader: {
    marginTop: 28,
  },
});

export default AppSplash;
export { SPLASH_NAVY };
