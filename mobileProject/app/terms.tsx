import PrivacyScreen from "@/src/screens/PrivacyScreen";

// Expo Router route that renders the terms of use via the shared privacy screen.
export default function TermsRoute() {
  return <PrivacyScreen kind="terms" />;
}
