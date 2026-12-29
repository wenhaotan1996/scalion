"use client";

import { AppHeader } from "./AppHeader";
import { useI18n } from "./LanguageProvider";
import { buttons, heading, page } from "./styles";

export function NotFoundScreen() {
  const { messages, link } = useI18n();

  return (
    <>
      <AppHeader back="/" />
      <main className={page}>
        <div className="flex flex-col items-center gap-3 pt-12 text-center">
          <h1 className={heading}>{messages.pageNotFound}</h1>
          <a href={link("/recipes")} className={buttons.primary}>
            {messages.goToRecipes}
          </a>
        </div>
      </main>
    </>
  );
}
