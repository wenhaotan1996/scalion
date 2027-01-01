"use client";

import { useCallback, useEffect, useState } from "react";
import { useI18n } from "./LanguageProvider";
import type { Recipe } from "@/lib/recipe/types";
import { isOriginal, scaleRows } from "@/lib/recipe/scale";
import { decodeRecipe, linkContent, linksSupported, type SharedRecipe } from "@/lib/share/codec";
import { decodeLegacyRecipe } from "@/lib/share/legacy";
import { browserStorage, getRecipe, saveRecipe, saveShared } from "@/lib/storage/recipes";
import { AppHeader } from "./AppHeader";
import { ErrorNotice, Notice } from "./Notice";
import { RecipeView } from "./RecipeView";
import { ShareControls } from "./ShareControls";
import { buttons, heading, page } from "./styles";

type State =
  | { status: "loading" | "missing" | "unreadable" | "broken" | "unsupported" }
  | {
      status: "saved";
      recipe: Recipe;
      justSaved?: "new" | "existing";
      /** The recipe before its default amounts were replaced, for Undo. */
      previous?: Recipe;
      saveFailed?: boolean;
    }
  | { status: "shared"; recipe: SharedRecipe; saveFailed?: boolean };

/**
 * A recipe from storage (`?id=`) or from a share link (`?r=`, or `?ingredients=` in
 * links from the previous version). It always opens at its original amounts, and a
 * shared one is stored only when Save is pressed.
 */
export function RecipeScreen() {
  const { messages, link } = useI18n();
  const [state, setState] = useState<State>({ status: "loading" });

  const load = useCallback(async () => {
    const params = new URLSearchParams(window.location.search);
    const shared = params.get("r");
    if (shared !== null) {
      if (!linksSupported()) return setState({ status: "unsupported" });
      const recipe = await decodeRecipe(shared);
      return setState(recipe ? { status: "shared", recipe } : { status: "broken" });
    }

    const legacy = params.get("ingredients");
    if (legacy !== null) {
      const recipe = decodeLegacyRecipe(legacy);
      return setState(recipe ? { status: "shared", recipe } : { status: "broken" });
    }

    const id = params.get("id");
    try {
      const recipe = id ? getRecipe(browserStorage, id) : undefined;
      setState(recipe ? { status: "saved", recipe } : { status: "missing" });
    } catch {
      setState({ status: "unreadable" });
    }
  }, []);

  useEffect(() => {
    load();
    window.addEventListener("pageshow", load);
    return () => window.removeEventListener("pageshow", load);
  }, [load]);

  function save(shared: SharedRecipe) {
    try {
      const { recipe, existed } = saveShared(browserStorage, shared);
      // From here on this is a saved recipe, also after a reload.
      window.history.replaceState(null, "", link(`/recipe?id=${encodeURIComponent(recipe.id)}`));
      setState({ status: "saved", recipe, justSaved: existed ? "existing" : "new" });
    } catch {
      setState({ status: "shared", recipe: shared, saveFailed: true });
    }
  }

  /** Overwrites the saved recipe. With `previous`, the change can be undone. */
  function replace(current: Recipe, next: Recipe, previous?: Recipe) {
    try {
      setState({ status: "saved", recipe: saveRecipe(browserStorage, next), previous });
    } catch {
      setState({ status: "saved", recipe: current, saveFailed: true });
    }
  }

  const empty = (title: string, hint: string, href: string, action: string) => (
    <div className="flex flex-col items-center gap-3 pt-12 text-center">
      <h1 className={heading}>{title}</h1>
      <p className="text-ink-muted">{hint}</p>
      <a href={link(href)} className={buttons.primary}>
        {action}
      </a>
    </div>
  );

  return (
    <>
      <AppHeader back="/recipes" />
      <main className={page}>
        {(state.status === "saved" || state.status === "shared") && (
          // Keyed by content: saving a shared recipe keeps the factor, an edit resets it.
          <RecipeView
            key={linkContent(state.recipe)}
            {...state.recipe}
            actions={(factor) => (
              <>
                {state.saveFailed && (
                  <ErrorNotice title={messages.saveFailedTitle}>{messages.saveFailed}</ErrorNotice>
                )}
                {state.status === "shared" ? (
                  <>
                    <p className="text-center text-ink-muted">{messages.sharedHint}</p>
                    <button type="button" className={buttons.primary} onClick={() => save(state.recipe)}>
                      {messages.save}
                    </button>
                    {!isOriginal(factor) && (
                      <button
                        type="button"
                        className={buttons.secondary}
                        onClick={() =>
                          save({ ...state.recipe, rows: scaleRows(state.recipe.rows, factor) })
                        }
                      >
                        {messages.saveScaled}
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    {state.justSaved && (
                      <Notice
                        tone="success"
                        title={state.justSaved === "new" ? messages.saved : messages.alreadySaved}
                      />
                    )}
                    {state.previous && (
                      <Notice tone="success" title={messages.defaultUpdated}>
                        <button
                          type="button"
                          className={`${buttons.secondary} mt-2 flex w-full`}
                          onClick={() => replace(state.recipe, state.previous!)}
                        >
                          {messages.undo}
                        </button>
                      </Notice>
                    )}
                    {!isOriginal(factor) && (
                      <button
                        type="button"
                        className={buttons.primary}
                        onClick={() =>
                          replace(
                            state.recipe,
                            { ...state.recipe, rows: scaleRows(state.recipe.rows, factor) },
                            state.recipe,
                          )
                        }
                      >
                        {messages.makeDefault}
                      </button>
                    )}
                    <a
                      href={link(`/edit?id=${encodeURIComponent(state.recipe.id)}`)}
                      className={buttons.secondary}
                    >
                      {messages.edit}
                    </a>
                  </>
                )}
                <ShareControls recipe={state.recipe} factor={factor} />
              </>
            )}
          />
        )}

        {state.status === "unreadable" && (
          <ErrorNotice title={messages.readFailedTitle}>{messages.readFailed}</ErrorNotice>
        )}
        {state.status === "missing" &&
          empty(messages.notFound, messages.notFoundHint, "/recipes", messages.goToRecipes)}
        {state.status === "broken" &&
          empty(messages.brokenLink, messages.brokenLinkHint, "/edit", messages.newRecipe)}
        {state.status === "unsupported" &&
          empty(messages.cannotOpenLink, messages.linksUnsupported, "/recipes", messages.goToRecipes)}
      </main>
    </>
  );
}
