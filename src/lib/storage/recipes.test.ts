import { beforeEach, describe, expect, it } from "vitest";
import { parseRecipeText } from "../recipe/parser";
import {
  deleteRecipe,
  getRecipe,
  listRecipes,
  saveRecipe,
  saveShared,
  searchByTitle,
  STORAGE_KEY,
  StorageError,
  type StorageLike,
} from "./recipes";

function memory(initial?: string) {
  const data = new Map<string, string>(initial === undefined ? [] : [[STORAGE_KEY, initial]]);
  return {
    data,
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

const input = (title: string) => ({ title, notes: "n", rows: parseRecipeText("For the dough:\n200 g flour") });
const at = (day: number) => new Date(Date.UTC(2026, 0, day));

let store: ReturnType<typeof memory>;
beforeEach(() => {
  store = memory();
});

describe("saved recipes", () => {
  it("is empty at first", () => {
    expect(listRecipes(store)).toEqual([]);
  });

  it("reads back what was saved", () => {
    const saved = saveRecipe(store, input("  Bread  "), at(1));
    expect(saved.title).toBe("Bread");
    expect(getRecipe(store, saved.id)).toEqual(saved);
    expect(JSON.parse(store.data.get(STORAGE_KEY)!)).toMatchObject({ version: 1 });
  });

  it("updates an opened recipe instead of copying it, and lists newest first", () => {
    const first = saveRecipe(store, input("First"), at(1));
    saveRecipe(store, input("Second"), at(2));
    saveRecipe(store, { ...first, title: "First again" }, at(3));
    expect(listRecipes(store).map((r) => r.title)).toEqual(["First again", "Second"]);
  });

  it("deletes one recipe", () => {
    const first = saveRecipe(store, input("First"), at(1));
    saveRecipe(store, input("Second"), at(2));
    deleteRecipe(store, first.id);
    expect(listRecipes(store).map((r) => r.title)).toEqual(["Second"]);
  });

  it.each([
    ["bread", ["Banana Bread"]],
    ["  BANANA ", ["Banana Bread"]],
    ["ｂｒｅａｄ", ["Banana Bread"]],
    ["油饼", ["葱油饼"]],
    ["葱", ["葱油饼"]],
    ["", ["葱油饼", "Banana Bread"]],
    ["cake", []],
  ])("finds %j by title", (query, titles) => {
    saveRecipe(store, input("Banana Bread"), at(1));
    saveRecipe(store, input("葱油饼"), at(2));
    expect(searchByTitle(listRecipes(store), query).map((r) => r.title)).toEqual(titles);
  });
});

describe("saving a shared recipe", () => {
  it("does not save the same content twice", () => {
    const first = saveShared(store, input("Bread"));
    const again = saveShared(store, input("Bread"));
    expect([first.existed, again.existed]).toEqual([false, true]);
    expect(again.recipe.id).toBe(first.recipe.id);
    expect(listRecipes(store)).toHaveLength(1);
  });

  it("saves a different recipe with the same title separately", () => {
    saveShared(store, input("Bread"));
    saveShared(store, { ...input("Bread"), notes: "other" });
    expect(listRecipes(store)).toHaveLength(2);
  });
});

describe("storage problems", () => {
  it("reports full storage", () => {
    const full: StorageLike = {
      getItem: () => null,
      setItem: () => {
        throw new Error("QuotaExceededError");
      },
    };
    expect(() => saveRecipe(full, input("x"))).toThrow(StorageError);
  });

  it("reports blocked storage", () => {
    const blocked: StorageLike = {
      getItem: () => {
        throw new Error("SecurityError");
      },
      setItem: () => {},
    };
    expect(() => listRecipes(blocked)).toThrow(StorageError);
  });

  it.each(["not json", "null", "[]", '{"version":2,"recipes":[]}'])(
    "never overwrites data it cannot read: %s",
    (raw) => {
      const broken = memory(raw);
      expect(() => listRecipes(broken)).toThrow(StorageError);
      expect(() => saveRecipe(broken, input("x"))).toThrow(StorageError);
      expect(broken.data.get(STORAGE_KEY)).toBe(raw);
    },
  );

  it("skips a damaged entry but keeps it when saving", () => {
    const damaged = { id: "bad", title: 5 };
    const broken = memory(JSON.stringify({ version: 1, recipes: [damaged] }));
    expect(listRecipes(broken)).toEqual([]);
    saveRecipe(broken, input("Good"));
    expect(JSON.parse(broken.data.get(STORAGE_KEY)!).recipes).toContainEqual(damaged);
  });
});
