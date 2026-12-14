import { createContext, useContext } from 'react';

// React context that holds the admin auth session and login helpers.
// Kept apart from AuthProvider so the provider module exports only components.
export const AuthContext = createContext(null);

// Hook that reads AuthContext and throws if used outside AuthProvider.
export const useAuth = () => {
  // Auth context value; must be provided by AuthProvider above.
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
