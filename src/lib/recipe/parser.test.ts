import { describe, expect, it } from "vitest";
import { parseLine, parseRecipeText } from "./parser";
import type { Ingredient } from "./types";

/** [line, name, amount, unit] */
type Case = [string, string, number | null, string];

function check(cases: Case[]) {
  it.each(cases)("%s", (line, name, amount, unit) => {
    const row = parseLine(line) as Ingredient;
    expect(row).toMatchObject({ kind: "ingredient", name, unit, source: line.trim() });
    if (amount === null) expect(row.amount).toBeNull();
    else expect(row.amount).toBeCloseTo(amount, 8);
  });
}

describe("PRD parsing table", () => {
  check([
    ["200 g flour", "flour", 200, "g"],
    ["Flour: 200g", "Flour", 200, "g"],
    ["1 1/2 cups milk", "milk", 1.5, "cups"],
    ["2 eggs", "eggs", 2, ""],
    ["2-3 cloves garlic", "garlic", 2, "cloves"],
    ["面粉 200克", "面粉", 200, "克"],
    ["鸡蛋两个", "鸡蛋", 2, "个"],
    ["salt to taste", "salt to taste", null, ""],
    ["盐 适量", "盐 适量", null, ""],
  ]);

  it("keeps both ends of a range", () => {
    expect(parseLine("2-3 cloves garlic")).toMatchObject({ amount: 2, amountMax: 3 });
  });

  it("reads a group heading", () => {
    expect(parseLine("For the dough:")).toEqual({ kind: "heading", text: "For the dough" });
  });
});

describe("amount before or after the name, with or without spaces", () => {
  check([
    ["200g flour", "flour", 200, "g"],
    ["200ml牛奶", "牛奶", 200, "ml"],
    ["200克面粉", "面粉", 200, "克"],
    ["面粉200克", "面粉", 200, "克"],
    ["面粉，200克", "面粉", 200, "克"],
    ["面粉：２００克", "面粉", 200, "克"],
    ["flour200g", "flour", 200, "g"],
    ["flour - 200 g", "flour", 200, "g"],
    ["butter 100g, softened", "butter, softened", 100, "g"],
    ["葱花 10克（切碎）", "葱花（切碎）", 10, "克"],
    ["eggs: 2", "eggs", 2, ""],
    ["鸡蛋 2", "鸡蛋", 2, ""],
    ["eggs x2", "eggs", 2, ""],
    ["2个鸡蛋", "鸡蛋", 2, "个"],
  ]);
});

describe("numbers", () => {
  check([
    ["0.5 tsp salt", "salt", 0.5, "tsp"],
    [".5 tsp salt", "salt", 0.5, "tsp"],
    ["1,000 ml water", "water", 1000, "ml"],
    ["1/2 cup sugar", "sugar", 0.5, "cup"],
    ["½ cup sugar", "sugar", 0.5, "cup"],
    ["1½ cups sugar", "sugar", 1.5, "cups"],
    ["1-1/2 cups sugar", "sugar", 1.5, "cups"],
    ["一个洋葱", "洋葱", 1, "个"],
    ["十二颗草莓", "草莓", 12, "颗"],
    ["二十克糖", "糖", 20, "克"],
    ["两百克面粉", "面粉", 200, "克"],
    ["半个柠檬", "柠檬", 0.5, "个"],
    ["一个半洋葱", "洋葱", 1.5, "个"],
    ["牛奶一杯半", "牛奶", 1.5, "杯"],
    ["二分之一杯油", "油", 0.5, "杯"],
    ["一又二分之一杯水", "水", 1.5, "杯"],
  ]);

  it.each([
    ["2 to 3 tbsp oil", 2, 3],
    ["2–3 tbsp oil", 2, 3],
    ["油 2~3汤匙", 2, 3],
    ["两到三个鸡蛋", 2, 3],
  ])("reads the range in %s", (line, amount, amountMax) => {
    expect(parseLine(line)).toMatchObject({ amount, amountMax });
  });

  it.each([
    ["1 1/2 cups milk", "1 1/2"],
    ["½ cup sugar", "½"],
    ["鸡蛋两个", "两"],
    ["2-3 cloves garlic", "2-3"],
  ])("keeps the amount as written in %s", (line, amountText) => {
    expect(parseLine(line)).toMatchObject({ amountText });
  });
});

