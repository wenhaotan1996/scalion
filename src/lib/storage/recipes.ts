/**
 * Saved recipes in the browser's local storage. Data that cannot be read is never
 * overwritten: saving fails instead.
 */

import type { Recipe } from "../recipe/types";
import { isRecipe } from "../recipe/validate";
import { linkContent, type SharedRecipe } from "../share/codec";

export type StorageLike = Pick<Storage, "getItem" | "setItem">;

export const STORAGE_KEY = "recipe-calculator.recipes";
const VERSION = 1;

/** Storage is blocked, full, or holds data this version cannot read. */
export class StorageError extends Error {}

/** The browser's storage. Even reaching it can throw when it is blocked. */
export const browserStorage: StorageLike = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
};

function readEntries(store: StorageLike): unknown[] {
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (raw === null) return [];
    const file = JSON.parse(raw);
    if (file?.version === VERSION && Array.isArray(file.recipes)) return file.recipes;
  } catch (cause) {
    throw new StorageError("Saved recipes could not be read", { cause });
  }
  throw new StorageError("Saved recipes are in an unknown format");
}

function writeEntries(store: StorageLike, recipes: unknown[]) {
  try {
    store.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, recipes }));
  } catch (cause) {
    throw new StorageError("Could not write to storage", { cause });
  }
}

const hasId = (entry: unknown, id: string) => (entry as { id?: unknown } | null)?.id === id;

/** Most recently updated first. Damaged entries are skipped, not deleted. */
export function listRecipes(store: StorageLike): Recipe[] {
  return readEntries(store)
    .filter(isRecipe)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export const getRecipe = (store: StorageLike, id: string) =>
  listRecipes(store).find((recipe) => recipe.id === id);

export type RecipeInput = Pick<Recipe, "title" | "notes" | "rows"> & { id?: string };

/** Updates the recipe with this id, or creates one when there is no id. */
export function saveRecipe(store: StorageLike, input: RecipeInput, now = new Date()): Recipe {
  const recipe: Recipe = {
    id: input.id ?? `${now.getTime().toString(36)}-${Math.random().toString(36).slice(2, 10)}`,
    title: input.title.trim(),
    notes: input.notes,
    rows: input.rows,
    updatedAt: now.toISOString(),
  };
  const others = readEntries(store).filter((entry) => !hasId(entry, recipe.id));
  writeEntries(store, [...others, recipe]);
  return recipe;
}

/** Saves a recipe from a share link, unless an identical one is already saved. */
export function saveShared(store: StorageLike, shared: SharedRecipe) {
  const content = linkContent(shared);
  const existing = listRecipes(store).find((recipe) => linkContent(recipe) === content);
  return existing
    ? { recipe: existing, existed: true }
    : { recipe: saveRecipe(store, shared), existed: false };
}

export function deleteRecipe(store: StorageLike, id: string) {
  writeEntries(
    store,
    readEntries(store).filter((entry) => !hasId(entry, id)),
  );
}

/** Ignores case and full-width forms, so "ＣＡＫＥ" finds "cake". */
const searchable = (text: string) => text.normalize("NFKC").toLocaleLowerCase().trim();

export function searchByTitle(recipes: Recipe[], query: string): Recipe[] {
  const wanted = searchable(query);
  return recipes.filter((recipe) => searchable(recipe.title).includes(wanted));
}
