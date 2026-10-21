// localStorage key for the admin JWT.
const TOKEN_KEY = 'bk_admin_token';
// localStorage key for the serialized admin user object.
const USER_KEY = 'bk_admin_user';

// Saves the JWT and user profile into localStorage after a successful sign-in.
export const persistSession = (token, user) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
};

// Reads the saved token and user from localStorage, or null if missing/invalid.
export const readSession = () => {
  // JWT string previously stored for authenticated admin requests.
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) {
    return null;
  }
  try {
    // Raw JSON string for the stored admin user profile.
    const userRaw = localStorage.getItem(USER_KEY);
    // Parsed user object, or null when nothing was stored.
    const user = userRaw ? JSON.parse(userRaw) : null;
    if (!user) {
      return null;
    }
    return { token, user };
  } catch (error) {
    console.error('Failed to parse admin session', error);
    clearSession();
    return null;
  }
};

// Removes the stored token and user so the admin is fully signed out.
export const clearSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

// Returns the stored JWT string, or an empty string when none exists.
export const getStoredToken = () => localStorage.getItem(TOKEN_KEY) || '';
