"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useI18n } from "./LanguageProvider";
import { fromDraft, newIngredient, toDraft, type DraftRow } from "@/lib/recipe/draft";
import { parseRecipeText } from "@/lib/recipe/parser";
import type { Recipe, Row } from "@/lib/recipe/types";
import { browserStorage, getRecipe, saveRecipe } from "@/lib/storage/recipes";
import { AppHeader } from "./AppHeader";
import { ConfirmDialog } from "./ConfirmDialog";
import { ErrorNotice } from "./Notice";
import { PhotoInput } from "./PhotoInput";
import { RowEditor } from "./RowEditor";
import { buttons, card, field, heading, page } from "./styles";

type Loaded =
  | { status: "loading" | "missing" | "unreadable" }
  | { status: "ready"; recipe?: Recipe };

const recipePath = (id: string) => `/recipe?id=${encodeURIComponent(id)}`;

/** Paste and edit: a new recipe, or the saved one named by `?id=`. */
export function EditScreen() {
  const { messages } = useI18n();
  const [loaded, setLoaded] = useState<Loaded>({ status: "loading" });

  // Read once. Reloading later would overwrite what is being typed.
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    if (!id) return setLoaded({ status: "ready" });
    try {
      const recipe = getRecipe(browserStorage, id);
      setLoaded(recipe ? { status: "ready", recipe } : { status: "missing" });
    } catch {
      setLoaded({ status: "unreadable" });
    }
  }, []);

  if (loaded.status === "ready") return <Editor recipe={loaded.recipe} />;

  return (
    <>
      <AppHeader back="/recipes" />
      <main className={page}>
        {loaded.status === "missing" && <h1 className={heading}>{messages.notFound}</h1>}
        {loaded.status === "unreadable" && (
          <ErrorNotice title={messages.readFailedTitle}>{messages.readFailed}</ErrorNotice>
        )}
      </main>
    </>
  );
}

const snapshot = (title: string, notes: string, rows: DraftRow[]) =>
  JSON.stringify([title, notes, rows.map(({ key, ...row }) => row)]);

type Problem = "titleMissing" | "noIngredients" | "unparsed" | "amountError" | "saveFailed";

