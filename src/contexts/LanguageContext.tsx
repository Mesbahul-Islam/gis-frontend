import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { InternationalizationProvider } from "@astryxdesign/core/i18n";
import fiFI from "@astryxdesign/core/locales/fi-FI.generated.js";
import { en } from "@/locales/en";
import { fi } from "@/locales/fi";

type Language = "en" | "fi";

interface LanguageContextProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, optionsOrFallback?: Record<string, unknown> | string) => string;
}

function readStoredLanguage(): Language {
  try {
    const saved = localStorage.getItem("app-lang");
    return saved === "fi" || saved === "en" ? saved : "en";
  } catch {
    return "en";
  }
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

const dictionaries = {
  en,
  fi,
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>(readStoredLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("app-lang", lang);
  };

  const t = (path: string, optionsOrFallback?: Record<string, unknown> | string): string => {
    const dict = dictionaries[language];
    const keys = path.split(".");
    let current: unknown = dict;

    for (const key of keys) {
      const node = (current as Record<string, unknown> | null)?.[key];
      if (node === undefined) {
        if (typeof optionsOrFallback === "string") {
          return optionsOrFallback;
        }
        console.warn(`Translation key not found: ${path}`);
        return path;
      }
      current = node;
    }

    let result = current as string;
    if (optionsOrFallback && typeof optionsOrFallback === "object") {
      for (const [key, value] of Object.entries(optionsOrFallback)) {
        result = result.replace(`{${key}}`, String(value));
      }
    }
    return result;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      <InternationalizationProvider
        locale={language === "fi" ? "fi-FI" : "en"}
        messages={{ "fi-FI": fiFI }}
      >
        {children}
      </InternationalizationProvider>
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
