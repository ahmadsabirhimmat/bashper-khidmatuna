import { useLocalSearchParams } from "expo-router";
import ContactScreen from "@/src/screens/ContactScreen";

// Expo Router route that opens contact details from the dynamic [id] path param.
export default function ContactRoute() {
  // Contact id from the URL path used to load the detail screen.
  const { id } = useLocalSearchParams<{ id: string }>();
  if (!id) {
    return null;
  }
  return <ContactScreen contactId={id} />;
}
