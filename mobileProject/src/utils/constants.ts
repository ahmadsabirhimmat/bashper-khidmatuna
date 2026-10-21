// This file is the mobile app's fixed data. It does not draw screens and it does not call the server.
// It holds the API address, Google and legal links, the names used in phone storage, the Kandahar
// district list, the eight service tiles, the offline 119 and 102 numbers, and the English / Pashto / Dari
// phrase book. AppContext and the screens import these values instead of repeating them.

import { LocalizedCopy, ServiceCategory, type EmergencyContact } from "@/src/utils/types";

// fromEnv is EXPO_PUBLIC_API_URL with a trailing slash removed, or an empty string when it is unset.
const fromEnv = (process.env.EXPO_PUBLIC_API_URL || "").replace(/\/$/, "");
// DEV_FALLBACK is the computer on the local Wi-Fi that runs the API during development.
const DEV_FALLBACK = "http://192.168.128.159:4000";
// PROD_FALLBACK is the live API used by a store build when no env URL was set.
const PROD_FALLBACK = "https://bashperkhidmatuna-api.onrender.com";
// envIsLiveApi is true when the env URL is already the Render host.
const envIsLiveApi = /^https:\/\/bashperkhidmatuna-api\.onrender\.com$/i.test(fromEnv);

// API_BASE_URL is the server every request uses.
// In development, an empty or live URL is replaced by the LAN fallback so a phone can reach the local API.
// A release build uses the env URL, or the Render host when the env URL is missing.
export const API_BASE_URL = __DEV__
  ? envIsLiveApi || !fromEnv
    ? DEV_FALLBACK
    : fromEnv
  : fromEnv || PROD_FALLBACK;

// GOOGLE_WEB_CLIENT_ID is the Google web client used by native sign-in. The secret stays on the server.
export const GOOGLE_WEB_CLIENT_ID = String(process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || "").trim();

// PROVIDER_APP_URL is the provider website, opened from the profile screen.
export const PROVIDER_APP_URL = "https://bashperkhidmatuna-provider.onrender.com";

// BENAWA_UNIVERSITY_URL is the university site linked from the About screen.
export const BENAWA_UNIVERSITY_URL = "https://www.benawa.edu.af/";

// DEVELOPER_CONTACT is the name and portfolio shown on the profile and about screens.
export const DEVELOPER_CONTACT = {
  // name is the developer credit shown under the portfolio link.
  name: "Ahmad Sabir Himmat",
  // portfolioUrl opens in the browser when the person taps the portfolio row.
  portfolioUrl: "https://sabirhimmatportfolio.onrender.com",
};

// LEGAL_EMAIL is the address shown in privacy and terms. OLD_LEGAL_EMAIL is rewritten to it when old text is loaded.
export const LEGAL_EMAIL = "bashperkhidmatuna@gmail.com";
export const OLD_LEGAL_EMAIL = "ahmadsabirhimmat@gmail.com";

// A store build with no API address cannot reach the server, so this logs that mistake at startup.
if (!API_BASE_URL && !__DEV__) {
  console.error(
    "EXPO_PUBLIC_API_URL is required for store builds. Set it to your live HTTPS API before EAS Build."
  );
}

// STORAGE_KEYS are the AsyncStorage names for language, session, cache, favorites, theme, and hotlines.
export const STORAGE_KEYS = {
  // language is "en", "ps", or "dr".
  language: "bashper.language",
  // contacts is the cached directory, grouped by service, so lists still open offline.
  contacts: "bashper.contacts-cache",
  // token is the login JWT. user is the saved account object.
  token: "bashper.token",
  user: "bashper.user",
  // favorites is the shared key. A signed-in person uses favorites plus their user id.
  favorites: "bashper.favorites",
  // lastSync is the time of the last successful directory save, as a number string.
  lastSync: "bashper.last-sync",
  // apiBase remembers which server the cache belongs to, so a host change clears the old session.
  apiBase: "bashper.api-base",
  // districtFilter is the Kandahar district the person last chose in search.
  districtFilter: "bashper.district-filter",
  // theme is "light" or "dark".
  theme: "bashper.theme",
  // criticalContacts is the saved 119 and 102 list. The v2 suffix drops an older fire-number cache.
  criticalContacts: "bashper.critical-contacts-v2",
};

// favoritesStorageKey keeps each signed-in person's favorites separate. Without a user id, the shared key is used.
export const favoritesStorageKey = (userId?: string | null) =>
  userId ? `${STORAGE_KEYS.favorites}.${userId}` : STORAGE_KEYS.favorites;

// KANDAHAR_DISTRICTS is the district list used by filters. The values match the names stored on the server.
export const KANDAHAR_DISTRICTS = [
  "Kandahar City",
  "Dand",
  "Arghandab",
  "Panjwai",
  "Zhari",
  "Maywand",
  "Spin Boldak",
  "Daman",
  "Shah Wali Kot",
  "Khakrez",
  "Ghorak",
  "Maruf",
  "Reg",
  "Shorabak",
  "Nish",
  "Miyanishin",
  "Arghistan",
] as const;

