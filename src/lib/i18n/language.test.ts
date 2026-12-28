import { describe, expect, it } from "vitest";
import { en } from "./en";
import { pickLanguage } from "./language";
import { zh } from "./zh";

describe("interface language", () => {
  it.each([
    [null, ["zh-CN", "en"], "zh"],
    [null, ["zh-TW"], "zh"],
    [null, ["en-US", "zh-CN"], "en"],
    [null, ["fr-FR", "zh-CN"], "zh"],
    [null, ["fr-FR"], "en"],
    [null, [], "en"],
    ["en", ["zh-CN"], "en"],
    ["zh", ["en-US"], "zh"],
    ["nonsense", ["zh-CN"], "zh"],
  ] as const)("saved %j with browser %j gives %s", (saved, preferred, language) => {
    expect(pickLanguage(saved, preferred)).toBe(language);
  });

  it("has every entry in both dictionaries, none left empty", () => {
    expect(Object.keys(zh).sort()).toEqual(Object.keys(en).sort());
    for (const value of Object.values(zh)) expect(value).not.toBe("");
  });
});
