/** Which interface language to use. Recipe content is never translated. */

import { en, type Messages } from "./en";
import { zh } from "./zh";

export type Language = "en" | "zh";

export const dictionaries: Record<Language, Messages> = { en, zh };

export const LANGUAGE_KEY = "recipe-calculator.language";
export const LANGUAGE_PARAM = "lang";

/**
 * The first candidate the app has, else English. Candidates go from strongest to
 * weakest: the address, the remembered choice, then the browser's languages.
 */
export function pickLanguage(candidates: readonly (string | null)[]): Language {
  for (const tag of candidates) {
    const primary = tag?.toLowerCase().split("-")[0];
    if (primary === "en" || primary === "zh") return primary;
  }
  return "en";
}

/** The same path with `?lang=` set, keeping its other parameters. */
export function withLanguage(path: string, language: Language): string {
  // The host is a placeholder; only the path, query and fragment are returned.
  const url = new URL(path, "http://app.invalid");
  url.searchParams.set(LANGUAGE_PARAM, language);
  return url.pathname + url.search + url.hash;
}
