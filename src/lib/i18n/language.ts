/** Which interface language to use. Recipe content is never translated. */

import { en, type Messages } from "./en";
import { zh } from "./zh";

export type Language = "en" | "zh";

export const dictionaries: Record<Language, Messages> = { en, zh };

export const LANGUAGE_KEY = "recipe-calculator.language";

/**
 * The remembered choice, else the first of the browser's preferred languages that
 * the app has, else English.
 */
export function pickLanguage(saved: string | null, preferred: readonly string[]): Language {
  if (saved === "en" || saved === "zh") return saved;
  for (const tag of preferred) {
    const primary = tag.toLowerCase().split("-")[0];
    if (primary === "en" || primary === "zh") return primary;
  }
  return "en";
}
