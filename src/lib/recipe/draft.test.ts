import { describe, expect, it } from "vitest";
import { fromDraft, newIngredient, parseAmountField, toDraft, type IngredientDraft } from "./draft";
import { parseLine, parseRecipeText } from "./parser";
import type { Ingredient } from "./types";

const draftOf = (line: string) => toDraft(parseLine(line)!, 1) as IngredientDraft;

describe("editing rows", () => {
  it("returns untouched rows exactly as they were", () => {
    const rows = parseRecipeText(
      "For the dough:\n1/2 cup sugar\n2 cups (250 g) flour\n2-3 cloves garlic\n鸡蛋两个\n牛奶一杯半\nsalt to taste",
    );
    expect(rows.map((row, key) => fromDraft(toDraft(row, key)))).toEqual(rows);
  });

  it("shows the amounts as written", () => {
    expect(draftOf("1/2 cup sugar").amount).toBe("1/2");
    expect(draftOf("2-3 cloves garlic").amount).toBe("2-3");
    expect(draftOf("牛奶一杯半").amount).toBe("1.5");
    expect(draftOf("salt to taste").amount).toBe("");
  });

  it("applies a corrected name, amount and unit", () => {
    const row = fromDraft({ ...draftOf("200 g flour"), name: "bread flour", amount: "1 1/2", unit: "cups" });
    expect(row).toMatchObject({
      name: "bread flour",
      amount: 1.5,
      amountText: "1 1/2",
      unit: "cups",
      source: "200 g flour",
    });
  });

  it("edits or removes the equivalent amount", () => {
    const draft = draftOf("2 cups (250 g) flour");
    expect(fromDraft({ ...draft, alsoAmount: "260" })).toMatchObject({ alsoAmount: { amount: 260, unit: "g" } });
    expect(fromDraft({ ...draft, alsoAmount: "" })).not.toHaveProperty("alsoAmount");
  });

  it("stops scaling a line when its amount is cleared", () => {
    const row = fromDraft({ ...draftOf("200 g flour"), amount: "" }) as Ingredient;
    expect(row).toMatchObject({ name: "flour g", amount: null, unit: "" });
  });

  it("drops blank rows and headings", () => {
    expect(fromDraft(newIngredient(1))).toBeNull();
    expect(fromDraft({ key: 1, kind: "heading", text: "  " })).toBeNull();
  });

  it.each(["abc", "0", "-1", "3-2", "5g"])("rejects the amount %j", (amount) => {
    expect(parseAmountField(amount)).toBeNull();
    expect(fromDraft({ ...newIngredient(1), name: "flour", amount })).toBe("invalid");
  });

  it("accepts a range", () => {
    expect(parseAmountField("2-3")).toEqual({ amount: 2, amountMax: 3 });
  });
});
