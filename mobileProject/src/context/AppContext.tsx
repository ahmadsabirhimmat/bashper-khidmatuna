import {
    fetchCategories,
    fetchContactById,
    fetchContactsByCategory,
    fetchCriticalContacts,
    searchContactsRemote,
} from "@/src/services/api";
import { deleteAccountRequest, fetchCurrentUser, googleLoginRequest, loginRequest, registerRequest, updateProfileRequest, verifyOtpRequest, type GoogleAuthPayload, type OtpPurpose } from "@/src/services/auth";
import { reportCallEvent } from "@/src/services/calls";
import {
  API_BASE_URL,
  CATEGORY_DEFINITIONS,
  CRITICAL_CONTACTS,
  STORAGE_KEYS,
  favoritesStorageKey,
  sanitizeCriticalContacts,
  translations,
  type TranslationKey,
} from "@/src/utils/constants";
import {
    copyPhoneNumber,
    filterContactsByDistrict,
    filterContactsByQuery,
    mergeCriticalIntoDirectory,
    openDialer,
    safeJSONParse,
    sortContactsByLocation,
    uniqueContacts,
} from "@/src/utils/helpers";
import type {
    DirectoryState,
    EmergencyContact,
    LanguageCode,
    ServiceCategory,
    UserProfile,
} from "@/src/utils/types";
import { LANGUAGE_CYCLE } from "@/src/utils/types";
import { getColors, type AppColors, type ThemeMode } from "@/src/theme/colors";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import { ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Alert } from "react-native";
import { afterPaint } from "@/src/utils/afterPaint";

// Shape of the global app context exposed to screens: language, theme, directory data, auth, and actions.
interface AppContextValue {
  language: LanguageCode;
  toggleLanguage: () => void;
  setLanguageCode: (code: LanguageCode) => void;
  t: (key: TranslationKey, fallback?: string) => string;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  colors: AppColors;
  isReady: boolean;
  categories: ServiceCategory[];
  contactsByCategory: DirectoryState;
  isSyncing: boolean;
  isOffline: boolean;
  lastSyncedAt: number | null;
  favorites: EmergencyContact[];
  user: UserProfile | null;
  userDistrict: string | null;
  selectedDistrict: string | null;
  setSelectedDistrict: (district: string | null) => void;
  searchResults: EmergencyContact[];
  searchLoading: boolean;
  criticalContacts: EmergencyContact[];
  loadContacts: (categoryId: string, force?: boolean) => Promise<EmergencyContact[]>;
  getContact: (contactId: string, force?: boolean) => Promise<EmergencyContact | null>;
  performSearch: (query: string) => Promise<void>;
  login: (
    email: string,
    password: string
  ) => Promise<{ requiresOtp: true; email: string; purpose: OtpPurpose } | { requiresOtp: false }>;
  loginWithGoogle: (payload: GoogleAuthPayload) => Promise<void>;
  register: (payload: {
    email: string;
    password: string;
    phoneNumber: string;
    fullName: string;
    organization?: string;
    role?: "provider" | "beneficiary";
  }) => Promise<{ requiresOtp: true; email: string; purpose: OtpPurpose } | { requiresOtp: false }>;
  verifyEmailOtp: (payload: {
    email: string;
    code: string;
    purpose: OtpPurpose;
    role?: "beneficiary" | "provider";
  }) => Promise<void>;
  pendingOtp: { email: string; purpose: OtpPurpose; role?: "beneficiary" | "provider" } | null;
  setPendingOtp: (value: { email: string; purpose: OtpPurpose; role?: "beneficiary" | "provider" } | null) => void;
  logout: () => Promise<void>;
  toggleFavorite: (contactId: string) => Promise<void>;
  refreshFavorites: (userId?: string | null) => Promise<void>;
  refreshApp: () => Promise<void>;
  requestLocation: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  updateProfile: (payload: { fullName: string; phoneNumber: string }) => Promise<void>;
  toastMessage: string | null;
  showToast: (message: string) => void;
  copyNumber: (phoneNumber: string) => Promise<void>;
  callContact: (contact: EmergencyContact, phoneNumber?: string) => Promise<void>;
}

// React context that holds shared app state for the mobile client.
const AppContext = createContext<AppContextValue | undefined>(undefined);

