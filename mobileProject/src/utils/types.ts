// LanguageCode is the three languages the phone app can show.
export type LanguageCode = "en" | "ps" | "dr";

// LocalizedCopy is one phrase stored in English, Pashto, and Dari.
export interface LocalizedCopy {
  en: string;
  ps: string;
  dr: string;
}

// ServiceCategory is one tile on the home screen, such as police or hospital.
export interface ServiceCategory {
  // id and slug are the same service key the API uses, for example "ambulance".
  id: string;
  slug: string;
  // icon is the icon name drawn on the tile.
  icon: string;
  // color, accent, and gradient are the tile colors.
  color: string;
  accent: string;
  gradient: [string, string];
  // sticker, title, and description are the words on the tile, in three languages.
  sticker: LocalizedCopy;
  title: LocalizedCopy;
  description: LocalizedCopy;
}

// EmergencyContact is one phone number the citizen can call.
export interface EmergencyContact {
  id: string;
  // name is the English organization name. nameLocal is the Pashto or Dari name.
  name: string;
  nameLocal?: string;
  organization?: string;
  phoneNumber: string;
  // category is the service key, such as "hospital".
  category: string;
  location: string;
  district?: string;
  imageUrl?: string;
  description?: string;
  altPhoneNumber?: string;
  availability?: string;
  latitude?: number;
  longitude?: number;
  // supportSms is true when the contact screen should offer a text-message button.
  supportSms?: boolean;
  // isCritical is true for built-in hotlines such as 119 and 102.
  isCritical?: boolean;
}

// UserProfile is the signed-in person. On this app the role is beneficiary.
export interface UserProfile {
  id: string;
  email: string;
  phoneNumber?: string;
  fullName?: string;
  organization?: string;
  role?: "admin" | "provider" | "beneficiary";
  status?: "pending" | "active" | "suspended";
  emailVerified?: boolean;
}

// AuthResponse is what login returns after the code is accepted: a token and the user.
export interface AuthResponse {
  token: string;
  user: UserProfile;
}

// DirectoryState groups saved contacts by category so each service list can load on its own.
export interface DirectoryState {
  [category: string]: EmergencyContact[];
}

// LANGUAGE_CYCLE is the order of the language button: English, Pashto, Dari, then back to English.
export const LANGUAGE_CYCLE: LanguageCode[] = ["en", "ps", "dr"];

// LANGUAGE_LABELS is the name shown on the language control for each code.
export const LANGUAGE_LABELS: Record<LanguageCode, string> = {
  en: "English",
  ps: "پښتو",
  dr: "دری",
};
