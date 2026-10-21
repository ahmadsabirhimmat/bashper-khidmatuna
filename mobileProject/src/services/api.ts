import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL, STORAGE_KEYS, translations } from "@/src/utils/constants";
import type { EmergencyContact, LocalizedCopy, ServiceCategory } from "@/src/utils/types";

// ApiError is the JSON shape the server sends when a request fails.
interface ApiError {
  message?: string;
  code?: string;
  errors?: Array<{ msg?: string; message?: string }>;
}

// SAFE_METHODS never change data, so they do not need a CSRF token.
const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

// csrfToken is the token from the last successful GET /api/csrf-token. Empty means we still need to fetch one.
let csrfToken = "";
// csrfInFlight is a token request that has not finished, so two writes do not fetch two tokens at once.
let csrfInFlight: Promise<string> | null = null;

// resolveUrl joins the API host and a path such as /api/directory/contacts.
const resolveUrl = (path: string) => `${API_BASE_URL}${path}`;

// connectionErrorMessage is the offline sentence in the saved language. It never includes the server address.
const connectionErrorMessage = async () => {
  // stored is "en", "ps", or "dr" from phone storage, when the person has chosen a language.
  const stored = await AsyncStorage.getItem(STORAGE_KEYS.language).catch(() => null);
  // language is the saved choice, or English when nothing valid is saved.
  const language = stored === "ps" || stored === "dr" ? stored : "en";
  return translations.connectionError[language];
};

// isSafeMethod is true for reads. method defaults to GET when the caller omits it.
const isSafeMethod = (method?: string) =>
  SAFE_METHODS.has(String(method || "GET").toUpperCase());

// needsCsrf is true for writes. The token endpoint and /health never need a token.
const needsCsrf = (path: string, method?: string) => {
  if (isSafeMethod(method) || path === "/api/csrf-token" || path === "/health") {
    return false;
  }
  return true;
};

// fetchCsrfToken asks the server for a new CSRF token and stores it.
const fetchCsrfToken = async (): Promise<string> => {
  if (csrfInFlight) {
    return csrfInFlight;
  }
  csrfInFlight = apiRequest<{ csrfToken: string }>("/api/csrf-token")
    .then((data) => {
      if (!data?.csrfToken) {
        throw new Error("Unable to start a secure session.");
      }
      csrfToken = data.csrfToken;
      return csrfToken;
    })
    .finally(() => {
      csrfInFlight = null;
    });
  return csrfInFlight;
};

// ensureCsrfToken returns the token a write must send, or an empty string for a read.
const ensureCsrfToken = async (path: string, method?: string): Promise<string> => {
  if (!needsCsrf(path, method)) {
    return "";
  }
  if (!csrfToken) {
    await fetchCsrfToken();
  }
  return csrfToken;
};

// clearCsrfToken forgets the cached token so the next write fetches a fresh one.
const clearCsrfToken = () => {
  csrfToken = "";
};

// buildHeaders sets Accept, JSON content type when there is a body, and the bearer token when the user is signed in.
const buildHeaders = (token?: string, hasBody?: boolean) => {
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (hasBody) {
    headers["Content-Type"] = "application/json";
  }
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
};

// ApiRequestOptions is a normal fetch options object plus an internal flag that stops a second CSRF retry.
type ApiRequestOptions = RequestInit & { _csrfRetry?: boolean };

