import { describe, expect, it } from "vitest";
import { cleanRecognizedText } from "./clean";

describe("cleanRecognizedText", () => {
  it("removes the spaces put between Chinese characters", () => {
    expect(cleanRecognizedText("面 粉 200 克\n鸡 蛋 两 个")).toBe("面粉 200 克\n鸡蛋两个");
    expect(cleanRecognizedText("面 粉 （ 高 筋 ）")).toBe("面粉（高筋）");
  });

  it("keeps the spaces in English and between languages", () => {
    expect(cleanRecognizedText("200 g plain flour")).toBe("200 g plain flour");
    expect(cleanRecognizedText("flour 面 粉 200 g")).toBe("flour 面粉 200 g");
  });

  it("drops blank lines and lines of punctuation", () => {
    expect(cleanRecognizedText("\n  2  eggs \r\n\n|  —\n• • •\nsalt\n")).toBe("2 eggs\nsalt");
  });

  it("puts back the space lost inside a mixed number", () => {
    expect(cleanRecognizedText("11/2 cups\n21/4 tsp\n13/4 cups")).toBe("1 1/2 cups\n2 1/4 tsp\n1 3/4 cups");
  });

  it("leaves other fractions alone", () => {
    const text = "1/2 tsp\n1/16 tsp\n10/12 shrimp\n1.11/2\n43/4";
    expect(cleanRecognizedText(text)).toBe(text.replace("43/4", "4 3/4"));
    expect(cleanRecognizedText("32/3")).toBe("3 2/3");
    expect(cleanRecognizedText("34/2")).toBe("34/2");
  });

  it("reads a letter o inside an amount as zero", () => {
    expect(cleanRecognizedText("18o ml water\n3og butter\n5oo g")).toBe("180 ml water\n30g butter\n500 g");
    expect(cleanRecognizedText("2 onions\n1 orange")).toBe("2 onions\n1 orange");
  });

  it("returns nothing when there is no text", () => {
    expect(cleanRecognizedText(" \n—\n")).toBe("");
  });
});