describe("units", () => {
  const english = ["g", "kg", "mg", "ml", "l", "cup", "cups", "tbsp", "tsp", "oz", "lb", "lbs",
    "pinch", "cloves", "slices", "can", "stick", "grams", "tablespoons", "teaspoon", "pounds",
    "ounces", "litres", "fl oz"];
  it.each(english)("English: %s", (unit) => {
    expect(parseLine(`2 ${unit} thing`)).toMatchObject({ amount: 2, unit, name: "thing" });
  });

  const chinese = ["克", "公斤", "斤", "两", "毫升", "升", "杯", "汤匙", "大勺", "茶匙", "小勺",
    "个", "只", "根", "瓣", "片"];
  it.each(chinese)("Chinese: %s", (unit) => {
    expect(parseLine(`东西 3${unit}`)).toMatchObject({ amount: 3, unit, name: "东西" });
  });

  check([
    ["1 tsp. salt", "salt", 1, "tsp"],
    ["2 Tbsp oil", "oil", 2, "Tbsp"],
    ["2 large eggs", "large eggs", 2, ""],
    ["2 cups of milk", "milk", 2, "cups"],
    ["2 cloves", "cloves", 2, ""],
    ["二两猪肉", "猪肉", 2, "两"],
    ["两两猪肉", "猪肉", 2, "两"],
    ["两勺糖", "糖", 2, "勺"],
  ]);
});

describe("numbers that belong to a name", () => {
  check([
    ["200 g 00 flour", "00 flour", 200, "g"],
    ["00 flour 200g", "00 flour", 200, "g"],
    ["100g 70% chocolate", "70% chocolate", 100, "g"],
    ["70% chocolate 100g", "70% chocolate", 100, "g"],
    ["1 tsp 五香粉", "五香粉", 1, "tsp"],
    ["五香粉 1茶匙", "五香粉", 1, "茶匙"],
    ["五花肉 500克", "五花肉", 500, "克"],
    ["千张 200克", "千张", 200, "克"],
    ["2% milk 1 cup", "2% milk", 1, "cup"],
    ["00 flour", "00 flour", null, ""],
    ["五香粉", "五香粉", null, ""],
    ["5-spice powder", "5-spice powder", null, ""],
    ["vitamin B12", "vitamin B12", null, ""],
  ]);
});

describe("lines without a clear amount", () => {
  check([
    ["盐 少许", "盐 少许", null, ""],
    ["a pinch of nutmeg", "a pinch of nutmeg", null, ""],
    ["一点盐", "一点盐", null, ""],
    ["三四个鸡蛋", "三四个鸡蛋", null, ""],
    ["2cm ginger", "2cm ginger", null, ""],
    ["0 g sugar", "0 g sugar", null, ""],
    ["3-2 cups flour", "3-2 cups flour", null, ""],
    // Two amounts that cannot be scaled as one.
    ["1 lb 4 oz flour", "1 lb 4 oz flour", null, ""],
    ["1 cup + 2 tbsp flour", "1 cup + 2 tbsp flour", null, ""],
    ["面粉 1斤2两", "面粉 1斤2两", null, ""],
    ["面粉 200克 糖 100克", "面粉 200克 糖 100克", null, ""],
  ]);

  it("scales an explicit amount that is followed by 'to taste'", () => {
    expect(parseLine("1 tsp salt, or to taste")).toMatchObject({ amount: 1, unit: "tsp" });
  });
});