function Editor({ recipe }: { recipe?: Recipe }) {
  const { messages, link } = useI18n();
  const [title, setTitle] = useState(recipe?.title ?? "");
  const [notes, setNotes] = useState(recipe?.notes ?? "");
  const [rows, setRows] = useState<DraftRow[]>(() => (recipe?.rows ?? []).map(toDraft));
  const [pasted, setPasted] = useState("");
  const [problem, setProblem] = useState<Problem>();
  const [discarding, setDiscarding] = useState(false);
  const [readingPhoto, setReadingPhoto] = useState(false);
  const nextKey = useRef(rows.length);
  const leaving = useRef(false);
  const [initial] = useState(() => snapshot(title, notes, rows));

  const dirty = pasted.trim() !== "" || snapshot(title, notes, rows) !== initial;
  const back = recipe ? recipePath(recipe.id) : "/recipes";

  // Warns on reload, closing the tab and the browser's Back button.
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => {
      if (!leaving.current) event.preventDefault();
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function update(next: (rows: DraftRow[]) => DraftRow[]) {
    setRows(next);
    setProblem(undefined);
  }

  function parse() {
    const added = parseRecipeText(pasted).map((row) => toDraft(row, nextKey.current++));
    update((current) => [...current, ...added]);
    setPasted("");
  }

  /** Recognized text joins the paste box, to be checked before parsing. */
  function addText(text: string) {
    setPasted((current) => (current.trim() ? `${current.trimEnd()}\n${text}` : text));
    setProblem(undefined);
  }

  function addIngredient(at = rows.length) {
    const row = newIngredient(nextKey.current++);
    update((current) => [...current.slice(0, at), row, ...current.slice(at)]);
  }

  /** The position just before the heading that follows `index`. */
  function groupEnd(index: number) {
    const next = rows.findIndex((row, i) => i > index && row.kind === "heading");
    return next < 0 ? rows.length : next;
  }

  function save(event: FormEvent) {
    event.preventDefault();
    const read = rows.map(fromDraft);
    const saved = read.filter((row): row is Row => row !== null && row !== "invalid");

    if (!title.trim()) return setProblem("titleMissing");
    if (pasted.trim()) return setProblem("unparsed");
    if (read.includes("invalid")) return setProblem("amountError");
    if (!saved.some((row) => row.kind === "ingredient")) return setProblem("noIngredients");

    try {
      const { id } = saveRecipe(browserStorage, { id: recipe?.id, title, notes, rows: saved });
      leaving.current = true;
      // Replace, so that Back does not return to a form that would save a second copy.
      window.location.replace(link(recipePath(id)));
    } catch {
      setProblem("saveFailed");
    }
  }

  return (
    <>
      <AppHeader
        back={back}
        onBack={() => {
          if (!dirty) return true;
          setDiscarding(true);
          return false;
        }}
      />
      <main>
        <form onSubmit={save} noValidate className={page}>
          <h1 className={heading}>{recipe ? messages.editHeading : messages.newHeading}</h1>

          <label className="flex flex-col gap-2 text-sm font-bold">
            {messages.titleLabel}
            <input
              value={title}
              onChange={(event) => {
                setTitle(event.target.value);
                setProblem(undefined);
              }}
              // Enter in a text field must not save the whole recipe by surprise.
              onKeyDown={(event) => event.key === "Enter" && event.preventDefault()}
              aria-invalid={problem === "titleMissing"}
              autoComplete="off"
              className={field}
            />
          </label>

          <div className="flex flex-col gap-2">
            <PhotoInput onText={addText} onBusy={setReadingPhoto} />
            <label className="flex flex-col gap-2 text-sm font-bold">
              {messages.pasteLabel}
              <textarea
                value={pasted}
                onChange={(event) => {
                  setPasted(event.target.value);
                  setProblem(undefined);
                }}
                // Grows with a long list, so it can be checked against the photo.
                rows={Math.min(14, Math.max(5, pasted.split("\n").length))}
                placeholder={messages.pastePlaceholder}
                className={field}
              />
            </label>
            <button
              type="button"
              className={buttons.secondary}
              disabled={!pasted.trim()}
              onClick={parse}
            >
              {messages.parse}
            </button>
          </div>

          <section className={`${card} flex flex-col gap-3`}>
            <h2 className="text-[17px] font-bold">{messages.ingredients}</h2>
            {rows.length > 0 && (
              <ul
                className="flex flex-col gap-3"
                onKeyDown={(event) => {
                  if (event.key === "Enter" && event.target instanceof HTMLInputElement) {
                    event.preventDefault();
                  }
                }}
              >
                {rows.map((row, index) => (
                  <RowEditor
                    key={row.key}
                    row={row}
                    onChange={(next) =>
                      update((current) => current.map((r) => (r.key === next.key ? next : r)))
                    }
                    onRemove={() => update((current) => current.filter((r) => r.key !== row.key))}
                    onAddToGroup={() => addIngredient(groupEnd(index))}
                  />
                ))}
              </ul>
            )}
            <div className="flex flex-wrap gap-2">
              <button type="button" className={buttons.secondary} onClick={() => addIngredient()}>
                {messages.addIngredient}
              </button>
              <button
                type="button"
                className={buttons.secondary}
                onClick={() =>
                  update((current) => [
                    ...current,
                    { key: nextKey.current++, kind: "heading", text: "" },
                  ])
                }
              >
                {messages.addHeading}
              </button>
            </div>
          </section>

          <label className="flex flex-col gap-2 text-sm font-bold">
            {messages.notesLabel}
            <textarea
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={5}
              className={field}
            />
          </label>

          {problem === "saveFailed" ? (
            <ErrorNotice title={messages.saveFailedTitle}>{messages.saveFailed}</ErrorNotice>
          ) : (
            problem && (
              <p role="alert" className="rounded-md bg-danger-soft px-4 py-3">
                {messages[problem]}
              </p>
            )
          )}

          <button type="submit" className={buttons.primary} disabled={readingPhoto}>
            {messages.save}
          </button>
        </form>
      </main>

      <ConfirmDialog
        open={discarding}
        title={messages.discardTitle}
        body={messages.discardBody}
        confirmLabel={messages.discard}
        onConfirm={() => {
          leaving.current = true;
          window.location.assign(link(back));
        }}
        onCancel={() => setDiscarding(false)}
      />
    </>
  );
}