// DISTRICT_LABELS is the English, Pashto, and Dari name for each district key.
export const DISTRICT_LABELS: Record<string, LocalizedCopy> = {
  "Kandahar City": { en: "Kandahar City", ps: "کندهار ښار", dr: "شهر قندهار" },
  Dand: { en: "Dand", ps: "ډنډ", dr: "دند" },
  Arghandab: { en: "Arghandab", ps: "ارغنداب", dr: "ارغنداب" },
  Panjwai: { en: "Panjwai", ps: "پنجوايي", dr: "پنجوایی" },
  Zhari: { en: "Zhari", ps: "ژړۍ", dr: "ژړی" },
  Maywand: { en: "Maywand", ps: "میوند", dr: "میوند" },
  "Spin Boldak": { en: "Spin Boldak", ps: "سپین بولدک", dr: "سپین بولدک" },
  Daman: { en: "Daman", ps: "دامان", dr: "دامان" },
  "Shah Wali Kot": { en: "Shah Wali Kot", ps: "شاه ولي کوټ", dr: "شاه ولی کوت" },
  Khakrez: { en: "Khakrez", ps: "خاکریز", dr: "خاکریز" },
  Ghorak: { en: "Ghorak", ps: "غورک", dr: "غورک" },
  Maruf: { en: "Maruf", ps: "معروف", dr: "معروف" },
  Reg: { en: "Reg", ps: "ریګ", dr: "ریگ" },
  Shorabak: { en: "Shorabak", ps: "شورابک", dr: "شورابک" },
  Nish: { en: "Nish", ps: "نیش", dr: "نیش" },
  Miyanishin: { en: "Miyanishin", ps: "میانشین", dr: "میانشین" },
  Arghistan: { en: "Arghistan", ps: "ارغستان", dr: "ارغستان" },
};

// i18n packs one English, Pashto, and Dari string into the LocalizedCopy shape.
const i18n = (en: string, ps: string, dr: string): LocalizedCopy => ({ en, ps, dr });

// CATEGORY_DEFINITIONS is the offline copy of the eight home tiles, used before the API answers.
export const CATEGORY_DEFINITIONS: ServiceCategory[] = [
  // Police tile. id and slug are the service key the API uses.
  {
    id: "police",
    slug: "police",
    icon: "shield-checkmark",
    color: "#0B254A",
    accent: "#4C84FF",
    gradient: ["#0B254A", "#103D74"],
    sticker: i18n("24/7 Patrol", "۲۴/۷ ګزمه", "گشت ۲۴/۷"),
    title: i18n("Police", "پولیس", "پولیس"),
    description: i18n(
      "Report crimes or request rapid security response.",
      "د پولیسو سره د بیړني امنیتي مرستو لپاره اړیکه ونیسئ",
      "برای کمک امنیتی اضطراری با پولیس تماس بگیرید"
    ),
  },
  // Ambulance tile.
  {
    id: "ambulance",
    slug: "ambulance",
    icon: "medical",
    color: "#B00020",
    accent: "#FF6F61",
    gradient: ["#8C0C24", "#E53935"],
    sticker: i18n("Rapid Care", "چټک درملنه", "مراقبت سریع"),
    title: i18n("Ambulance", "امبولانس", "امبولانس"),
    description: i18n(
      "Immediate medical evacuation support.",
      "د بیړني طبي لېږد ملاتړ",
      "حمایت انتقال فوری طبی"
    ),
  },
  // Fire department tile. There is no bundled fire hotline; 102 is ambulance.
  {
    id: "firefighters",
    slug: "firefighters",
    icon: "flame",
    color: "#FF8C00",
    accent: "#FFC371",
    gradient: ["#C24A00", "#FF8C00"],
    sticker: i18n("Rescue Team", "د ژغورنې ټیم", "تیم نجات"),
    title: i18n("Fire Department", "اور وژنه", "آتش‌نشانی"),
    description: i18n(
      "Report fires and request rescue teams.",
      "د اور د کنټرول او ژغورنې لپاره اړیکه ونیسئ",
      "برای گزارش آتش‌سوزی و درخواست تیم نجات تماس بگیرید"
    ),
  },
  // Hospitals tile.
  {
    id: "hospital",
    slug: "hospital",
    icon: "medkit",
    color: "#00695C",
    accent: "#4DB6AC",
    gradient: ["#005046", "#00897B"],
    sticker: i18n("Trauma Ready", "د ټپونو لپاره چمتو", "آماده برای تروما"),
    title: i18n("Hospitals", "روغتونونه", "شفاخانه‌ها"),
    description: i18n(
      "Find emergency-ready hospitals across Kandahar.",
      "په کندهار کې فعال روغتونونه ومومئ",
      "شفاخانه‌های فعال را در سراسر کندهار پیدا کنید"
    ),
  },
  // Pharmacies tile.
  {
    id: "pharmacy",
    slug: "pharmacy",
    icon: "fitness",
    color: "#00838F",
    accent: "#4DD0E1",
    gradient: ["#006064", "#00ACC1"],
    sticker: i18n("Medicines", "درمل", "داروها"),
    title: i18n("Pharmacies", "درملتونونه", "داروخانه‌ها"),
    description: i18n(
      "Locate pharmacies and essential medicines across Kandahar.",
      "په کندهار کې درملتونونه او ضروري درمل ومومئ",
      "داروخانه‌ها و داروهای ضروری را در کندهار پیدا کنید"
    ),
  },
  // Clinics tile.
  {
    id: "clinic",
    slug: "clinic",
    icon: "bandage",
    color: "#3949AB",
    accent: "#7986CB",
    gradient: ["#283593", "#5C6BC0"],
    sticker: i18n("Primary Care", "لومړنۍ پاملرنه", "مراقبت اولیه"),
    title: i18n("Clinics", "کلینیکونه", "کلینیک‌ها"),
    description: i18n(
      "Locate clinics and primary care facilities.",
      "کلینیکونه او لومړني روغتیايي مرکزونه ومومئ",
      "کلینیک‌ها و مراکز مراقبت اولیه را پیدا کنید"
    ),
  },
  // NGO and aid tile.
  {
    id: "ngo",
    slug: "ngo",
    icon: "people",
    color: "#512DA8",
    accent: "#9575CD",
    gradient: ["#311B92", "#673AB7"],
    sticker: i18n("Relief Hub", "د مرستو مرکز", "مرکز امداد"),
    title: i18n("NGOs & Aid", "مرستندویه ادارې", "موسسات امدادی"),
    description: i18n(
      "Community NGOs offering shelter, food, and support services.",
      "مرستندویه ادارې چې سرپناه، خواړه او ملاتړ وړاندې کوي",
      "موسسات امدادی که سرپناه، غذا و حمایت ارائه می‌دهند"
    ),
  },
  // Search and rescue tile.
  {
    id: "rescue",
    slug: "rescue",
    icon: "people-circle",
    color: "#6A1B9A",
    accent: "#BA68C8",
    gradient: ["#4A148C", "#8E24AA"],
    sticker: i18n("Search & Rescue", "لټون او ژغورنه", "جستجو و نجات"),
    title: i18n("Search & Rescue", "لټون او ژغورنه", "جستجو و نجات"),
    description: i18n(
      "Search and rescue teams for disasters and accidents.",
      "د ناورینونو او پېښو لپاره د لټون او ژغورنې ټیمونه",
      "تیم‌های جستجو و نجات برای حوادث و بلایا"
    ),
  },
];

