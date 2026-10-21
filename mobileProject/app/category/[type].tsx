import { useLocalSearchParams } from "expo-router";
import CategoryScreen from "@/src/screens/CategoryScreen";

// Expo Router route that opens a category list from the dynamic [type] path param.
export default function CategoryRoute() {
  // Category slug from the URL path (e.g. police, hospital).
  const { type } = useLocalSearchParams<{ type: string }>();
  return <CategoryScreen categoryId={type ?? "police"} />;
}
