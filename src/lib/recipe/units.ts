/** Recognised units. Input must be normalized. */

// Each entry is a regular expression source covering the short, long and plural forms.
const ENGLISH = [
  "fl\\.?\\s?oz", "fluid ounces?",
  "kg", "kilograms?", "kilos?", "mg", "milligrams?", "g", "grams?",
  "ml", "millilit(?:er|re)s?", "l", "lit(?:er|re)s?",
  "cups?", "tbsps?", "tbs", "tablespoons?", "tsps?", "teaspoons?",
  "oz", "ounces?", "lbs?", "pounds?",
  "pinch(?:es)?", "dash(?:es)?", "cloves?", "slices?", "sticks?", "sprigs?",
  "handfuls?", "pieces?",
  "cans?", "tins?", "jars?", "packages?", "packets?", "bags?", "bottles?", "box(?:es)?",
];

// Longest first, so that 公斤 wins over 斤 and 毫升 over 升.
const CHINESE = [
  "公斤", "千克", "公克", "毫克", "毫升", "汤匙", "茶匙", "大勺", "小勺", "大匙", "小匙",
  "小把", "小撮", "小块", "小杯",
  "克", "斤", "两", "升", "杯", "勺", "匙", "个", "只", "根", "瓣", "片", "颗", "粒", "块",
  "条", "把", "撮", "滴", "朵", "张", "支", "棵", "头", "罐", "包", "盒", "袋", "瓶", "碗",
];

const englishPattern = `(?:${ENGLISH.join("|")})(?![A-Za-z])`;
const chinesePattern = CHINESE.join("|");

export type Unit = { start: number; end: number };

export function matchUnit(s: string, at: number): Unit | null {
  const english = new RegExp(englishPattern, "iy");
  english.lastIndex = at;
  const e = english.exec(s);
  // The period of "tsp." is consumed but is not part of the unit.
  if (e) return { start: at, end: at + e[0].length };
  const chinese = new RegExp(chinesePattern, "y");
  chinese.lastIndex = at;
  const c = chinese.exec(s);
  return c ? { start: at, end: at + c[0].length } : null;
}

/** A container's parenthesised size, "1 can (14 oz)", describes one item and never scales. */
export const isContainer = (unit: string) =>
  /^(?:cans?|tins?|jars?|packages?|packets?|bags?|bottles?|box(?:es)?|罐|包|盒|袋|瓶)$/i.test(unit);
