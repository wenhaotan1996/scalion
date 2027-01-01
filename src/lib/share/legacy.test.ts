import { describe, expect, it } from "vitest";
import { decodeRecipe, encodeRecipe, linkContent } from "./codec";
import { decodeLegacyRecipe } from "./legacy";

const OLD_LINK =
  "https://example.com/recipe?ingredients=%5B%7B%22name%22%3A%22%E9%9D%A2%E7%B2%89%22%2C%22quantity%22%3A150%2C%22unit%22%3A%22%E5%85%8B%22%7D%2C%7B%22name%22%3A%22%E7%9B%90%22%2C%22quantity%22%3A2.25%2C%22unit%22%3A%22%E5%85%8B%22%7D%2C%7B%22name%22%3A%22%E6%B0%B4%22%2C%22quantity%22%3A64.5%2C%22unit%22%3A%22%E5%85%8B%22%7D%5D";

const decode = (items: unknown) => decodeLegacyRecipe(JSON.stringify(items));

describe("links from the previous version", () => {
  const recipe = decodeLegacyRecipe(new URL(OLD_LINK).searchParams.get("ingredients")!)!;

  it("reads a real link", () => {
    expect(recipe).toEqual({
      title: "面粉、盐、水",
      notes: "",
      rows: [
        { kind: "ingredient", name: "面粉", amount: 150, unit: "克", amountText: "150", source: "面粉" },
        { kind: "ingredient", name: "盐", amount: 2.25, unit: "克", amountText: "2.25", source: "盐" },
        { kind: "ingredient", name: "水", amount: 64.5, unit: "克", amountText: "64.5", source: "水" },
      ],
    });
  });

  it("can be shared again as a current link", async () => {
    const again = (await decodeRecipe(await encodeRecipe(recipe)))!;
    expect(linkContent(again)).toBe(linkContent(recipe));
  });

  it("shortens the title of a long list", () => {
    const items = ["flour", "salt", "water", "oil"].map((name) => ({ name, quantity: 1, unit: "g" }));
    expect(decode(items)!.title).toBe("flour, salt, water…");
  });

  it("rounds the shown text of a calculated amount, not the amount", () => {
    const rows = decode([{ name: "a", quantity: 0.1 + 0.2, unit: "g" }, { name: "b", quantity: 0.001, unit: "g" }])!.rows;
    expect(rows[0]).toMatchObject({ amount: 0.1 + 0.2, amountText: "0.3" });
    expect(rows[1]).not.toHaveProperty("amountText");
  });

  it("keeps an ingredient that has no amount or unit", () => {
    const rows = decode([{ name: "盐", quantity: 0, unit: "适量" }, { name: "egg", quantity: 2 }])!.rows;
    expect(rows).toMatchObject([
      { name: "盐 适量", amount: null, unit: "" },
      { name: "egg", amount: 2, unit: "" },
    ]);
  });

  it.each([
    ["an empty list", []],
    ["not a list", { name: "a" }],
    ["an item that is not an object", [5]],
    ["no name", [{ quantity: 1, unit: "g" }]],
    ["a negative amount", [{ name: "a", quantity: -1, unit: "g" }]],
    ["a text amount", [{ name: "a", quantity: "x", unit: "g" }]],
    ["a number for a unit", [{ name: "a", quantity: 1, unit: 5 }]],
  ])("rejects %s", (_, items) => {
    expect(decode(items)).toBeNull();
  });

  it("rejects a link that was cut off", () => {
    expect(decodeLegacyRecipe('[{"name":"面粉","quan')).toBeNull();
  });
});