describe("amounts in parentheses", () => {
  it("scales an equivalent amount after the unit", () => {
    expect(parseLine("2 cups (250 g) flour")).toMatchObject({
      name: "flour",
      amount: 2,
      unit: "cups",
      alsoAmount: { amount: 250, unit: "g", text: "250" },
    });
  });

  it.each(["2 cups flour (250 g)", "flour 2 cups (250g)", "面粉 2杯（约250克）"])(
    "scales an equivalent amount in %s",
    (line) => {
      expect(parseLine(line)).toMatchObject({ amount: 2, alsoAmount: { amount: 250 } });
    },
  );

  it.each([
    ["1 (14 oz) can tomatoes", "tomatoes (14 oz)", "can"],
    ["1 can (14 oz) tomatoes", "(14 oz) tomatoes", "can"],
    ["1 can tomatoes (14 oz)", "tomatoes (14 oz)", "can"],
    ["番茄 1罐（400克）", "番茄（400克）", "罐"],
    ["1罐（400克）番茄", "（400克）番茄", "罐"],
  ])("leaves the package size alone in %s", (line, name, unit) => {
    const row = parseLine(line) as Ingredient;
    expect(row).toMatchObject({ name, unit, amount: 1 });
    expect(row.alsoAmount).toBeUndefined();
  });

  it("uses a bracketed amount when it is the only one", () => {
    expect(parseLine("面粉（200克）")).toMatchObject({ name: "面粉", amount: 200, unit: "克" });
  });

  it("keeps a note in parentheses with the name", () => {
    expect(parseLine("200 g flour (plain)")).toMatchObject({ name: "flour (plain)", amount: 200 });
  });
});

describe("common recipe phrasing", () => {
  check([
    ["鸡蛋 2个 打散", "鸡蛋 打散", 2, "个"],
    ["水 200ml左右", "水", 200, "ml"],
    ["牛奶 200毫升左右", "牛奶", 200, "毫升"],
    ["about 200 g flour", "flour", 200, "g"],
    ["面粉 约200克", "面粉", 200, "克"],
  ]);

  it.each(["250g/9oz butter", "250 g / 9 oz butter", "butter 250g/9oz"])(
    "scales both sides of %s",
    (line) => {
      expect(parseLine(line)).toMatchObject({
        name: "butter",
        amount: 250,
        unit: "g",
        alsoAmount: { amount: 9, unit: "oz" },
      });
    },
  );
});

describe("headings and list markers", () => {
  it.each([
    ["面团：", "面团"],
    ["Step 2:", "Step 2"],
    ["For 12 cookies:", "For 12 cookies"],
    ["Sauce (makes 2 cups):", "Sauce (makes 2 cups)"],
    ["- For the filling:", "For the filling"],
  ])("%s is a heading", (line, text) => {
    expect(parseLine(line)).toEqual({ kind: "heading", text });
  });

  check([
    ["- 200 g flour", "flour", 200, "g"],
    ["• 2 eggs", "eggs", 2, ""],
    ["1. 200 g flour", "flour", 200, "g"],
    ["2) eggs 3", "eggs", 3, ""],
    ["1、面粉200克", "面粉", 200, "克"],
    ["1.5 cups milk", "milk", 1.5, "cups"],
  ]);
});

describe("whole recipes", () => {
  it("returns one row per non-blank line, in order, dropping nothing", () => {
    const rows = parseRecipeText("For the dough:\r\n200 g flour\r\n\r\n  ???  \n面团:\n盐 适量\n");
    expect(rows.map((r) => (r.kind === "heading" ? r.text : r.source))).toEqual([
      "For the dough",
      "200 g flour",
      "???",
      "面团",
      "盐 适量",
    ]);
  });

  it("returns nothing for blank input", () => {
    expect(parseRecipeText(" \n\n")).toEqual([]);
  });

  it("never throws on awkward input", () => {
    const awkward = ["(", ")", "-", "1/0 cup x", "200", "200g", "::", "半", "两", "1 (", "分之"];
    for (const line of awkward) expect(parseLine(line)).not.toBeNull();
  });
});
