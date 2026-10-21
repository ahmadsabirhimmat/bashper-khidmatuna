import { Image, StyleSheet, Text, View } from "react-native";
import { useAppContext } from "@/src/context/AppContext";

// Light-theme Benawa seal image used beside the wordmark.
const logoLight = require("../../assets/images/benawa-logo.png");
// Dark-theme Benawa seal image used on dark heroes and dark mode.
const logoDark = require("../../assets/images/benawa-logo-dark.png");

// Gold accent color for the underline under the brand wordmark.
const SEAL_GOLD = "#E8A020";
// Blue ribbon color for the secondary wordmark text on light backgrounds.
const RIBBON_BLUE = "#1A7AD9";
// Lighter blue ribbon color for the secondary wordmark text on dark backgrounds.
const RIBBON_ON_DARK = "#7EC8F5";

// Color treatment for the brand mark (default surface or on-dark hero).
type BrandTone = "default" | "onDark";
// Size variant that scales logo and wordmark for compact vs hero placements.
type BrandSize = "compact" | "hero";

// Props for the text-only brand wordmark (app name split across two lines).
type BrandWordmarkProps = {
  tone?: BrandTone;
  size?: BrandSize;
  align?: "start" | "center";
};

// Renders the app name as a branded wordmark with lead, rest, and gold accent bar.
export const BrandWordmark = ({
  tone = "default",
  size = "compact",
  align = "start",
}: BrandWordmarkProps) => {
  const { t, colors, language } = useAppContext();
  // App name words used to split the lead word from the remaining phrase.
  const parts = t("appName").trim().split(/\s+/);
  // First word of the app name shown in the larger lead style.
  const lead = parts[0] ?? "";
  // Remaining words of the app name shown in the ribbon style.
  const rest = parts.slice(1).join(" ");
  // Whether the current language uses Latin script (affects letter-spacing and casing).
  const latin = language === "en";
  // Whether the wordmark should use on-dark colors.
  const onDark = tone === "onDark";
  // Whether the hero size styles should be applied.
  const hero = size === "hero";
  // Whether the wordmark and accent should be center-aligned.
  const centered = align === "center";

  return (
    <View style={[styles.wordmark, centered ? styles.wordmarkCenter : null]}>
      <Text
        style={[
          styles.lead,
          hero ? styles.leadHero : null,
          { color: onDark ? "#FFFFFF" : colors.text },
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.75}
      >
        {lead}
      </Text>
      {rest ? (
        <Text
          style={[
            styles.rest,
            hero ? styles.restHero : null,
            {
              color: onDark ? RIBBON_ON_DARK : RIBBON_BLUE,
              letterSpacing: latin ? (hero ? 3.2 : 1.8) : 0.4,
              textTransform: latin ? "uppercase" : "none",
              fontSize: latin ? (hero ? 13 : 10.5) : hero ? 16 : 13,
              lineHeight: latin ? (hero ? 18 : 14) : hero ? 22 : 17,
            },
          ]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.75}
        >
          {rest}
        </Text>
      ) : null}
      <View
        style={[
          styles.accent,
          hero ? styles.accentHero : null,
          centered ? styles.accentCenter : null,
        ]}
      />
    </View>
  );
};

// Props for the full brand mark combining logo image and wordmark.
type BrandMarkProps = {
  tone?: BrandTone;
  size?: BrandSize;
};

// Brand lockup that pairs the Benawa seal with the app wordmark.
const BrandMark = ({ tone = "default", size = "compact" }: BrandMarkProps) => {
  const { colors, themeMode } = useAppContext();
  // Whether the hero size styles should be applied to logo and divider.
  const hero = size === "hero";
  // Whether to use the dark seal (explicit onDark tone or dark theme mode).
  const onDark = tone === "onDark" || themeMode === "dark";

  return (
    <View style={styles.row}>
      <Image
        source={onDark ? logoDark : logoLight}
        style={hero ? styles.logoHero : styles.logo}
        resizeMode="contain"
        accessibilityLabel="Benawa University"
      />
      <View
        style={[
          styles.divider,
          hero ? styles.dividerHero : null,
          { backgroundColor: onDark ? "rgba(255,255,255,0.28)" : colors.border },
        ]}
      />
      <BrandWordmark tone={tone} size={size} />
    </View>
  );
};

// Layout styles for the BrandMark lockup and BrandWordmark text.
const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flexShrink: 1,
  },
  logo: {
    width: 56,
    height: 64,
  },
  logoHero: {
    width: 72,
    height: 82,
  },
  divider: {
    width: 1,
    height: 42,
    borderRadius: 1,
  },
  dividerHero: {
    height: 54,
  },
  wordmark: {
    flexShrink: 1,
    justifyContent: "center",
  },
  wordmarkCenter: {
    alignItems: "center",
  },
  lead: {
    fontSize: 22,
    fontWeight: "800",
    letterSpacing: -0.8,
    lineHeight: 26,
  },
  leadHero: {
    fontSize: 30,
    letterSpacing: -1,
    lineHeight: 34,
  },
  rest: {
    marginTop: 1,
    fontWeight: "700",
  },
  restHero: {
    marginTop: 4,
    fontWeight: "800",
  },
  accent: {
    marginTop: 7,
    width: 28,
    height: 2.5,
    borderRadius: 99,
    backgroundColor: SEAL_GOLD,
  },
  accentHero: {
    marginTop: 10,
    width: 40,
    height: 3,
  },
  accentCenter: {
    alignSelf: "center",
  },
});

export default BrandMark;