// Builds an initial directory map keyed by category from the bundled critical contacts.
const seedCriticalDirectory = (): DirectoryState => {
  // Empty directory map that will be filled with critical contacts.
  const seeded: DirectoryState = {};
  CRITICAL_CONTACTS.forEach((contact) => {
    // Existing contacts already seeded for this critical category.
    const list = seeded[contact.category] ?? [];
    seeded[contact.category] = [...list, { ...contact }];
  });
  return seeded;
};

// Provider that owns app-wide state, hydration from storage, and API-backed actions for the mobile app.
export const AppProvider = ({ children }: { children: ReactNode }) => {
  // Active UI language code (English, Pashto, or Dari).
  const [language, setLanguage] = useState<LanguageCode>("en");
  // Current light/dark theme preference for the app chrome.
  const [themeMode, setThemeModeState] = useState<ThemeMode>("light");
  // Service category list shown on the home directory.
  const [categories, setCategories] = useState<ServiceCategory[]>(CATEGORY_DEFINITIONS);
  // Cached emergency contacts grouped by category id.
  const [contactsByCategory, setContactsByCategory] = useState<DirectoryState>(seedCriticalDirectory);
  // Contacts the signed-in user has marked as favorites.
  const [favorites, setFavorites] = useState<EmergencyContact[]>([]);
  // Latest results from a directory search query.
  const [searchResults, setSearchResults] = useState<EmergencyContact[]>([]);
  // Signed-in user profile, or null when logged out.
  const [user, setUser] = useState<UserProfile | null>(null);
  // Auth JWT used for authenticated API calls.
  const [token, setToken] = useState<string | null>(null);
  // True while a contacts sync or fetch is in progress.
  const [isSyncing, setIsSyncing] = useState(false);
  // True while a remote search request is running.
  const [searchLoading, setSearchLoading] = useState(false);
  // Timestamp of the last successful contacts cache write.
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(null);
  // True when the last network fetch failed and the app is using cache/fallback.
  const [isOffline, setIsOffline] = useState(false);
  // District inferred from the device location for sorting nearby contacts.
  const [userDistrict, setUserDistrict] = useState<string | null>(null);
  // User-chosen district filter applied to directory lists.
  const [selectedDistrict, setSelectedDistrictState] = useState<string | null>(null);
  // Email OTP challenge waiting to be verified after login or signup.
  const [pendingOtp, setPendingOtp] = useState<{
    email: string;
    purpose: OtpPurpose;
    role?: "beneficiary" | "provider";
  } | null>(null);
  // True after initial storage hydration finishes so the UI can render.
  const [isReady, setIsReady] = useState(false);
  // Critical emergency lines kept available even when offline.
  const [criticalLines, setCriticalLines] = useState<EmergencyContact[]>(CRITICAL_CONTACTS);
  // Short toast text shown after copy or similar feedback actions.
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  // Timeout handle that clears the toast message after a short delay.
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Looks up a translated string for the active language, with an optional fallback.
  const t = useCallback(
    (key: TranslationKey, fallback?: string) => translations[key]?.[language] ?? fallback ?? key,
    [language]
  );

  // Displays a temporary toast message and auto-hides it after about two seconds.
  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimer.current) {
      clearTimeout(toastTimer.current);
    }
    toastTimer.current = setTimeout(() => setToastMessage(null), 2200);
  }, []);

  // Copies a phone number to the clipboard and shows a confirmation toast.
  const copyNumber = useCallback(
    async (phoneNumber: string) => {
      // Trimmed phone number string to copy to the clipboard.
      const value = phoneNumber.trim();
      if (!value) {
        return;
      }
      try {
        await copyPhoneNumber(value);
        showToast(`${t("numberCopied")}\n${value}`);
      } catch {
        showToast(t("retry"));
      }
    },
    [showToast, t]
  );

  // Reports a call analytics event then opens the device dialer for the contact number.
  const callContact = useCallback(
    async (contact: EmergencyContact, phoneNumber?: string) => {
      // Phone number to dial, preferring an override when provided.
      const number = String(phoneNumber || contact.phoneNumber || "").trim();
      if (!number) {
        return;
      }
      void reportCallEvent(
        {
          phoneNumber: number,
          serviceType: contact.category,
          serviceName: contact.name,
          organization: contact.organization || contact.name,
          contactId: contact.id,
          source: contact.isCritical ? "critical" : "directory",
          district: contact.district,
        },
        token || undefined
      ).catch(() => {});
      await openDialer(number);
    },
    [token]
  );

  // Updates language state and saves the choice to AsyncStorage.
  const persistLanguage = useCallback(async (value: LanguageCode) => {
    setLanguage(value);
    await AsyncStorage.setItem(STORAGE_KEYS.language, value);
  }, []);

  // Public setter that persists a specific language code without cycling.
  const setLanguageCode = useCallback(
    (code: LanguageCode) => {
      persistLanguage(code).catch(() => undefined);
    },
    [persistLanguage]
  );

  // Cycles through the supported languages and persists the next one.
  const toggleLanguage = useCallback(() => {
    // Position of the current language in the cycle list.
    const index = LANGUAGE_CYCLE.indexOf(language);
    // Next language code after the current one in the cycle.
    const next = LANGUAGE_CYCLE[(index + 1) % LANGUAGE_CYCLE.length];
    persistLanguage(next).catch(() => undefined);
  }, [language, persistLanguage]);

  // Theme color palette derived from the current light/dark mode.
  const colors = useMemo(() => getColors(themeMode), [themeMode]);

  // Updates theme mode state and saves it to AsyncStorage.
  const persistTheme = useCallback(async (mode: ThemeMode) => {
    setThemeModeState(mode);
    await AsyncStorage.setItem(STORAGE_KEYS.theme, mode);
  }, []);

  // Public setter that persists an explicit light or dark theme.
  const setThemeMode = useCallback(
    (mode: ThemeMode) => {
      persistTheme(mode).catch(() => undefined);
    },
    [persistTheme]
  );

  // Switches between light and dark theme and persists the result.
  const toggleTheme = useCallback(() => {
    persistTheme(themeMode === "light" ? "dark" : "light").catch(() => undefined);
  }, [persistTheme, themeMode]);

  // Sets the district filter in state and mirrors it to AsyncStorage.
  const setSelectedDistrict = useCallback(async (district: string | null) => {
    setSelectedDistrictState(district);
    if (district) {
      await AsyncStorage.setItem(STORAGE_KEYS.districtFilter, district);
    } else {
      await AsyncStorage.removeItem(STORAGE_KEYS.districtFilter);
    }
  }, []);

  // Loads language, theme, auth, contacts cache, favorites, and filters from AsyncStorage on startup.
  const hydrate = useCallback(async () => {
    // AsyncStorage keys to load during startup hydration.
    const keys = [
      STORAGE_KEYS.language,
      STORAGE_KEYS.contacts,
      STORAGE_KEYS.token,
      STORAGE_KEYS.user,
      STORAGE_KEYS.favorites,
      STORAGE_KEYS.lastSync,
      STORAGE_KEYS.districtFilter,
      STORAGE_KEYS.theme,
      STORAGE_KEYS.criticalContacts,
      STORAGE_KEYS.apiBase,
    ];

    // Raw key/value pairs returned from AsyncStorage for hydration.
    const storedEntries = await AsyncStorage.multiGet(keys);
    // Lookup map of storage keys to their saved string values.
    const dictionary = Object.fromEntries(storedEntries);

    // Previously saved API base URL used to detect environment changes.
    const storedApiBase = dictionary[STORAGE_KEYS.apiBase];
    // True when the API base URL changed and cached auth/directory should be cleared.
    const apiChanged = Boolean(storedApiBase && storedApiBase !== API_BASE_URL);
    if (apiChanged) {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.token,
        STORAGE_KEYS.user,
        STORAGE_KEYS.contacts,
        STORAGE_KEYS.lastSync,
      ]);
      dictionary[STORAGE_KEYS.token] = null;
      dictionary[STORAGE_KEYS.user] = null;
      dictionary[STORAGE_KEYS.contacts] = null;
      dictionary[STORAGE_KEYS.lastSync] = null;
    }
    await AsyncStorage.setItem(STORAGE_KEYS.apiBase, API_BASE_URL);

    // Persisted language code from a previous session.
    const savedLanguage = dictionary[STORAGE_KEYS.language];
    if (savedLanguage === "en" || savedLanguage === "ps" || savedLanguage === "dr") {
      setLanguage(savedLanguage);
    }

    // Persisted theme mode from a previous session.
    const savedTheme = dictionary[STORAGE_KEYS.theme];
    if (savedTheme === "light" || savedTheme === "dark") {
      setThemeModeState(savedTheme);
    }

    // Persisted auth token from a previous session.
    const savedToken = dictionary[STORAGE_KEYS.token];
    // Persisted user profile parsed from storage, if any.
    const savedUser = safeJSONParse<UserProfile>(dictionary[STORAGE_KEYS.user] ?? null);
    // Working user profile for this hydration pass, refreshed from the API when possible.
    let sessionUser = savedUser;
    if (savedToken) {
      try {
        // Fresh profile fetched from the API to validate the saved session.
        const liveUser = await fetchCurrentUser(savedToken);
        setToken(savedToken);
        sessionUser = liveUser ?? savedUser;
        setUser(sessionUser);
      } catch (error) {
        // HTTP status from a failed current-user fetch, used to detect expired sessions.
        const status = (error as { status?: number })?.status;
        if (status === 401) {
          await AsyncStorage.multiRemove([STORAGE_KEYS.token, STORAGE_KEYS.user]);
          sessionUser = null;
        } else {
          setToken(savedToken);
          if (savedUser) {
            setUser(savedUser);
          }
        }
      }
    }

    // Critical contacts restored from storage or sanitized defaults.
    const savedCritical = sanitizeCriticalContacts(
      safeJSONParse<EmergencyContact[]>(dictionary[STORAGE_KEYS.criticalContacts] ?? null)
    );
    setCriticalLines(savedCritical);
    await AsyncStorage.setItem(STORAGE_KEYS.criticalContacts, JSON.stringify(savedCritical));

    // Previously cached full directory map from AsyncStorage.
    const cachedContacts = safeJSONParse<DirectoryState>(dictionary[STORAGE_KEYS.contacts] ?? null);
    if (cachedContacts && savedToken) {
      setContactsByCategory(
        mergeCriticalIntoDirectory(cachedContacts, savedCritical?.length ? savedCritical : CRITICAL_CONTACTS)
      );
    } else {
      setContactsByCategory(seedCriticalDirectory());
    }

    // Legacy or device-wide favorites list loaded from storage.
    const savedFavorites = safeJSONParse<EmergencyContact[]>(dictionary[STORAGE_KEYS.favorites] ?? null);
    // Signed-in user id used to scope the favorites storage key.
    const userId = sessionUser?.id;
    if (userId) {
      // Per-user favorites list loaded for the current account.
      const scoped = safeJSONParse<EmergencyContact[]>(
        await AsyncStorage.getItem(favoritesStorageKey(userId))
      );
      if (scoped) {
        setFavorites(scoped);
      } else if (savedFavorites) {
        setFavorites(savedFavorites);
        await AsyncStorage.setItem(favoritesStorageKey(userId), JSON.stringify(savedFavorites));
      }
    } else if (savedFavorites) {
      setFavorites(savedFavorites);
    }

    // Saved last-sync timestamp string from storage.
    const storedSync = dictionary[STORAGE_KEYS.lastSync];
    if (storedSync) {
      setLastSyncedAt(Number(storedSync));
    }

    // Persisted district filter preference.
    const savedDistrict = dictionary[STORAGE_KEYS.districtFilter];
    if (savedDistrict) {
      setSelectedDistrictState(savedDistrict);
    }
  }, []);

  // Fetches remote categories when authenticated, otherwise falls back to bundled definitions.
  const refreshCategories = useCallback(async () => {
    if (!token) {
      setCategories(CATEGORY_DEFINITIONS);
      return;
    }
    try {
      // Categories returned by the remote API.
      const remote = await fetchCategories(token ?? undefined);
      if (remote && remote.length) {
        setCategories(remote);
      }
      setIsOffline(false);
    } catch {
      setIsOffline(true);
      setCategories(CATEGORY_DEFINITIONS);
    }
  }, [token]);

  // Writes the contacts directory cache and last-sync timestamp to AsyncStorage.
  const persistContacts = useCallback(async (data: DirectoryState) => {
    await AsyncStorage.setItem(STORAGE_KEYS.contacts, JSON.stringify(data));
    // Current time written as the last successful sync marker.
    const timestamp = Date.now();
    setLastSyncedAt(timestamp);
    await AsyncStorage.setItem(STORAGE_KEYS.lastSync, `${timestamp}`);
  }, []);

  // Loads contacts for a category from cache or API, applying district and location sorting.
  const loadContacts = useCallback(
    async (categoryId: string, force = false) => {
      // Applies the selected district filter and sorts contacts by proximity to the user.
      const applyFilters = (list: EmergencyContact[]) => {
        // Contacts limited to the selected district filter when one is set.
        const districtScoped = filterContactsByDistrict(list, selectedDistrict);
        return sortContactsByLocation(districtScoped, userDistrict);
      };

      // In-memory contacts already loaded for this category.
      const cached = contactsByCategory[categoryId];
      if (!token) {
        return applyFilters(criticalLines.filter((c) => c.category === categoryId));
      }
      if (cached && !force) {
        return applyFilters(cached);
      }

      setIsSyncing(true);
      try {
        // Contacts fetched from the API for the requested category.
        const remote = await fetchContactsByCategory(
          categoryId,
          token ?? undefined,
          selectedDistrict ?? undefined
        );
        // Combined critical and remote contacts for the category without duplicates.
        const merged = uniqueContacts([
          ...criticalLines.filter((c) => c.category === categoryId),
          ...remote,
        ]);
        // Directory state with the refreshed category list applied.
        const updated = { ...contactsByCategory, [categoryId]: merged };
        setContactsByCategory(updated);
        await persistContacts(updated);
        setIsOffline(false);
        return applyFilters(merged);
      } catch {
        setIsOffline(true);
        // Offline fallback list combining critical lines and any cached category contacts.
        const fallback = uniqueContacts([
          ...criticalLines.filter((c) => c.category === categoryId),
          ...(cached ?? []),
        ]);
        return applyFilters(fallback);
      } finally {
        setIsSyncing(false);
      }
    },
    [contactsByCategory, persistContacts, selectedDistrict, token, userDistrict, criticalLines]
  );

  // Resolves a single contact from critical lines, cache, favorites, or a remote fetch.
  const getContact = useCallback(
    async (contactId: string, force = false) => {
      // Matching critical contact for the requested id, if any.
      const critical = criticalLines.find((contact) => contact.id === contactId);
      // Contact found in the in-memory directory cache, if any.
      const cached = Object.values(contactsByCategory)
        .flat()
        .find((contact) => contact.id === contactId);
      // Matching favorite contact for the requested id, if any.
      const favoriteMatch = favorites.find((contact) => contact.id === contactId);

      if (!force) {
        if (critical) {
          return { ...critical };
        }
        if (cached) {
          return cached;
        }
        if (favoriteMatch) {
          return favoriteMatch;
        }
      }

      if (token) {
        try {
          // Contact details fetched from the API by id.
          const remote = await fetchContactById(contactId, token);
          if (remote) {
            return remote;
          }
        } catch {
          // Fall through to cached copies when the network request fails.
        }
      }

      if (critical) {
        return { ...critical };
      }
      if (cached) {
        return cached;
      }
      if (favoriteMatch) {
        return favoriteMatch;
      }
      return null;
    },
    [contactsByCategory, favorites, token, criticalLines]
  );

  // Runs a remote directory search with local cache fallback when the network fails.
  const performSearch = useCallback(
    async (query: string) => {
      if (!query.trim()) {
        setSearchResults([]);
        return;
      }
      if (!token) {
        setSearchResults([]);
        return;
      }
      setSearchLoading(true);
      try {
        // Search hits returned by the remote directory API.
        const remote = await searchContactsRemote(
          query,
          token ?? undefined,
          selectedDistrict ?? undefined
        );
        // Remote search hits filtered by query and selected district.
        const remoteFiltered = filterContactsByDistrict(
          filterContactsByQuery(remote, query),
          selectedDistrict
        );
        if (remoteFiltered.length) {
          setSearchResults(remoteFiltered);
        } else {
          // Flattened cached directory used as a local search fallback.
          const cached = Object.values(contactsByCategory).flat();
          // Copy of critical lines included when searching the local fallback set.
          const critical = [...criticalLines];
          setSearchResults(
            filterContactsByDistrict(
              filterContactsByQuery(uniqueContacts([...critical, ...cached]), query),
              selectedDistrict
            )
          );
        }
        setIsOffline(false);
      } catch {
        setIsOffline(true);
        // Flattened cached directory used as a local search fallback.
        const cached = Object.values(contactsByCategory).flat();
        // Copy of critical lines included when searching the local fallback set.
        const critical = [...criticalLines];
        setSearchResults(
          filterContactsByDistrict(
            filterContactsByQuery(uniqueContacts([...critical, ...cached]), query),
            selectedDistrict
          )
        );
      } finally {
        setSearchLoading(false);
      }
    },
    [contactsByCategory, selectedDistrict, token, criticalLines]
  );

  // Pulls the latest critical emergency lines from the API and caches them locally.
  const refreshCritical = useCallback(async () => {
    try {
      // Latest critical emergency contacts from the API.
      const remote = await fetchCriticalContacts();
      if (remote?.length) {
        // Critical contacts from the API normalized for local use.
        const mapped = sanitizeCriticalContacts(remote.map((item) => ({ ...item, isCritical: true as const })));
        setCriticalLines(mapped);
        await AsyncStorage.setItem(STORAGE_KEYS.criticalContacts, JSON.stringify(mapped));
      }
    } catch {
      // Keep bundled or previously cached lines.
    }
  }, []);

  // Reloads favorites for the current user from AsyncStorage, migrating legacy entries if needed.
  // When no id is passed, use the signed-in user so a pull-to-refresh does not read the empty shared key.
  const refreshFavorites = useCallback(async (userId?: string | null) => {
    // id is the account whose favorites should load. Omitted means the person currently signed in.
    const id = userId === undefined ? user?.id ?? null : userId;
    // AsyncStorage key for this user favorites list.
    const key = favoritesStorageKey(id);
    // Per-user favorites list loaded for the current account.
    const scoped = safeJSONParse<EmergencyContact[]>(await AsyncStorage.getItem(key));
    if (scoped) {
      setFavorites(scoped);
      return;
    }
    // Migrate older device-wide favorites into this account once.
    if (id) {
      // Older device-wide favorites to migrate into the per-user key.
      const legacy = safeJSONParse<EmergencyContact[]>(
        await AsyncStorage.getItem(STORAGE_KEYS.favorites)
      );
      if (legacy?.length) {
        setFavorites(legacy);
        await AsyncStorage.setItem(key, JSON.stringify(legacy));
        return;
      }
    }
    setFavorites([]);
  }, [user?.id]);

  // Refreshes categories, favorites, and critical contacts in parallel.
  const refreshApp = useCallback(async () => {
    await Promise.all([refreshCategories(), refreshFavorites(user?.id), refreshCritical()]);
  }, [refreshCategories, refreshFavorites, refreshCritical, user?.id]);

  // Stores the auth token and user profile in memory and AsyncStorage after a successful sign-in.
  const persistAuthState = useCallback(async (authToken: string, profile: UserProfile) => {
    setToken(authToken);
    setUser(profile);
    void refreshFavorites(profile.id);
    // Persist off the critical path so OTP/login navigation feels instant.
    void AsyncStorage.multiSet([
      [STORAGE_KEYS.token, authToken],
      [STORAGE_KEYS.user, JSON.stringify(profile)],
    ]).catch(() => undefined);
    void fetchCategories(authToken)
      .then((remote) => {
        if (remote && remote.length) {
          setCategories(remote);
        }
      })
      .catch(() => undefined);
  }, [refreshFavorites]);

  // Signs in with email and password; may return an OTP challenge instead of a session.
  const login = useCallback(
    async (email: string, password: string) => {
      // Login API response, which may require OTP or return a session.
      const response = await loginRequest({ email, password, role: "beneficiary" });
      if ("requiresOtp" in response && response.requiresOtp) {
        // OTP challenge details returned to the caller when verification is required.
        const challenge = {
          requiresOtp: true as const,
          email: response.email,
          purpose: response.purpose,
        };
        setPendingOtp({ email: challenge.email, purpose: challenge.purpose, role: "beneficiary" });
        return challenge;
      }
      if (!("token" in response) || !response.token || !("user" in response) || !response.user) {
        throw new Error("Unable to complete sign-in");
      }
      await persistAuthState(response.token, response.user);
      return { requiresOtp: false as const };
    },
    [persistAuthState]
  );

  // Completes Google sign-in for beneficiary accounts and persists the session.
  const loginWithGoogle = useCallback(
    async (payload: GoogleAuthPayload) => {
      // Session payload from the client or from the Google login API.
      const response =
        payload.token && payload.user
          ? { token: payload.token, user: payload.user }
          : await googleLoginRequest(payload);
      if (!response?.token || !response.user) {
        throw new Error("Unable to complete Google sign-in");
      }
      if (response.user.role && response.user.role !== "beneficiary") {
        throw new Error("Use the provider portal to sign in with this email, or create a mobile app account.");
      }
      await persistAuthState(response.token, response.user);
    },
    [persistAuthState]
  );

  // Registers a new account and either starts OTP verification or persists a session.
  const register = useCallback(
    async (payload: {
      email: string;
      password: string;
      phoneNumber: string;
      fullName: string;
      organization?: string;
      role?: "provider" | "beneficiary";
    }) => {
      // Account role for registration, defaulting to beneficiary for the mobile app.
      const role = payload.role || "beneficiary";
      // Registration API response, which may require OTP or return a session.
      const response = await registerRequest({ ...payload, role });
      if ("requiresOtp" in response && response.requiresOtp) {
        // OTP challenge details returned to the caller when verification is required.
        const challenge = {
          requiresOtp: true as const,
          email: response.email,
          purpose: response.purpose,
        };
        setPendingOtp({ email: challenge.email, purpose: challenge.purpose, role });
        return challenge;
      }
      if (!("token" in response) || !response.token || !("user" in response) || !response.user) {
        throw new Error("Unable to complete sign-up");
      }
      await persistAuthState(response.token, response.user);
      return { requiresOtp: false as const };
    },
    [persistAuthState]
  );

  // Verifies an email OTP code and finishes sign-in by persisting the returned session.
  const verifyEmailOtp = useCallback(
    async (payload: { email: string; code: string; purpose: OtpPurpose; role?: "beneficiary" | "provider" }) => {
      // OTP verification response containing the authenticated session.
      const response = await verifyOtpRequest({
        ...payload,
        role: payload.role || pendingOtp?.role || "beneficiary",
      });
      if (!("token" in response) || !response.token || !("user" in response) || !response.user) {
        throw new Error("Unable to complete sign-in verification");
      }
      if (response.user.role && response.user.role !== "beneficiary") {
        throw new Error("Use the provider portal to sign in with this email, or create a mobile app account.");
      }
      setPendingOtp(null);
      await persistAuthState(response.token, response.user);
    },
    [persistAuthState, pendingOtp]
  );

  // Clears auth state and directory cache while keeping per-account favorites on device.
  const logout = useCallback(async () => {
    setToken(null);
    setUser(null);
    setFavorites([]);
    setSearchResults([]);
    setContactsByCategory(seedCriticalDirectory());
    setCategories(CATEGORY_DEFINITIONS);
    // Keep per-account favorites on device so they return after the next login.
    await AsyncStorage.multiRemove([STORAGE_KEYS.token, STORAGE_KEYS.user, STORAGE_KEYS.contacts]);
  }, []);

  // Adds or removes a contact from the signed-in user favorites list and persists it.
  const toggleFavorite = useCallback(
    async (contactId: string) => {
      if (!user) {
        Alert.alert(t("login"), t("favoritesGuardSubtitle"));
        return;
      }
      // Whether the contact is already in the favorites list.
      const exists = favorites.some((contact) => contact.id === contactId);
      // Next favorites array after add or remove.
      let updated: EmergencyContact[] = [];
      if (exists) {
        updated = favorites.filter((contact) => contact.id !== contactId);
      } else {
        // Full contact record resolved before adding it to favorites.
        const contact = await getContact(contactId);
        if (!contact) {
          Alert.alert(t("retry"), t("searchEmpty"));
          return;
        }
        updated = uniqueContacts([...favorites, contact]);
      }
      setFavorites(updated);
      await AsyncStorage.setItem(favoritesStorageKey(user.id), JSON.stringify(updated));
    },
    [favorites, getContact, t, user]
  );

  // Requests location permission and sets the user district from reverse geocoding.
  const requestLocation = useCallback(async () => {
    try {
      // Location permission result from the OS prompt.
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== Location.PermissionStatus.GRANTED) {
        return;
      }
      // Current device coordinates used for reverse geocoding.
      const position = await Location.getCurrentPositionAsync({});
      // Reverse-geocoded address parts for the current coordinates.
      const address = await Location.reverseGeocodeAsync(position.coords);
      // District or city name derived from the reverse-geocoded address.
      const district = address[0]?.district ?? address[0]?.city ?? address[0]?.region ?? null;
      if (district) {
        setUserDistrict(district);
      }
    } catch {
      // ignore location failures
    }
  }, []);

  // On mount, hydrate from storage, refresh critical lines, and ensure isReady becomes true.
  useEffect(() => {
    // Flag used to avoid setting state after the provider unmounts.
    let mounted = true;
    // Startup routine that hydrates storage then refreshes critical contacts.
    const boot = async () => {
      try {
        await hydrate();
      } catch {
        // Keep bundled contacts if storage is unavailable.
      } finally {
        if (mounted) {
          setIsReady(true);
        }
      }
      if (!mounted) {
        return;
      }
      try {
        // Latest critical emergency contacts from the API.
        const remote = await fetchCriticalContacts();
        if (mounted && remote?.length) {
          // Critical contacts from the API normalized for local use.
          const mapped = sanitizeCriticalContacts(remote.map((item) => ({ ...item, isCritical: true as const })));
          setCriticalLines(mapped);
          await AsyncStorage.setItem(STORAGE_KEYS.criticalContacts, JSON.stringify(mapped));
        }
      } catch {
        // Keep bundled or previously cached lines.
      }
    };
    void boot();
    // Safety timer that marks the app ready if hydration takes too long.
    const failsafe = setTimeout(() => {
      if (mounted) {
        setIsReady(true);
      }
    }, 2000);
    return () => {
      mounted = false;
      clearTimeout(failsafe);
    };
    // Boot once. hydrate is stable enough for first paint.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refetch categories whenever the refresh callback identity changes (for example after login).
  // The call is deferred so the effect body starts no synchronous state update.
  useEffect(() => afterPaint(() => { void refreshCategories(); }), [refreshCategories]);

  // Deletes the account on the server then logs the user out locally.
  const deleteAccount = useCallback(async () => {
    if (!token) {
      return;
    }
    await deleteAccountRequest(token);
    await logout();
  }, [logout, token]);

  // Updates the signed-in user name and phone on the server and in local storage.
  const updateProfile = useCallback(
    async (payload: { fullName: string; phoneNumber: string }) => {
      if (!token) {
        throw new Error("Not signed in");
      }
      // Updated user profile returned from the profile API.
      const profile = await updateProfileRequest(payload, token);
      if (!profile?.email) {
        throw new Error("Unable to update profile");
      }
      setUser(profile);
      await AsyncStorage.setItem(STORAGE_KEYS.user, JSON.stringify(profile));
    },
    [token]
  );

  // Sanitized critical contacts list exposed to screens for SOS UI.
  const criticalContacts = useMemo(
    () => sanitizeCriticalContacts(criticalLines),
    [criticalLines]
  );

  // Memoized object of all context fields and actions passed to consumers.
  const contextValue = useMemo<AppContextValue>(
    () => ({
      language,
      toggleLanguage,
      setLanguageCode,
      t,
      themeMode,
      setThemeMode,
      toggleTheme,
      colors,
      isReady,
      categories,
      contactsByCategory,
      isSyncing,
      isOffline,
      lastSyncedAt,
      favorites,
      user,
      userDistrict,
      selectedDistrict,
      setSelectedDistrict,
      searchResults,
      searchLoading,
      criticalContacts,
      loadContacts,
      getContact,
      performSearch,
      login,
      loginWithGoogle,
      register,
      verifyEmailOtp,
      pendingOtp,
      setPendingOtp,
      logout,
      toggleFavorite,
      refreshFavorites,
      refreshApp,
      requestLocation,
      deleteAccount,
      updateProfile,
      toastMessage,
      showToast,
      copyNumber,
      callContact,
    }),
    [
      categories,
      contactsByCategory,
      criticalContacts,
      favorites,
      getContact,
      isOffline,
      isSyncing,
      language,
      lastSyncedAt,
      loadContacts,
      login,
      loginWithGoogle,
      logout,
      pendingOtp,
      setPendingOtp,
      performSearch,
      refreshFavorites,
      refreshApp,
      register,
      verifyEmailOtp,
      requestLocation,
      deleteAccount,
      updateProfile,
      searchLoading,
      searchResults,
      selectedDistrict,
      setSelectedDistrict,
      setLanguageCode,
      t,
      themeMode,
      setThemeMode,
      toggleTheme,
      colors,
      isReady,
      toggleFavorite,
      toggleLanguage,
      user,
      userDistrict,
      toastMessage,
      showToast,
      copyNumber,
      callContact,
    ]
  );

  // Clears any pending toast timer when the provider unmounts.
  useEffect(() => {
    return () => {
      if (toastTimer.current) {
        clearTimeout(toastTimer.current);
      }
    };
  }, []);

  return <AppContext.Provider value={contextValue}>{children}</AppContext.Provider>;
};

// Hook that reads AppContext and throws if used outside AppProvider.
export const useAppContext = () => {
  // Shared app context value from the nearest AppProvider.
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within AppProvider");
  }
  return context;
};
