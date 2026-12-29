"use client";

import { AppHeader } from "./AppHeader";
import { useI18n } from "./LanguageProvider";
import { buttons, card, page, title } from "./styles";

/** The front page: what the app does, and the two ways in. */
export function HomeScreen() {
  const { messages, link } = useI18n();
  const steps = [
    { title: messages.stepAddTitle, body: messages.stepAdd },
    { title: messages.stepScaleTitle, body: messages.stepScale },
    { title: messages.stepKeepTitle, body: messages.stepKeep },
  ];

  return (
    <>
      <AppHeader />
      <main className={page}>
        <div className="flex flex-col gap-3 pt-8 pb-2 text-center">
          <h1 className={title}>{messages.homeTitle}</h1>
          <p className="text-ink-muted">{messages.homeIntro}</p>
        </div>

        <a href={link("/edit")} className={buttons.primary}>
          {messages.newRecipe}
        </a>
        <a href={link("/recipes")} className={buttons.secondary}>
          {messages.savedRecipes}
        </a>

        <ol className="flex flex-col gap-3 pt-4">
          {steps.map((step, index) => (
            <li key={step.title} className={`${card} flex gap-3`}>
              <span
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-soft font-bold text-primary"
              >
                {index + 1}
              </span>
              <div className="min-w-0">
                <h2 className="text-[17px] font-bold">{step.title}</h2>
                <p className="text-ink-muted">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}
