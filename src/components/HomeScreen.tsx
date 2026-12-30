"use client";

import { parseRecipeText } from "@/lib/recipe/parser";
import { scaledAmount } from "@/lib/recipe/scale";
import { AppHeader } from "./AppHeader";
import { KitchenCounter } from "./KitchenCounter";
import { useI18n } from "./LanguageProvider";
import { buttons, card, title, widePage } from "./styles";

/** Mixed languages, spacing and fractions on purpose: the result beside it is really parsed. */
const pasted = "300g flour\n两个鸡蛋\n1 1/2 tbsp soy sauce\nsalt to taste";
const parsed = parseRecipeText(pasted).filter((row) => row.kind === "ingredient");

/** The front page: a sample recipe to scale, the two ways in, and what can be pasted. */
export function HomeScreen() {
  const { messages, link } = useI18n();

  return (
    <>
      <AppHeader wide />
      <main className={`${widePage} pt-10 pb-16 lg:pt-14 lg:pb-24`}>
        <div className="flex flex-col items-center gap-4 pb-8 text-center">
          <h1 className="font-display text-[44px] leading-[1.05] font-bold tracking-tight text-balance break-keep wrap-anywhere sm:text-[60px] lg:text-[72px]">
            {messages.homeTitle}
          </h1>
          <p className="max-w-[34em] text-lg text-balance text-ink-muted sm:text-xl">
            {messages.homeIntro}
          </p>
          <div className="flex flex-col gap-3 self-stretch pt-2 sm:flex-row sm:self-center">
            <a href={link("/edit")} className={`${buttons.primary} sm:px-7!`}>
              {messages.newRecipe}
            </a>
            <a href={link("/recipes")} className={`${buttons.secondary} sm:px-7!`}>
              {messages.savedRecipes}
            </a>
          </div>
        </div>

        <KitchenCounter />

        <section className="grid gap-8 pt-16 lg:grid-cols-[1fr_1.4fr] lg:items-center lg:gap-16 lg:pt-24">
          <div className="flex flex-col gap-4">
            <h2 className={title}>{messages.pasteTitle}</h2>
            <p className="text-ink-muted">{messages.pasteBody}</p>
            <p className="text-ink-muted">{messages.keepBody}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-lg bg-well p-5">
              <h3 className="pb-2 text-sm font-bold text-ink-muted">{messages.youPaste}</h3>
              <p className="leading-[44px] whitespace-pre-line">{pasted}</p>
            </div>
            <div className={`${card} p-5!`}>
              <h3 className="pb-2 text-sm font-bold text-ink-muted">{messages.youGet}</h3>
              <ul>
                {parsed.map((row) => (
                  <li
                    key={row.source}
                    className="flex min-h-11 items-center justify-between gap-3 border-t border-line first:border-t-0"
                  >
                    <span>{row.name}</span>
                    {row.amount === null ? (
                      <span className="rounded-full bg-well px-3 py-0.5 text-[13px] text-ink-muted">
                        {messages.notScaled}
                      </span>
                    ) : (
                      <span>
                        <strong className="text-xl tabular-nums">{scaledAmount(row, 1)}</strong>{" "}
                        <span className="text-ink-muted">{row.unit}</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
