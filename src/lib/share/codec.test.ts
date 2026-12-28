import { deflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { parseRecipeText } from "../recipe/parser";
import { scaledAlsoAmount, scaledAmount } from "../recipe/scale";
import type { Ingredient, Row } from "../recipe/types";
import { decodeRecipe, encodeRecipe, linkContent, type SharedRecipe } from "./codec";

const recipe: SharedRecipe = {
  title: "葱油饼 Scallion pancakes 🥞",
  notes: "Rest 30 minutes.\n面团醒30分钟。\n<script>alert(1)</script>",
  rows: parseRecipeText(
    "For the dough:\n200 g flour\n1/2 tsp salt\n2 cups (250 g) sugar\n2-3 cloves garlic\n鸡蛋两个\n牛奶一杯半\n盐 适量\n面团：",
  ),
};

/** Builds link data from any value, the way a tampered link might. */
const linkOf = (value: unknown) => deflateRawSync(JSON.stringify(value)).toString("base64url");

const withoutSource = (rows: Row[]) =>
  rows.map((row) => (row.kind === "ingredient" ? { ...row, source: "" } : row));

describe("share links", () => {
  it("rebuilds the title, groups, ingredients and notes", async () => {
    const decoded = (await decodeRecipe(await encodeRecipe(recipe)))!;
    expect(decoded.title).toBe(recipe.title);
    expect(decoded.notes).toBe(recipe.notes);
    expect(withoutSource(decoded.rows)).toEqual(withoutSource(recipe.rows));
  });

  it("shows the same amounts as the original, scaled or not", async () => {
    const decoded = (await decodeRecipe(await encodeRecipe(recipe)))!;
    const shown = (rows: Row[], factor: number) =>
      rows
        .filter((row): row is Ingredient => row.kind === "ingredient")
        .map((row) => [scaledAmount(row, factor), scaledAlsoAmount(row, factor)]);
    for (const factor of [1, 2]) expect(shown(decoded.rows, factor)).toEqual(shown(recipe.rows, factor));
  });

  it("uses only characters that are safe in a URL", async () => {
    expect(await encodeRecipe(recipe)).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it("treats a decoded recipe as the same content", async () => {
    const decoded = (await decodeRecipe(await encodeRecipe(recipe)))!;
    expect(linkContent(decoded)).toBe(linkContent(recipe));
  });

  it("is much shorter than the plain text for a long recipe", async () => {
    const long = { ...recipe, notes: "Stir well and wait ten minutes. ".repeat(100) };
    expect((await encodeRecipe(long)).length).toBeLessThan(linkContent(long).length / 2);
  });
});

describe("broken or tampered links", () => {
  it.each([
    ["empty", ""],
    ["not base64", "!!!"],
    ["not compressed", "aGVsbG8"],
    ["not JSON", deflateRawSync("hello").toString("base64url")],
    ["not a list", linkOf({ title: "x" })],
    ["a later version", linkOf([2, "x", "", []])],
    ["no title", linkOf([1, "  ", "", []])],
    ["a number for notes", linkOf([1, "x", 5, []])],
    ["a number for a row", linkOf([1, "x", "", [5]])],
    ["a negative amount", linkOf([1, "x", "", [["a", -1, "g"]]])],
    ["a text amount", linkOf([1, "x", "", [["a", "1", "g"]]])],
    ["a bad second amount", linkOf([1, "x", "", [["a", 1, "g", { a: "x" }]]])],
    ["a row of the wrong size", linkOf([1, "x", "", [["a", 1]]])],
    ["a huge payload", linkOf([1, "x", "y".repeat(2_000_000), []])],
  ])("rejects %s", async (_, data) => {
    expect(await decodeRecipe(data)).toBeNull();
  });

  it("rejects a link that was cut off", async () => {
    const data = await encodeRecipe(recipe);
    expect(await decodeRecipe(data.slice(0, data.length / 2))).toBeNull();
  });
});
