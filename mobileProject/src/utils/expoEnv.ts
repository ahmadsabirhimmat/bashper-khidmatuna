import Constants, { ExecutionEnvironment } from "expo-constants";

// isExpoGo is true when the app is running inside the Expo Go app, not a store or preview build.
// Expo Go cannot change the iOS status-bar settings, and it has no native Google Sign-In module.
export const isExpoGo =
  Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
