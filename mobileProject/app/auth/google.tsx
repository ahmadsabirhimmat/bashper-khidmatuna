import { Redirect } from "expo-router";

/** Leftover deep link from the old browser Google flow. Never show unmatched route. */
export default function GoogleAuthCallbackRoute() {
  return <Redirect href="/auth/login" />;
}
