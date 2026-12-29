"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Messages } from "@/lib/i18n/en";
import {
  dictionaries,
  LANGUAGE_KEY,
  LANGUAGE_PARAM,
  pickLanguage,
  withLanguage,
  type Language,
} from "@/lib/i18n/language";

type I18n = {
  language: Language;
  messages: Messages;
  setLanguage: (language: Language) => void;
  /** An in-app path that keeps the current language. */
  link: (path: string) => string;
};

const Context = createContext<I18n | null>(null);

export function useI18n(): I18n {
  const value = useContext(Context);
  if (!value) throw new Error("useI18n needs a LanguageProvider");
  return value;
}

// Storage can be blocked. The choice then lasts only until the page is left.
function readSaved() {
  try {
    return window.localStorage.getItem(LANGUAGE_KEY);
  } catch {
    return null;
  }
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  /** undefined until the browser has been asked, so no text flashes in the wrong language. */
  const [language, setLanguage] = useState<Language>();

  useEffect(() => {
    const address = new URLSearchParams(window.location.search).get(LANGUAGE_PARAM);
    setLanguage(pickLanguage([address, readSaved(), ...navigator.languages]));
  }, []);

  // The address always says which language is showing.
  useEffect(() => {
    if (!language) return;
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    const { pathname, search, hash } = window.location;
    window.history.replaceState(null, "", withLanguage(pathname + search + hash, language));
  }, [language]);

  // Rendered here, not as page metadata, so that the tab's title follows the language.
  const title = <title>{dictionaries[language ?? "en"].appName}</title>;

  if (!language) return title;

  function choose(next: Language) {
    setLanguage(next);
    try {
      window.localStorage.setItem(LANGUAGE_KEY, next);
    } catch {
      // Not remembered; the switch still works.
    }
  }

  return (
    <>
      {title}
      <Context.Provider
        value={{
          language,
          messages: dictionaries[language],
          setLanguage: choose,
          link: (path) => withLanguage(path, language),
        }}
      >
        {children}
      </Context.Provider>
    </>
  );
}
