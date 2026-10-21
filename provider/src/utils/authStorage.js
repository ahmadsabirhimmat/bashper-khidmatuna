// TOKEN_KEY is the localStorage name for the login token. The API sends it back as Authorization: Bearer.
const TOKEN_KEY = 'ec_auth_token';
// USER_KEY is the localStorage name for the signed-in user object, saved as a JSON string.
const USER_KEY = 'ec_auth_user';

// saveAuthSession writes the token and the user so a page refresh keeps the provider logged in.
// token is the JWT. user is the account object (name, email, role). Either one can be omitted.
export const saveAuthSession = (token, user) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  }
  if (user) {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
};

// getAuthToken reads the saved JWT. An empty string means nobody is signed in.
export const getAuthToken = () => localStorage.getItem(TOKEN_KEY) || '';

// getStoredUser reads the saved user and turns the JSON back into an object.
// It returns null when nothing is stored or when the stored text is not valid JSON.
export const getStoredUser = () => {
  try {
    // raw is the JSON string from localStorage, or null if the key is missing.
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error('Failed to parse stored user', error);
    return null;
  }
};

// clearAuthSession deletes both keys. Logout calls this so the next visit starts signed out.
export const clearAuthSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};
