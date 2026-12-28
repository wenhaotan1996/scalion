"use client";

import { useI18n } from "./LanguageProvider";

// Each language is written in its own script.
const choices = [
  { language: "en", label: "EN", lang: "en" },
  { language: "zh", label: "中文", lang: "zh-CN" },
] as const;

export function LanguageSwitch() {
  const { language, messages, setLanguage } = useI18n();

  return (
    <div
      role="group"
      aria-label={messages.language}
      className="inline-flex shrink-0 gap-0.5 rounded-md bg-well p-0.5"
    >
      {choices.map((choice) => (
        <button
          key={choice.language}
          type="button"
          lang={choice.lang}
          aria-pressed={language === choice.language}
          onClick={() => setLanguage(choice.language)}
          className="min-h-touch min-w-touch cursor-pointer rounded-[8px] px-2.5 text-sm font-bold text-ink-muted aria-pressed:bg-card aria-pressed:text-ink aria-pressed:shadow-card"
        >
          {choice.label}
        </button>
      ))}
    </div>
  );
}
