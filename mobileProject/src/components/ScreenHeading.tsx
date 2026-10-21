import { StyleSheet, Text, View } from "react-native";
import { useAppContext } from "@/src/context/AppContext";
import BrandMark from "@/src/components/BrandMark";

// Props for a screen title block with optional brand, kicker, and subtitle.
type ScreenHeadingProps = {
  kicker?: string;
  brand?: boolean;
  title: string;
  subtitle?: string;
};

// Reusable page heading that can show a brand mark, kicker, title, and subtitle.
const ScreenHeading = ({ kicker, brand = false, title, subtitle }: ScreenHeadingProps) => {
  const { colors } = useAppContext();

  return (
    <View style={styles.wrap}>
      {brand ? (
        <View style={styles.brand}>
          <BrandMark />
        </View>
      ) : null}
      {!brand && kicker ? (
        <Text style={[styles.kicker, { color: colors.primary }]}>{kicker}</Text>
      ) : null}
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {subtitle ? <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text> : null}
    </View>
  );
};

// Layout styles for the ScreenHeading title block.
const styles = StyleSheet.create({
  wrap: {
    marginBottom: 4,
  },
  brand: {
    marginBottom: 10,
  },
  kicker: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  title: {
    marginTop: 4,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.6,
    flexShrink: 1,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
  },
});

export default ScreenHeading;
