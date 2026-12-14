import { createContext, useContext } from "react";

// AuthContext shares the signed-in user with every page. undefined means a component forgot the provider.
// Kept apart from AuthProvider so the provider module exports only components.
export const AuthContext = createContext(undefined);

// useAuth reads the session. It throws if it is used outside AuthProvider.
export const useAuth = () => {
  // context is the value from the nearest AuthProvider, or undefined when there is none.
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
