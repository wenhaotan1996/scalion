"use client";

import { useCallback, useEffect, useState } from "react";
import { useI18n } from "./LanguageProvider";
import type { Messages } from "@/lib/i18n/en";
import type { Recipe } from "@/lib/recipe/types";
import { browserStorage, deleteRecipe, listRecipes, searchByTitle } from "@/lib/storage/recipes";
import { AppHeader } from "./AppHeader";
import { ConfirmDialog } from "./ConfirmDialog";
import { ErrorNotice } from "./Notice";
import { buttons, card, field, heading, page } from "./styles";

function meta(recipe: Recipe, messages: Messages) {
  const date = new Intl.DateTimeFormat(messages.dateLocale, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const ingredients = recipe.rows.filter((row) => row.kind === "ingredient").length;
  return messages.savedMeta(ingredients, date.format(new Date(recipe.updatedAt)));
}

/** The saved recipes, at /recipes. */
export function RecipesScreen() {
  const { messages, link } = useI18n();
  /** undefined until storage has been read, which only happens in the browser. */
  const [recipes, setRecipes] = useState<Recipe[]>();
  const [readFailed, setReadFailed] = useState(false);
  const [deleteFailed, setDeleteFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [deleting, setDeleting] = useState<Recipe>();

  const load = useCallback(() => {
    try {
      setRecipes(listRecipes(browserStorage));
      setReadFailed(false);
    } catch {
      setRecipes([]);
      setReadFailed(true);
    }
  }, []);

  useEffect(() => {
    load();
    // Refresh after returning with the Back button, or when another tab saves.
    window.addEventListener("pageshow", load);
    window.addEventListener("storage", load);
    return () => {
      window.removeEventListener("pageshow", load);
      window.removeEventListener("storage", load);
    };
  }, [load]);

  function confirmDelete() {
    try {
      deleteRecipe(browserStorage, deleting!.id);
      setDeleteFailed(false);
    } catch {
      setDeleteFailed(true);
    }
    setDeleting(undefined);
    load();
  }

  const found = searchByTitle(recipes ?? [], query);

  return (
    <>
      <AppHeader back="/" />
      <main className={page}>
        {readFailed && (
          <ErrorNotice title={messages.readFailedTitle}>{messages.readFailed}</ErrorNotice>
        )}
        {deleteFailed && (
          <ErrorNotice title={messages.deleteFailedTitle}>{messages.deleteFailed}</ErrorNotice>
        )}

        {recipes && recipes.length === 0 && !readFailed && (
          <div className="flex flex-col items-center gap-3 pt-12 pb-6 text-center">
            <h1 className={heading}>{messages.noRecipes}</h1>
            <p className="text-ink-muted">{messages.noRecipesHint}</p>
            <a href={link("/edit")} className={buttons.primary}>
              {messages.newRecipe}
            </a>
          </div>
        )}

        {recipes && recipes.length > 0 && (
          <>
            <h1 className={heading}>{messages.savedRecipes}</h1>
            <a href={link("/edit")} className={buttons.primary}>
              {messages.newRecipe}
            </a>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={messages.searchPlaceholder}
              aria-label={messages.search}
              className={field}
            />
            {found.length === 0 && (
              <p role="status" className="py-6 text-center text-ink-muted">
                {messages.noMatch}
              </p>
            )}
            <ul className="flex flex-col gap-3">
              {found.map((recipe) => (
                <li key={recipe.id} className={`${card} flex items-center gap-3`}>
                  <a
                    href={link(`/recipe?id=${encodeURIComponent(recipe.id)}`)}
                    className="min-h-touch min-w-0 flex-1"
                  >
                    <span className="block font-display text-lg leading-6 font-semibold break-keep wrap-anywhere">
                      {recipe.title}
                    </span>
                    <span className="block text-[13px] text-ink-muted">{meta(recipe, messages)}</span>
                  </a>
                  <button
                    type="button"
                    className={buttons.ghost}
                    aria-label={messages.deleteLabel(recipe.title)}
                    onClick={() => setDeleting(recipe)}
                  >
                    {messages.delete}
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>

      <ConfirmDialog
        open={deleting !== undefined}
        title={messages.deleteTitle}
        body={messages.deleteBody(deleting?.title ?? "")}
        confirmLabel={messages.delete}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(undefined)}
      />
    </>
  );
}
