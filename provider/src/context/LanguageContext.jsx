import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

// LanguageContext shares the current language and the translate function with every page.
const LanguageContext = createContext(undefined);

// LANGUAGE_CYCLE is the order of the language button: English, then Pashto, then Dari, then back to English.
const LANGUAGE_CYCLE = ["en", "ps", "dr"];

// LanguageProvider holds the language for the whole app. children is the rest of the React tree.
// The choice lasts for this visit. It is not written to localStorage.
export const LanguageProvider = ({ children }) => {
    // language is "en", "ps", or "dr". The app starts in English.
    const [language, setLanguage] = useState("en");

    useEffect(() => {
        // isRtl is true for Pashto and Dari, so the page lays out from right to left.
        const isRtl = language === "ps" || language === "dr";
        document.documentElement.dir = isRtl ? "rtl" : "ltr";
        // Dari uses the fa language tag. English and Pashto use their own codes.
        document.documentElement.lang = language === "dr" ? "fa" : language;
    }, [language]);

    // toggleLanguage moves to the next language in LANGUAGE_CYCLE and wraps from Dari back to English.
    const toggleLanguage = useCallback(() => {
        setLanguage((prev) => {
            // index is the position of the current language. The next item is one step ahead, wrapping with %.
            const index = LANGUAGE_CYCLE.indexOf(prev);
            return LANGUAGE_CYCLE[(index + 1) % LANGUAGE_CYCLE.length];
        });
    }, []);

    // translate returns the string for the active language.
    // englishText, pashtoText, and dariText are the three copies of one phrase.
    // A missing translation falls back: Pashto to English, Dari to Pashto then English.
    const translate = useCallback(
        (englishText = "", pashtoText = "", dariText = "") => {
            if (language === "ps") {
                return pashtoText || englishText;
            }
            if (language === "dr") {
                return dariText || pashtoText || englishText;
            }
            return englishText || pashtoText || dariText;
        },
        [language]
    );

    // value is the object every useLanguage() caller receives.
    const value = useMemo(
        () => ({ language, setLanguage, toggleLanguage, translate }),
        [language, toggleLanguage, translate]
    );

    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

// useLanguage reads the language and translate. It throws if it is used outside LanguageProvider.
export const useLanguage = () => {
    // context is the value from the nearest LanguageProvider, or undefined when there is none.
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error("useLanguage must be used within LanguageProvider");
    }
    return context;
};
