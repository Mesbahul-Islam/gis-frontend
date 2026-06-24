"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { en } from "@/locales/en";
import { fi } from "@/locales/fi";

type Language = "en" | "fi";
type Dictionary = typeof en;

interface LanguageContextProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, optionsOrFallback?: Record<string, any> | string) => string;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

const dictionaries = {
  en,
  fi,
};

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    const savedLang = localStorage.getItem("app-lang") as Language;
    if (savedLang && (savedLang === "en" || savedLang === "fi")) {
      setLanguageState(savedLang);
    }
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("app-lang", lang);
  };

  const t = (path: string, optionsOrFallback?: Record<string, any> | string): string => {
    const dict = dictionaries[language];
    const keys = path.split(".");
    let current: any = dict;

    for (const key of keys) {
      if (current[key] === undefined) {
        if (typeof optionsOrFallback === "string") {
          return optionsOrFallback;
        }
        console.warn(`Translation key not found: ${path}`);
        return path;
      }
      current = current[key];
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
      {children}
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
