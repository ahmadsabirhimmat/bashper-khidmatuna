import { Redirect } from "expo-router";

// Root index route that immediately redirects visitors to the home tab.
export default function HomeRedirect() {
  return <Redirect href="/home" />;
}