/** Bundled critical numbers — always available offline without a network sync. */
export const CRITICAL_CONTACTS: EmergencyContact[] = [
  // Nationwide police line. isCritical keeps it on screen without a login.
  {
    id: "critical-police-119",
    name: "Kandahar Police Emergency",
    organization: "Afghanistan National Police",
    phoneNumber: "119",
    category: "police",
    location: "Kandahar Province",
    district: "Kandahar City",
    description: "Nationwide police emergency hotline. Available offline.",
    availability: "24/7",
    supportSms: false,
    isCritical: true,
  },
  // Nationwide ambulance line.
  {
    id: "critical-ambulance-102",
    name: "Ambulance Emergency",
    organization: "Emergency Medical Services",
    phoneNumber: "102",
    category: "ambulance",
    location: "Kandahar Province",
    district: "Kandahar City",
    description: "Nationwide ambulance / medical emergency hotline. Available offline.",
    availability: "24/7",
    supportSms: false,
    isCritical: true,
  },
];

// sanitizeCriticalContacts drops firefighter hotlines that used to share 102, rewrites ambulance 112 to 102,
// and puts the bundled 119 and 102 back if a category is missing. list is the cached or remote hotline array.
export const sanitizeCriticalContacts = (list?: EmergencyContact[] | null): EmergencyContact[] => {
  // source is the list to clean, or the bundled 119 and 102 when nothing was passed.
  const source = Array.isArray(list) && list.length ? list : CRITICAL_CONTACTS;
  // cleaned is the list that will be returned, without old fire rows and with 112 rewritten to 102.
  const cleaned: EmergencyContact[] = [];

  source.forEach((contact) => {
    // haystack joins the id, name, organization, and category so one search can spot a fire line.
    const haystack = `${contact.id} ${contact.name} ${contact.organization} ${contact.category}`.toLowerCase();
    // isFire is true for a firefighter row or an old fire hotline that used 102.
    const isFire =
      contact.category === "firefighters" ||
      contact.id === "critical-fire-102" ||
      haystack.includes("fire &") ||
      haystack.includes("fire department") ||
      (haystack.includes("fire") && contact.phoneNumber === "102");
    if (isFire) {
      return;
    }

    if (contact.phoneNumber === "112" || contact.id === "critical-ambulance-112") {
      cleaned.push({
        ...contact,
        id: "critical-ambulance-102",
        phoneNumber: "102",
        category: "ambulance",
      });
      return;
    }

    cleaned.push(contact);
  });

  CRITICAL_CONTACTS.forEach((bundled) => {
    // bundled is one built-in hotline (119 or 102). exists means that service is already in cleaned.
    const exists = cleaned.some((contact) => contact.category === bundled.category);
    if (!exists) {
      cleaned.push(bundled);
    }
  });

  return cleaned;
};

// rewriteLegalCopy replaces the old legal email and the old 112 fire wording in policy text.
// value is one heading or paragraph from the API.
export const rewriteLegalCopy = (value = "") =>
  String(value)
    .replaceAll(OLD_LEGAL_EMAIL, LEGAL_EMAIL)
    .replaceAll(
      "119 (police), 112 (ambulance), or 102 (fire) as applicable",
      "119 (police) or 102 (ambulance)"
    )
    .replaceAll("119 (police), 112 (ambulance), or 102 (fire)", "119 (police) or 102 (ambulance)")
    .replaceAll("۱۱۹ (پولیس)، ۱۱۲ (امبولانس) یا ۱۰۲ (اور وژنه)", "۱۱۹ (پولیس) یا ۱۰۲ (امبولانس)")
    .replaceAll("۱۱۹ (پولیس)، ۱۱۲ (امبولانس) یا ۱۰۲ (آتش‌نشانی)", "۱۱۹ (پولیس) یا ۱۰۲ (امبولانس)");

