import { describe, expect, it } from "vitest";
import { parseAmountField } from "./draft";
import { parseLine, parseRecipeText } from "./parser";
import {
  formatAmount,
  formatFactor,
  parseAmountInput,
  scaledAlsoAmount,
  scaledAmount,
  scaleRows,
} from "./scale";
import type { Ingredient } from "./types";

const ingredient = (line: string) => parseLine(line) as Ingredient;

describe("smart rounding", () => {
  it.each([
    [133.33, "133"],
    [1.333, "1.3"],
    [0.375, "0.38"],
    [2.6, "2.6"],
    [100, "100"],
    [99.97, "100"],
    [0.999, "1"],
    [2.0, "2"],
    [0.5, "0.5"],
    [10, "10"],
    [1500.4, "1500"],
    [0.004, "0.004"],
  ])("shows %s as %s", (value, shown) => {
    expect(formatAmount(value)).toBe(shown);
  });

  it("shows the factor with up to two decimals", () => {
    expect([1.5, 2, 1 / 3, 0.5].map(formatFactor)).toEqual(["1.5", "2", "0.33", "0.5"]);
  });
});

describe("scaling", () => {
  it("keeps the original ratio when one amount changes", () => {
    const rows = parseRecipeText("200 g flour\n2 eggs\n100 ml milk") as Ingredient[];
    const factor = 260 / rows[0]!.amount!;
    expect(rows.map((row) => scaledAmount(row, factor))).toEqual(["260", "2.6", "130"]);
  });

  it.each(["1/2 cup sugar", "1 1/2 cups milk", "鸡蛋两个", "2-3 cloves garlic"])(
    "shows %s as written at 1×",
    (line) => {
      const row = ingredient(line);
      expect(scaledAmount(row, 1)).toBe(row.amountText);
    },
  );

  it("does not drift: the same factor always gives the same text", () => {
    const row = ingredient("1/3 cup oil");
    for (const factor of [3, 7, 0.1, 1.3, 9, 0.7, 2, 5, 1 / 7, 4]) scaledAmount(row, factor);
    expect(scaledAmount(row, 1)).toBe("1/3");
    expect(scaledAmount(row, 3)).toBe("1");
  });

  it("scales both ends of a range", () => {
    expect(scaledAmount(ingredient("2-3 cloves garlic"), 1.5)).toBe("3–4.5");
  });

  it("scales the equivalent amount", () => {
    const row = ingredient("2 cups (250 g) flour");
    expect(scaledAlsoAmount(row, 1)).toBe("250 g");
    expect(scaledAlsoAmount(row, 2)).toBe("500 g");
  });

  it.each(["salt to taste", "盐 适量"])("leaves %s alone", (line) => {
    expect(scaledAmount(ingredient(line), 3)).toBe("");
  });
});

describe("scaled amounts as the new originals", () => {
  const rows = parseRecipeText(
    "Dough:\n100 g flour\n1/2 tsp salt\n2-3 cloves garlic\n2 cups (250 g) sugar\n盐 适量",
  );
  const shown = (list: typeof rows, factor: number) =>
    list.map((row) =>
      row.kind === "heading" ? row.text : [scaledAmount(row, factor), scaledAlsoAmount(row, factor)],
    );

  it.each([0.5, 4 / 3, 2])("shows at 1× what %s× showed", (factor) => {
    expect(shown(scaleRows(rows, factor), 1)).toEqual(shown(rows, factor));
  });

  it("keeps full precision, so scaling on does not add up rounding", () => {
    expect(shown(scaleRows(rows, 4 / 3), 3)).toEqual(shown(rows, 4));
  });

  it("stores no floating-point noise", () => {
    const [row] = scaleRows([ingredient("0.1 g yeast")], 3);
    expect(row).toMatchObject({ amount: 0.3, amountText: "0.3" });
  });

  it("writes amounts the editor can read back", () => {
    for (const row of scaleRows(rows, 4 / 3)) {
      if (row.kind === "ingredient" && row.amountText !== undefined) {
        expect(parseAmountField(row.amountText)).not.toBeNull();
      }
    }
  });

  it("leaves the given rows and 1× alone", () => {
    const before = structuredClone(rows);
    scaleRows(rows, 2);
    expect(rows).toEqual(before);
    expect(scaleRows(rows, 1)).toBe(rows);
  });
});

describe("typed amounts", () => {
  it.each([
    ["300", 300],
    [" 1.5 ", 1.5],
    ["1.", 1],
    [".5", 0.5],
    ["05", 5],
    ["1/2", 0.5],
    ["1 1/2", 1.5],
    ["½", 0.5],
    ["３００", 300],
  ])("accepts %j", (text, value) => {
    expect(parseAmountInput(text)).toBe(value);
  });

  it.each(["", " ", "0", "-2", "abc", "1/0", "2-3", "5g", "1.2.3"])("rejects %j", (text) => {
    expect(parseAmountInput(text)).toBeNull();
  });
});
