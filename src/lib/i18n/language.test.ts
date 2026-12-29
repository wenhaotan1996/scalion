import { describe, expect, it } from "vitest";
import { en } from "./en";
import { pickLanguage, withLanguage } from "./language";
import { zh } from "./zh";

describe("interface language", () => {
  it.each([
    [null, null, ["zh-CN", "en"], "zh"],
    [null, null, ["zh-TW"], "zh"],
    [null, null, ["en-US", "zh-CN"], "en"],
    [null, null, ["fr-FR", "zh-CN"], "zh"],
    [null, null, ["fr-FR"], "en"],
    [null, null, [], "en"],
    [null, "en", ["zh-CN"], "en"],
    [null, "zh", ["en-US"], "zh"],
    [null, "nonsense", ["zh-CN"], "zh"],
    ["zh", "en", ["en-US"], "zh"],
    ["en", "zh", ["zh-CN"], "en"],
    ["zh-CN", null, ["en-US"], "zh"],
    ["fr", "zh", ["en-US"], "zh"],
    ["", null, ["zh-CN"], "zh"],
  ] as const)("address %j, saved %j, browser %j gives %s", (address, saved, browser, language) => {
    expect(pickLanguage([address, saved, ...browser])).toBe(language);
  });

  it.each([
    ["/", "/?lang=zh"],
    ["/edit", "/edit?lang=zh"],
    ["/recipe?id=abc", "/recipe?id=abc&lang=zh"],
    ["/recipe?r=Ab_-9", "/recipe?r=Ab_-9&lang=zh"],
    ["/edit?lang=en", "/edit?lang=zh"],
  ])("adds the language to %s", (path, result) => {
    expect(withLanguage(path, "zh")).toBe(result);
  });

  it("has every entry in both dictionaries, none left empty", () => {
    expect(Object.keys(zh).sort()).toEqual(Object.keys(en).sort());
    for (const value of Object.values(zh)) expect(value).not.toBe("");
  });
});