// apiRequest sends one API call and returns the parsed JSON.
// path is the API path. options is method, body, and headers. token is the login JWT, omitted for public reads.
export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
  token?: string
): Promise<T> {
  // url is the full address, host plus path.
  const url = resolveUrl(path);
  // controller aborts the request when the timeout fires.
  const controller = new AbortController();
  // isAuthPath gives login and OTP a shorter wait than a directory download.
  const isAuthPath = path.startsWith("/api/auth/");
  const timeoutMs = isAuthPath ? 45000 : 60000;
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  // _csrfRetry is true on the single retry after a CSRF failure.
  const { _csrfRetry, ...fetchOptions } = options;
  const csrf = await ensureCsrfToken(path, fetchOptions.method);

  let response: Response;
  try {
    response = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
      headers: {
        ...buildHeaders(token, Boolean(fetchOptions.body)),
        ...(csrf ? { "X-CSRF-Token": csrf } : {}),
        ...(fetchOptions.headers ?? {}),
      },
    });
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("Request timed out. Check your connection and try again.");
    }
    // A failed fetch can include the server address. Show a plain offline sentence instead.
    throw new Error(await connectionErrorMessage());
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    // payload is the error JSON, when the server sent one.
    let payload: ApiError | null = null;
    let message = `Request failed with status ${response.status}`;
    try {
      payload = (await response.json()) as ApiError;
      if (payload.message) {
        message = payload.message;
      } else if (Array.isArray(payload.errors) && payload.errors.length > 0) {
        message = payload.errors
          .map((item) => item.msg || item.message)
          .filter(Boolean)
          .join(", ");
      }
    } catch {
      // Keep the default message when the body is not JSON.
    }

    // A CSRF 403 is retried once with a new token.
    if (response.status === 403 && payload?.code === "CSRF" && !_csrfRetry) {
      clearCsrfToken();
      return apiRequest<T>(path, { ...fetchOptions, _csrfRetry: true }, token);
    }

    const error = new Error(message || `Request failed with status ${response.status}`) as Error & {
      status?: number;
    };
    error.status = response.status;
    throw error;
  }

  // 204 means success with no body, used by delete account.
  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

// fetchCategories loads the eight service tiles. token is required by the API for this route.
export const fetchCategories = (token?: string) =>
  apiRequest<ServiceCategory[]>("/api/directory/categories", undefined, token);

// fetchContactsByCategory loads approved contacts for one service, optionally limited to one district.
export const fetchContactsByCategory = (
  category: string,
  token?: string,
  district?: string
) => {
  // params is the query string: category and, when set, district.
  const params = new URLSearchParams({ category });
  if (district) {
    params.set("district", district);
  }
  return apiRequest<EmergencyContact[]>(
    `/api/directory/contacts?${params.toString()}`,
    undefined,
    token
  );
};

// fetchContactById loads one contact. id may be a directory id or a critical hotline id.
export const fetchContactById = (id: string, token?: string) =>
  apiRequest<EmergencyContact>(`/api/directory/contacts/${id}`, undefined, token);

// searchContactsRemote asks the API to search names, phones, and places.
export const searchContactsRemote = (query: string, token?: string, district?: string) => {
  const params = new URLSearchParams({ search: query });
  if (district) {
    params.set("district", district);
  }
  return apiRequest<EmergencyContact[]>(
    `/api/directory/contacts?${params.toString()}`,
    undefined,
    token
  );
};

// fetchDistricts loads the Kandahar district names.
export const fetchDistricts = (token?: string) =>
  apiRequest<string[]>("/api/directory/districts", undefined, token);

// AboutOverview is the live counts shown on the About screen.
export interface AboutOverview {
  generatedAt?: string;
  coverage?: {
    province?: string;
    districtsCovered?: number;
    totalDistricts?: number;
  };
  totals?: {
    approved?: number;
    hospitals?: number;
    pharmacies?: number;
    clinics?: number;
    ngos?: number;
    fieldUnits?: number;
    criticalLines?: number;
  };
}

// fetchAboutOverview loads those counts. The About screen calls it.
export const fetchAboutOverview = (token?: string) =>
  apiRequest<AboutOverview>("/api/directory/about", undefined, token);

// PolicySection is one heading and body pair in a legal document.
export interface PolicySection {
  heading?: Partial<LocalizedCopy>;
  body?: Partial<LocalizedCopy>;
}

// PrivacyPolicy is the shape shared by privacy, terms, and the Benawa text.
export interface PrivacyPolicy {
  id?: string;
  title?: Partial<LocalizedCopy>;
  subtitle?: Partial<LocalizedCopy>;
  sections?: PolicySection[];
  updatedAt?: string;
}

// fetchPolicy loads the privacy policy. No token is required.
export const fetchPolicy = () => apiRequest<PrivacyPolicy>("/api/policy");

// fetchTerms loads the terms of use.
export const fetchTerms = () => apiRequest<PrivacyPolicy>("/api/policy/terms");

// fetchBenawa loads the Benawa University text shown on About.
export const fetchBenawa = () => apiRequest<PrivacyPolicy>("/api/policy/benawa");

// fetchCriticalContacts loads 119 and 102 from the API. No token is required, so the cache can refresh while signed out.
export const fetchCriticalContacts = () =>
  apiRequest<EmergencyContact[]>("/api/directory/critical");
