import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { useAppContext } from "@/src/context/AppContext";
import type { PrivacyPolicy } from "@/src/services/api";
import { localize } from "@/src/utils/helpers";
import { BENAWA_UNIVERSITY_URL } from "@/src/utils/constants";
import { cardShadow } from "@/src/theme/tokens";

// Props for the Benawa University info card driven by a policy-style document.
type BenawaUniversityCardProps = {
  doc: PrivacyPolicy | null;
  error?: string;
};

// Card that renders Benawa University title, sections, and a link to the university website.
const BenawaUniversityCard = ({ doc, error }: BenawaUniversityCardProps) => {
  const { t, colors, language } = useAppContext();

  if (!doc && !error) {
    return null;
  }

  // Localized card title with a fallback to the default Benawa title string.
  const title = localize(doc?.title, language, t("benawaTitle"));
  // Localized subtitle under the title when the document provides one.
  const subtitle = localize(doc?.subtitle, language);
  // Section list from the document, or an empty array when missing.
  const sections = Array.isArray(doc?.sections) ? doc.sections : [];

  return (
    <View style={[styles.section, cardShadow, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text
        style={[
          styles.kicker,
          { color: colors.primary, textTransform: language === "en" ? "uppercase" : "none" },
        ]}
      >
        {t("benawaTitle")}
      </Text>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      {subtitle ? <Text style={[styles.body, { color: colors.textSecondary }]}>{subtitle}</Text> : null}
      {error ? <Text style={[styles.error, { color: colors.danger }]}>{error}</Text> : null}
      {sections.map((section, index) => {
        // Localized heading for this document section.
        const heading = localize(section.heading, language);
        // Localized body copy for this document section.
        const body = localize(section.body, language);
        if (!heading && !body) {
          return null;
        }
        return (
          <View key={`${heading}-${index}`} style={styles.block}>
            {heading ? <Text style={[styles.heading, { color: colors.text }]}>{heading}</Text> : null}
            {body ? <Text style={[styles.body, { color: colors.textSecondary }]}>{body}</Text> : null}
          </View>
        );
      })}
      <Pressable
        onPress={() => {
          void Linking.openURL(BENAWA_UNIVERSITY_URL);
        }}
        style={styles.linkWrap}
      >
        <Text style={[styles.link, { color: colors.primary }]}>{t("benawaWebsite")}</Text>
      </Pressable>
    </View>
  );
};

// Layout styles for the BenawaUniversityCard section and link.
const styles = StyleSheet.create({
  section: {
    marginTop: 16,
    marginHorizontal: 16,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
  },
  kicker: {
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 0.6,
    textTransform: "uppercase",
    marginBottom: 6,
  },
  title: {
    fontWeight: "800",
    fontSize: 16,
    marginBottom: 8,
  },
  heading: {
    fontWeight: "800",
    fontSize: 14,
    marginBottom: 4,
  },
  body: {
    lineHeight: 22,
  },
  block: {
    marginTop: 12,
  },
  error: {
    marginTop: 8,
  },
  linkWrap: {
    marginTop: 14,
  },
  link: {
    fontWeight: "800",
    fontSize: 14,
  },
});

export default BenawaUniversityCard;
