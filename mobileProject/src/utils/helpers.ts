// This file holds small helpers the screens and AppContext share. It does not draw UI and it does not
// fetch the directory. It picks a language string, builds image and phone links, opens the dialer or
// messages app, filters and sorts contacts, and safely reads saved JSON.

import { Linking, Share } from "react-native";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import type { DirectoryState, EmergencyContact, LanguageCode, LocalizedCopy } from "@/src/utils/types";
import { API_BASE_URL, CRITICAL_CONTACTS, DISTRICT_LABELS } from "@/src/utils/constants";

// localize picks the English, Pashto, or Dari string from one phrase object.
// copy is the three-language object. language is the active code. fallback is used when that language is missing.
export const localize = (copy: Partial<LocalizedCopy> | undefined, language: LanguageCode, fallback = "") => {
  if (!copy) {
    return fallback;
  }
  return copy[language] || copy.en || fallback;
};

// districtLabel returns the Kandahar district name in the active language.
// district is the English key stored on the contact, such as "Dand".
export const districtLabel = (district: string | undefined, language: LanguageCode) => {
  if (!district) {
    return "";
  }
  return localize(DISTRICT_LABELS[district], language, district);
};

// resolveImageUrl turns a stored photo path into an address the Image component can load.
// imageUrl may be a data URL, a full http URL, or a path such as /uploads/photo.jpg.
export const resolveImageUrl = (imageUrl?: string) => {
  if (!imageUrl) {
    return "";
  }
  // trimmed drops spaces so a blank path is treated as missing.
  const trimmed = imageUrl.trim();
  if (!trimmed) {
    return "";
  }
  // A data URL is already a complete image.
  if (/^data:/i.test(trimmed)) {
    return trimmed;
  }
  // An absolute URL is kept, except /uploads/ links, which are pointed at the current API.
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      // parsed splits the URL so we can look at the path alone.
      const parsed = new URL(trimmed);
      if (parsed.pathname.startsWith("/uploads/")) {
        return `${API_BASE_URL}${parsed.pathname}`;
      }
    } catch {
      return trimmed;
    }
    return trimmed;
  }
  // pathname is the relative path with exactly one leading slash.
  const pathname = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${API_BASE_URL}${pathname}`;
};

// openDialer hands the number to the phone's own dialer. This app does not place the call.
// phoneNumber is the digits to dial, such as 119.
export const openDialer = async (phoneNumber: string) => {
  // telUrl is the system link that opens the dialer.
  const telUrl = `tel:${phoneNumber}`;
  // supported is false on a device that cannot start a phone call, such as some tablets.
  const supported = await Linking.canOpenURL(telUrl);
  if (supported) {
    await Linking.openURL(telUrl);
  }
};

// openSMS opens the messages app with the number filled in. It throws when the device cannot send SMS.
export const openSMS = async (phoneNumber: string) => {
  // smsUrl is the system link that opens the messages app with this number filled in.
  const smsUrl = `sms:${phoneNumber}`;
  // supported is false on a device that cannot send SMS.
  const supported = await Linking.canOpenURL(smsUrl);
  if (supported) {
    await Linking.openURL(smsUrl);
  } else {
    throw new Error("SMS_NOT_SUPPORTED");
  }
};

// displayContactName is the main title on a card.
// In Pashto or Dari it prefers nameLocal. In English it uses name.
export const displayContactName = (contact: EmergencyContact, language: LanguageCode) => {
  // local is the Pashto or Dari organization name, with surrounding spaces removed.
  const local = contact.nameLocal?.trim();
  if (local && language !== "en") {
    return local;
  }
  return contact.name;
};

// displayContactAltName is the second line under the title.
// In English that line is the local name. In Pashto or Dari it is the English name. It is empty when both names match.
export const displayContactAltName = (contact: EmergencyContact, language: LanguageCode) => {
  // local is the second name. It is skipped when it is missing or the same as the English name.
  const local = contact.nameLocal?.trim();
  if (!local || local === contact.name) {
    return "";
  }
  return language === "en" ? local : contact.name;
};

// formatContactCopy builds the plain text used when a contact is copied or shared.
export const formatContactCopy = (contact: EmergencyContact, language: LanguageCode = "en") => {
  // extra is the second phone, or an empty string when there is none.
  const extra = contact.altPhoneNumber ? `\n${contact.altPhoneNumber}` : "";
  // district and location are optional lines under the numbers.
  const district = contact.district ? `\n${districtLabel(contact.district, language)}` : "";
  const location = contact.location ? `\n${contact.location}` : "";
  // altName is the other-language name. title is the name shown first.
  const altName = displayContactAltName(contact, language);
  const title = displayContactName(contact, language);
  // names is the title plus the second name when both exist.
  const names = altName ? `${title}\n${altName}` : title;
  return `${names}\n${contact.phoneNumber}${extra}${district}${location}`.trim();
};

// copyPhoneNumber writes a number to the clipboard and gives a short success vibration.
export const copyPhoneNumber = async (phoneNumber: string) => {
  // value is the number with spaces trimmed. An empty value is not copied.
  const value = phoneNumber.trim();
  if (!value) {
    return;
  }
  await Clipboard.setStringAsync(value);
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
};

// shareContact opens the system share sheet with the contact text.
export const shareContact = async (contact: EmergencyContact, language: LanguageCode = "en") => {
  await Share.share({ message: formatContactCopy(contact, language) });
};

// filterContactsByQuery keeps contacts whose name, phone, district, or location contains the typed text.
// An empty query returns no rows, so the search screen stays quiet until the person types.
export const filterContactsByQuery = (
  contacts: EmergencyContact[],
  query: string
): EmergencyContact[] => {
  if (!query.trim()) {
    return [];
  }
  // normalized is the query in lower case, used for name and place matching.
  const normalized = query.toLowerCase();
  return contacts.filter((contact) => {
    return (
      contact.name.toLowerCase().includes(normalized) ||
      (contact.nameLocal ?? "").toLowerCase().includes(normalized) ||
      contact.phoneNumber.includes(normalized) ||
      (contact.altPhoneNumber ?? "").includes(normalized) ||
      (contact.location ?? "").toLowerCase().includes(normalized) ||
      (contact.district ?? "").toLowerCase().includes(normalized) ||
      districtLabel(contact.district, "ps").toLowerCase().includes(normalized) ||
      districtLabel(contact.district, "dr").toLowerCase().includes(normalized)
    );
  });
};

// filterContactsByDistrict keeps contacts in one Kandahar district.
// Critical hotlines such as 119 stay in the list no matter which district is selected.
export const filterContactsByDistrict = (
  contacts: EmergencyContact[],
  district?: string | null
): EmergencyContact[] => {
  if (!district) {
    return contacts;
  }
  // normalized is the chosen district in lower case, so "Dand" matches "dand".
  const normalized = district.toLowerCase();
  return contacts.filter((contact) => {
    if (contact.isCritical) {
      return true;
    }
    // haystack is the district plus location text, so a match in either field counts.
    const haystack = `${contact.district ?? ""} ${contact.location ?? ""}`.toLowerCase();
    return haystack.includes(normalized);
  });
};

// sortContactsByLocation puts critical numbers first, then contacts in the person's district, then the rest by name.
// userDistrict comes from the optional location permission.
export const sortContactsByLocation = (
  contacts: EmergencyContact[],
  userDistrict?: string | null
): EmergencyContact[] => {
  if (!userDistrict) {
    return contacts;
  }
  // normalizedDistrict is the person's district in lower case.
  const normalizedDistrict = userDistrict.toLowerCase();
  return [...contacts].sort((a, b) => {
    // aMatch and bMatch are true when that contact is in the person's district.
    const aMatch = (a.district ?? a.location ?? "").toLowerCase().includes(normalizedDistrict);
    const bMatch = (b.district ?? b.location ?? "").toLowerCase().includes(normalizedDistrict);
    if (a.isCritical !== b.isCritical) {
      return a.isCritical ? -1 : 1;
    }
    if (aMatch === bMatch) {
      return a.name.localeCompare(b.name);
    }
    return aMatch ? -1 : 1;
  });
};

// uniqueContacts drops a second copy of the same id, keeping the first one.
export const uniqueContacts = (contacts: EmergencyContact[]): EmergencyContact[] => {
  // seen remembers ids that were already kept.
  const seen = new Set<string>();
  return contacts.filter((contact) => {
    if (seen.has(contact.id)) {
      return false;
    }
    seen.add(contact.id);
    return true;
  });
};

// mergeCriticalIntoDirectory puts 119 and 102 at the front of their categories.
// It also rewrites an old ambulance 112 entry to 102 and drops a firefighter row that used to share 102.
export const mergeCriticalIntoDirectory = (
  directory: DirectoryState,
  criticalList: EmergencyContact[] = CRITICAL_CONTACTS
): DirectoryState => {
  // next is a copy so the caller's object is not changed in place.
  const next: DirectoryState = { ...directory };
  // category is one service key, such as "police" or "hospital".
  Object.keys(next).forEach((category) => {
    next[category] = (next[category] ?? [])
      .filter((contact) => contact.id !== "critical-fire-102")
      .map((contact) =>
        contact.id === "critical-ambulance-112" || (contact.category === "ambulance" && contact.phoneNumber === "112")
          ? { ...contact, id: "critical-ambulance-102", phoneNumber: "102" }
          : contact
      );
  });
  criticalList.forEach((contact) => {
    // existing is the contacts already stored for this hotline's service.
    const existing = next[contact.category] ?? [];
    next[contact.category] = uniqueContacts([{ ...contact }, ...existing]);
  });
  return next;
};

// safeJSONParse reads stored JSON. Bad or empty text returns null instead of crashing.
export const safeJSONParse = <T>(value: string | null): T | null => {
  if (!value) {
    return null;
  }
  try {
    return JSON.parse(value) as T;
  } catch {
    return null;
  }
};

// isValidAfghanPhone is true for a local 0... number or a +93 number used on the sign-up form.
export const isValidAfghanPhone = (value: string) =>
  /^(\+93|0)?[\d\s-]{8,15}$/.test(value.trim());