// translations is the phrase book. Each key has en, ps, and dr. AppContext.t reads it.
export const translations = {
  appName: i18n("Bashper Khidmatuna", "بشپر خدمتونه", "بشپر خدمتونه"),
  homeTitle: i18n("Home", "کور", "خانه"),
  tagline: i18n(
    "Emergency & Essential Services Directory",
    "د بیړنیو خدماتو بشپړ لارښود",
    "راهنمای خدمات اضطراری و اساسی"
  ),
  searchPlaceholder: i18n("Search by name or phone", "د نوم یا شمېرې له مخې لټون", "جستجو با نام یا شماره"),
  offlineBadge: i18n("Offline ready", "بې انټرنېټ لاسرسی", "آماده بدون اینترنت"),
  offlineReadyTitle: i18n("Emergency hotlines", "بیړني شمېرې", "خطوط اضطراری"),
  noInternetTitle: i18n("No internet connection", "انټرنېټ نشته", "اتصال اینترنت نیست"),
  connectionError: i18n(
    "No internet connection. Check your connection and try again.",
    "انټرنېټ نشته. اتصال وګورئ او بیا هڅه وکړئ.",
    "اتصال اینترنت نیست. اتصال خود را بررسی کنید و دوباره تلاش کنید."
  ),
  noInternetBody: i18n(
    "Service numbers are not shown because you are not connected to the internet.",
    "د خدمت شمېرې نه ښکاري ځکه چې تاسو له انټرنېټ سره نه یاست نښتي.",
    "شماره‌های خدمت نشان داده نمی‌شوند چون به اینترنت وصل نیستید."
  ),
  offlineReadySubtitle: i18n(
    "Police and ambulance lines are available even without internet.",
    "د پولیسو او امبولانس شمیرې بې له انټرنېټه هم کار کوي.",
    "خطوط پولیس و امبولانس حتی بدون اینترنت در دسترس هستند."
  ),
  categoriesTitle: i18n("Service Categories", "د خدمتونو ټولګې", "دسته‌های خدمات"),
  viewDirectory: i18n("Open directory", "لارښود پرانیزئ", "باز کردن راهنما"),
  favoritesTitle: i18n("Favorites", "خوښې", "علاقه‌مندی‌ها"),
  favoritesSubtitle: i18n(
    "Sign in to bookmark trusted contacts on this device.",
    "په دې وسیله کې د خوښې تماسونو خوندي کولو لپاره ننوځئ.",
    "برای ذخیره مخاطبین مورد اعتماد روی این دستگاه وارد شوید."
  ),
  favoritesGuardTitle: i18n("Sign in required", "ننوتل اړین دي", "ورود لازم است"),
  favoritesGuardSubtitle: i18n(
    "Login to save favorite contacts on this device.",
    "د خوښې تماسونو خوندي کولو لپاره ننوځئ.",
    "برای ذخیره مخاطبین مورد علاقه وارد شوید."
  ),
  directoryGuardTitle: i18n("Sign in to view numbers", "د شمېرو لیدلو لپاره ننوځئ", "برای دیدن شماره‌ها وارد شوید"),
  directoryGuardSubtitle: i18n(
    "Login or create an account to see service categories and provider numbers.",
    "د خدمتونو ټولګو او شمېرو لیدلو لپاره ننوځئ یا حساب جوړ کړئ.",
    "برای دیدن دسته‌ها و شماره‌های خدمات وارد شوید یا حساب بسازید."
  ),
  goToLogin: i18n("Go to login", "ننوت ته لاړ شئ", "رفتن به ورود"),
  lastSync: i18n("Last synced", "وروستی همغږي", "آخرین همگام‌سازی"),
  syncedLabel: i18n("Synced", "همغږي شوی", "همگام‌شده"),
  pullToRefresh: i18n("Pull to refresh", "د تازه کولو لپاره کش کړئ", "برای تازه‌سازی بکشید"),
  callNow: i18n("Call now", "همدا اوس زنګ ووهئ", "اکنون تماس بگیرید"),
  sendSms: i18n("Send SMS", "پیغام واستوئ", "ارسال پیامک"),
  shareContact: i18n("Share", "شریک کړئ", "اشتراک‌گذاری"),
  contactCopied: i18n("Contact copied", "تماس کاپی شو", "مخاطب کپی شد"),
  numberCopied: i18n("Number copied", "شمېره کاپی شوه", "شماره کپی شد"),
  contactActionsTitle: i18n("Quick actions", "چټکې کړنې", "اقدامات سریع"),
  locationLabel: i18n("Location", "ځای", "موقعیت"),
  districtLabel: i18n("District", "ناحیه / ولسوالۍ", "ولسوالی"),
  serviceTypeLabel: i18n("Service Type", "د خدمت ډول", "نوع خدمت"),
  availabilityLabel: i18n("Availability Window", "د شتون وخت", "ساعات دسترسی"),
  descriptionLabel: i18n("Service Description / Notes", "د خدمت تشریح / یادښتونه", "توضیحات خدمت"),
  allDistricts: i18n("All Kandahar districts", "د کندهار ټولې ولسوالۍ", "همه ولسوالی‌های کندهار"),
  filterByDistrict: i18n("Filter by district", "د ولسوالۍ له مخې فلټر", "فیلتر بر اساس ولسوالی"),
  smsUnavailable: i18n("SMS not supported", "پیام ملاتړ نه لري", "پیامک پشتیبانی نمی‌شود"),
  favoritesEmpty: i18n("No favorites yet", "تر اوسه خوښې نشته", "هنوز علاقه‌مندی نیست"),
  searchHeading: i18n("Search directory", "لارښود ولټوئ", "جستجوی راهنما"),
  searchHint: i18n(
    "Type at least two letters to see live results.",
    "د پایلو لپاره لږ تر لږه دوه توري ولیکئ.",
    "حداقل دو حرف بنویسید تا نتایج نمایش داده شود."
  ),
  searchEmpty: i18n("No contact matched your search.", "هیڅ تماس ونه موندل شو.", "هیچ تماسی یافت نشد."),
  contactDetails: i18n("Contact details", "د تماس معلومات", "جزئیات تماس"),
  profileTitle: i18n("Profile", "پروفایل", "پروفایل"),
  tabHome: i18n("Home", "کور", "خانه"),
  tabSearch: i18n("Search", "لټون", "جستجو"),
  tabFavorites: i18n("Saved", "خوښې", "ذخیره"),
  tabProfile: i18n("Profile", "پروفایل", "پروفایل"),
  profileSubtitle: i18n(
    "Stay safe with verified data.",
    "د تایید شویو معلوماتو سره خوندي اوسئ.",
    "با اطلاعات تأییدشده ایمن بمانید."
  ),
  languageToggle: i18n("Switch language", "ژبه بدله کړئ", "تغییر زبان"),
  logout: i18n("Logout", "وتل", "خروج"),
  login: i18n("Login", "ننوت", "ورود"),
  signup: i18n("Create account", "حساب جوړ کړئ", "ایجاد حساب"),
  deleteAccount: i18n("Delete account", "حساب ړنګ کړئ", "حذف حساب"),
  deleteAccountWarning: i18n(
    "This action cannot be undone.",
    "دا عمل بېرته نه شي راتلای.",
    "این عمل قابل بازگشت نیست."
  ),
  loginSubtitle: i18n(
    "Sign in with your email to open the Kandahar directory.",
    "د کندهار لارښود پرانیستلو لپاره د برېښنالیک سره ننوځئ.",
    "با ایمیل وارد شوید تا راهنمای قندهار باز شود."
  ),
  signupSubtitle: i18n(
    "Create a free account to browse verified emergency numbers.",
    "د تایید شویو بیړنیو شمېرو لیدلو لپاره وړیا حساب جوړ کړئ.",
    "برای دیدن شماره‌های اضطراری تأییدشده حساب رایگان بسازید."
  ),
  emailPlaceholder: i18n("Email", "برېښنالیک", "ایمیل"),
  passwordPlaceholder: i18n("Password", "پټنوم", "رمز عبور"),
  phonePlaceholder: i18n("Phone number", "د ټیلیفون شمیره", "شماره تلفن"),
  namePlaceholder: i18n("Full name", "بشپړ نوم", "نام کامل"),
  submit: i18n("Continue", "دوام ورکړئ", "ادامه"),
  continueWithGoogle: i18n("Continue with Google", "د ګوګل سره دوام", "ادامه با گوگل"),
  orContinueWith: i18n("or", "یا", "یا"),
  googleFailedTitle: i18n("Google sign-in failed", "د ګوګل ننوت ناکام شو", "ورود گوگل ناموفق شد"),
  googleSigningIn: i18n("Signing in with Google…", "د ګوګل له لارې ننوتل کېږي…", "در حال ورود با گوگل…"),
  googleNeedsNativeBuild: i18n(
    "Google sign-in needs a new app install. Expo Go cannot show the in-app Google account list.",
    "د ګوګل ننوت نوي اپ نصب ته اړتیا لري. Expo Go په اپ کې د ګوګل حسابونو لست نه ښيي.",
    "ورود گوگل به نصب نسخه جدید اپ نیاز دارد. Expo Go فهرست حساب گوگل را داخل اپ نشان نمی‌دهد."
  ),
  googleNotConfigured: i18n(
    "Google sign-in is not configured. Set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID.",
    "د ګوګل ننوت نه دی تنظیم شوی.",
    "ورود گوگل پیکربندی نشده است."
  ),
  googleDeveloperError: i18n(
    "This APK is not registered in Google Cloud. Add the EAS Android SHA-1 for package af.bashper.khidmatuna, wait a few minutes, then try again. You do not need a new APK.",
    "دا APK په ګوګل کلاوډ کې ثبت نه دی. د af.bashper.khidmatuna لپاره د EAS SHA-1 اضافه کړئ، څو دقیقې انتظار وکړئ، بیا هڅه وکړئ. نوی APK اړین نه دی.",
    "این APK در گوگل کلود ثبت نشده. SHA-1 مربوط به EAS را برای بسته af.bashper.khidmatuna اضافه کنید، چند دقیقه صبر کنید و دوباره تلاش کنید. APK جدید لازم نیست."
  ),
  alreadyAccount: i18n("Already have an account?", "له وړاندې حساب لرئ؟", "قبلاً حساب دارید؟"),
  noAccount: i18n("Need an account?", "حساب ته اړتیا لرئ؟", "به حساب نیاز دارید؟"),
  loading: i18n("Loading...", "د چارجېدو په حال کې...", "در حال بارگذاری..."),
  retry: i18n("Retry", "بیا هڅه", "تلاش مجدد"),
  nearYou: i18n("Near you", "ستاسې ګاونډ کې", "نزدیک شما"),
  useMyLocation: i18n("Sort by my location", "زما د موقعیت له مخې ترتیب", "مرتب‌سازی بر اساس موقعیت من"),
  favoritesGuardAction: i18n("Sign in to continue", "د دوام لپاره ننوت وکړئ", "برای ادامه وارد شوید"),
  searchResultsTitle: i18n("Search results", "د لټون پایلې", "نتایج جستجو"),
  criticalBadge: i18n("Critical", "بیړنی", "حیاتی"),
  otpTitle: i18n("Email verification", "د برېښنالیک تایید", "تأیید ایمیل"),
  otpSubtitle: i18n(
    "Enter the 6-digit code sent to your email.",
    "هغه ۶ عددي کوډ دننه کړئ چې ستاسو برېښنالیک ته لیږل شوی.",
    "کد ۶ رقمی ارسال‌شده به ایمیل خود را وارد کنید."
  ),
  otpPlaceholder: i18n("6-digit code", "۶ عددي کوډ", "کد ۶ رقمی"),
  otpVerify: i18n("Verify & continue", "تایید او دوام", "تأیید و ادامه"),
  otpResend: i18n("Resend code", "بیا کوډ واستوئ", "ارسال مجدد کد"),
  otpSent: i18n("A verification code was sent to your email.", "تاییدي کوډ ستاسو برېښنالیک ته واستول شو.", "کد تأیید به ایمیل شما ارسال شد."),
  forgotTitle: i18n("Forgot password", "پټنوم هیر شوی", "فراموشی رمز عبور"),
  forgotSubtitle: i18n(
    "Enter your email and we will send a reset code.",
    "خپل برېښنالیک دننه کړئ او موږ به د بیا تنظیم کوډ ولېږو.",
    "ایمیل خود را وارد کنید تا کد بازیابی ارسال شود."
  ),
  forgotOtpTitle: i18n("Enter reset code", "د بیا تنظیم کوډ دننه کړئ", "کد بازیابی را وارد کنید"),
  forgotNewPasswordTitle: i18n("Set new password", "نوی پټنوم وټاکئ", "رمز عبور جدید تعیین کنید"),
  forgotNewPasswordSubtitle: i18n(
    "Choose a new password for your account.",
    "د خپل حساب لپاره نوی پټنوم وټاکئ.",
    "رمز عبور جدید حساب خود را انتخاب کنید."
  ),
  forgotSendCode: i18n("Send reset code", "د بیا تنظیم کوډ ولېږئ", "ارسال کد بازیابی"),
  forgotUpdatePassword: i18n("Update password", "پټنوم تازه کړئ", "به‌روزرسانی رمز عبور"),
  forgotNewPasswordPlaceholder: i18n("New password", "نوی پټنوم", "رمز عبور جدید"),
  forgotConfirmPasswordPlaceholder: i18n("Confirm password", "پټنوم تایید کړئ", "تأیید رمز عبور"),
  forgotPasswordMismatch: i18n("Passwords do not match", "پټنومونه سره سمون نه خوري", "رمزها یکسان نیستند"),
  forgotCodeVerified: i18n("Code verified. Choose a new password.", "کوډ تایید شو. نوی پټنوم وټاکئ.", "کد تأیید شد. رمز جدید را انتخاب کنید."),
  forgotVerifyFailed: i18n("Unable to start password reset", "د پټنوم بیا تنظیم پیل نشو", "شروع بازیابی رمز ممکن نشد"),
  forgotSuccess: i18n("Password updated. You can sign in now.", "پټنوم تازه شو. اوس ننوځئ.", "رمز به‌روز شد. اکنون وارد شوید."),
  forgotBackToLogin: i18n("Back to login", "بیرته ننوتلو ته", "بازگشت به ورود"),
  forgotSent: i18n("Password reset code sent to your email.", "د پټنوم بیا تنظیم کوډ برېښنالیک ته ولېږل شو.", "کد بازیابی رمز به ایمیل شما ارسال شد."),
  aboutTitle: i18n("About us", "زموږ په اړه", "درباره ما"),
  aboutMissionTitle: i18n("Our mission", "زموږ ماموریت", "ماموریت ما"),
  aboutMissionBody: i18n(
    "Bashper Khidmatuna helps people in Kandahar quickly find verified emergency and essential service contacts — online and offline.",
    "بشپر خدمتونه د کندهار خلکو سره مرسته کوي چې تایید شوي بیړني او اړین خدمتونه په چټکۍ ومومي — په انلاین او آفلاین ډول.",
    "بشپر خدمتونه به مردم قندهار کمک می‌کند تا مخاطبین تأییدشده خدمات اضطراری و اساسی را سریع پیدا کنند — آنلاین و آفلاین."
  ),
  aboutCoverageTitle: i18n("Coverage", "پوښښ", "پوشش"),
  aboutCoverageBody: i18n(
    "Built for Kandahar province with district-level directory filtering and critical lines that work without internet.",
    "د کندهار ولایت لپاره جوړ شوی، د ولسوالیو له مخې فلټر او هغه مهم شمېرې چې بې انټرنېټه هم کار کوي.",
    "برای ولایت قندهار ساخته شده؛ با فیلتر ولسوالی و خطوط حیاتی که بدون اینترنت هم کار می‌کنند."
  ),
  aboutStatsTitle: i18n("Directory at a glance", "لنډیز احصایه", "نمای کلی راهنما"),
  aboutOpenFull: i18n("Open full about page", "بشپړه پاڼه پرانیزئ", "باز کردن صفحه کامل"),
  aboutServices: i18n("Approved services", "تایید شوي خدمات", "خدمات تأییدشده"),
  aboutHospitals: i18n("Hospitals", "روغتونونه", "شفاخانه‌ها"),
  aboutPharmacies: i18n("Pharmacies", "درملتونونه", "داروخانه‌ها"),
  aboutDistricts: i18n("Districts covered", "پوښل شوې ولسوالۍ", "ولسوالی‌های تحت پوشش"),
  aboutCritical: i18n("Critical lines", "مهم شمېرې", "خطوط حیاتی"),
  aboutFieldUnits: i18n("Field units", "میداني واحدونه", "واحدهای میدانی"),
  aboutBack: i18n("Back to profile", "بیرته پروفایل ته", "بازگشت به پروفایل"),
  benawaTitle: i18n("Benawa University", "بینوا پوهنتون", "پوهنتون بینوا"),
  benawaWebsite: i18n("Visit website", "ویب پاڼه پرانیزئ", "باز کردن وب‌سایت"),
  benawaLoading: i18n("Loading university info…", "د پوهنتون معلومات لوستل کېږي…", "در حال بارگذاری اطلاعات پوهنتون…"),
  benawaError: i18n("Unable to load Benawa University info.", "د بینوا پوهنتون معلومات ونه لوستل شول.", "بارگذاری اطلاعات پوهنتون بینوا ممکن نشد."),
  providerPortalTitle: i18n("Provider portal", "د خدمت کوونکو پاڼه", "پورتال ارائه‌دهنده"),
  providerPortalBody: i18n(
    "Add or update your emergency service listing in the provider app.",
    "خپل بیړنی خدمت په د خدمت کوونکو اپ کې اضافه یا تازه کړئ.",
    "فهرست خدمات اضطراری خود را در اپ ارائه‌دهنده اضافه یا به‌روز کنید."
  ),
  providerPortalOpen: i18n("Open provider app", "د خدمت کوونکو اپ پرانیزئ", "باز کردن اپ ارائه‌دهنده"),
  providerTab: i18n("Provider", "خدمت کوونکی", "ارائه‌دهنده"),
  developerTab: i18n("Developer", "جوړونکی", "سازنده"),
  contactTabsHint: i18n(
    "Tap a tab to see details.",
    "د جزئیاتو لیدو لپاره برخه وټاکئ.",
    "برای دیدن جزئیات یک زبانه را بزنید."
  ),
  developerTitle: i18n("Contact the developer", "له جوړونکي سره اړیکه", "تماس با سازنده"),
  developerName: i18n("Ahmad Sabir Himmat", "احمد صابر همت", "احمد صابر همت"),
  developerPortfolio: i18n("Portfolio", "پورټفولیو", "نمونه کارها"),
  developerPortfolioOpen: i18n("Open developer portfolio", "د جوړونکي پورټفولیو پرانیزئ", "باز کردن نمونه کارهای سازنده"),
  privacyTitle: i18n("Privacy policy", "د محرمیت تګلاره", "سیاست حریم خصوصی"),
  privacyLegal: i18n("Legal", "قانوني", "حقوقی"),
  privacyOpen: i18n("Read privacy policy", "د محرمیت تګلاره ولولئ", "خواندن سیاست حریم خصوصی"),
  privacyLoading: i18n("Loading privacy policy…", "د محرمیت تګلاره لوستل کېږي…", "در حال بارگذاری سیاست حریم خصوصی…"),
  privacyError: i18n("Unable to load the privacy policy.", "د محرمیت تګلاره ونه لوستل شوه.", "بارگذاری سیاست حریم خصوصی ممکن نشد."),
  privacyEmpty: i18n("The privacy policy has not been published yet.", "د محرمیت تګلاره لا نه ده خپره شوې.", "سیاست حریم خصوصی هنوز منتشر نشده است."),
  privacyUpdated: i18n("Last updated", "وروستی تازه کېدل", "آخرین به‌روزرسانی"),
  privacyAccept: i18n("By creating an account you agree to the privacy policy.", "د حساب جوړولو سره تاسو د محرمیت تګلاره منئ.", "با ساخت حساب، سیاست حریم خصوصی را می‌پذیرید."),
  termsTitle: i18n("Terms of use", "د کارولو شرطونه", "شرایط استفاده"),
  termsOpen: i18n("Read terms of use", "د کارولو شرطونه ولولئ", "خواندن شرایط استفاده"),
  termsLoading: i18n("Loading terms of use…", "د کارولو شرطونه لوستل کېږي…", "در حال بارگذاری شرایط استفاده…"),
  termsError: i18n("Unable to load the terms of use.", "د کارولو شرطونه ونه لوستل شول.", "بارگذاری شرایط استفاده ممکن نشد."),
  termsEmpty: i18n("The terms of use have not been published yet.", "د کارولو شرطونه لا نه دي خپاره شوي.", "شرایط استفاده هنوز منتشر نشده است."),
  signupConsentRequired: i18n("Please accept the privacy policy and terms of use, and confirm you are 13 or older.", "مهرباني وکړئ د محرمیت تګلاره او د کارولو شرطونه ومنئ، او تایید کړئ چې ۱۳ کلن یا زیات یاست.", "لطفاً سیاست حریم خصوصی و شرایط استفاده را بپذیرید و تأیید کنید که ۱۳ سال یا بیشتر دارید."),
  signupConsentPrefix: i18n("I am 13 or older and accept the ", "زه ۱۳ کلن یا زیات یم او دا منم: ", "۱۳ سال یا بیشتر دارم و می‌پذیرم: "),
  signupConsentAnd: i18n(" and ", " او ", " و "),
  signupConsentSuffix: i18n(".", ".", "."),
  emergencyDisclaimerTitle: i18n("Emergency disclaimer", "د بیړني خدمت خبرتیا", "سلب مسئولیت اضطراری"),
  emergencyDisclaimerBody: i18n(
    "This app is a Kandahar service directory. It is not an official government emergency dispatch system. In a life-threatening emergency, call 119 (police) or 102 (ambulance).",
    "دا اپ د کندهار د خدماتو لارښود دی. دا د دولت رسمي بیړنی سیسټم نه دی. په ژوند ګواښونکې پېښه کې ۱۱۹ (پولیس) یا ۱۰۲ (امبولانس) ووهئ.",
    "این اپ راهنمای خدمات کندهار است. سامانه رسمی اضطراری دولت نیست. در خطر جانی با ۱۱۹ (پولیس) یا ۱۰۲ (امبولانس) تماس بگیرید."
  ),
  updateApp: i18n(
    "Update to latest version",
    "وروستۍ بڼې ته تازه کړئ",
    "به‌روزرسانی به آخرین نسخه"
  ),
  updateAppHint: i18n(
    "A new version is available on Google Play.",
    "په ګوګل پلې کې نوې بڼه شته.",
    "نسخه جدید در گوگل پلی موجود است."
  ),
  accountSection: i18n("Account", "حساب", "حساب"),
  accountDetails: i18n("Profile setting", "د پروفایل تنظیم", "تنظیمات پروفایل"),
  profileSettingHint: i18n(
    "Update your name and phone number. Email stays linked to this account.",
    "خپل نوم او تلیفون تازه کړئ. برېښنالیک د دې حساب سره تړلی پاتې کېږي.",
    "نام و شماره تلفن خود را به‌روز کنید. ایمیل به این حساب متصل می‌ماند."
  ),
  preferencesSection: i18n("Preferences", "ترجیحات", "ترجیحات"),
  languagePreferences: i18n("Language preferences", "د ژبې غوره توبونه", "ترجیحات زبان"),
  themeSection: i18n("Appearance", "ښکاره بڼه", "ظاهر"),
  themeLight: i18n("Light", "روښانه", "روشن"),
  themeDark: i18n("Dark", "تیاره", "تاریک"),
  themeHint: i18n("Switch between light and dark mode.", "روښانه او تیاره حالت بدل کړئ.", "بین حالت روشن و تاریک جابه‌جا شوید."),
  signedInAs: i18n("Signed in", "ننوتلی", "وارد شده"),
  guestTitle: i18n("Welcome, guest", "ښه راغلاست، میلمه", "خوش آمدید، مهمان"),
  helloGreeting: i18n("Hello", "سلام", "سلام"),
  loginFailedTitle: i18n("Couldn't sign in", "ننوتل ناکام شول", "ورود ناموفق شد"),
  signupFailedTitle: i18n("Couldn't create account", "حساب جوړ نشو", "حساب ساخته نشد"),
  tryAgain: i18n("Try again", "بیا هڅه وکړئ", "دوباره تلاش کنید"),
  cancel: i18n("Cancel", "فسخ", "لغو"),
  phoneLabel: i18n("Phone", "تلیفون", "تلفن"),
  nameLabel: i18n("Name", "نوم", "نام"),
  emailLabel: i18n("Email", "برېښنالیک", "ایمیل"),
  tapToEdit: i18n("Tap to edit", "د سمون لپاره ووهئ", "برای ویرایش بزنید"),
  saveProfile: i18n("Save changes", "بدلونونه خوندي کړئ", "ذخیره تغییرات"),
  profileSaved: i18n("Profile updated", "پروفایل تازه شو", "پروفایل به‌روز شد"),
  profileUpdateFailed: i18n("Couldn't update profile", "پروفایل تازه نشو", "پروفایل به‌روز نشد"),
  nameRequired: i18n("Enter your full name", "خپل بشپړ نوم ولیکئ", "نام کامل خود را وارد کنید"),
  invalidPhone: i18n(
    "Enter a valid Afghanistan phone number",
    "د افغانستان سمه تلیفون شمېره ولیکئ",
    "یک شماره تلفن معتبر افغانستان وارد کنید"
  ),
  emailLocked: i18n("Email cannot be changed", "برېښنالیک نه بدلېږي", "ایمیل قابل تغییر نیست"),
  profileSupport: i18n("Support", "ملاتړ", "پشتیبانی"),
};

// TranslationKey is one phrase-book key, so t() only accepts names that exist in translations.
export type TranslationKey = keyof typeof translations;
