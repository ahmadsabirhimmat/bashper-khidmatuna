import { ComponentProps, memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import type { ServiceCategory } from "@/src/utils/types";
import { useAppContext } from "@/src/context/AppContext";
import { localize } from "@/src/utils/helpers";
import { cardShadow } from "@/src/theme/tokens";

// Props for a tappable service category tile on the home grid.
interface CategoryCardProps {
  category: ServiceCategory;
  onPress: () => void;
}

// Pressable card that shows a category icon, title, description, and optional sticker.
const CategoryCard = ({ category, onPress }: CategoryCardProps) => {
  const { language, colors } = useAppContext();
  // Ionicons glyph name taken from the category definition.
  const iconName = category.icon as ComponentProps<typeof Ionicons>["name"];

  return (
    <Pressable
      style={[styles.card, cardShadow, { backgroundColor: colors.surface, borderColor: colors.border }]}
      onPress={onPress}
    >
      <View style={[styles.iconWrapper, { backgroundColor: category.color }]}>
        <Ionicons name={iconName} size={22} color="#FFFFFF" />
      </View>
      <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>
        {localize(category.title, language)}
      </Text>
      <Text numberOfLines={2} style={[styles.subtitle, { color: colors.textSecondary }]}>
        {localize(category.description, language)}
      </Text>
      <View style={styles.footer}>
        {category.sticker ? (
          <Text numberOfLines={1} style={[styles.sticker, { color: colors.primary }]}>
            {localize(category.sticker, language)}
          </Text>
        ) : (
          <View />
        )}
        <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
      </View>
    </Pressable>
  );
};

// Layout styles for the CategoryCard tile and footer.
const styles = StyleSheet.create({
  card: {
    width: "48%",
    maxWidth: "48%",
    minWidth: 0,
    borderRadius: 22,
    padding: 14,
    borderWidth: 1,
    minHeight: 148,
  },
  iconWrapper: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 15,
    fontWeight: "800",
  },
  subtitle: {
    fontSize: 12,
    lineHeight: 17,
    marginTop: 4,
    minHeight: 34,
  },
  footer: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  sticker: {
    flex: 1,
    fontSize: 11,
    fontWeight: "700",
  },
});

export default memo(CategoryCard);
