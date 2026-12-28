/**
 * Rule-based parser: one ingredient or group heading per line, English, Chinese or
 * both. A line it cannot read is kept whole with a null amount.
 *
 * Matching runs on a normalized copy of the line; names and written amounts are
 * sliced from the original at the same positions.
 */

import { normalize } from "./normalize";
import { isChineseNumeral, matchQuantity, type Quantity } from "./numbers";
import type { Ingredient, Row } from "./types";
import { isContainer, matchUnit } from "./units";

type Line = { raw: string; norm: string };

const cut = (line: Line, from: number, to = line.raw.length): Line => ({
  raw: line.raw.slice(from, to),
  norm: line.norm.slice(from, to),
});

type Measure = {
  quantity: Quantity;
  unit: string;
  amount: number;
  amountText?: string;
  /** Parenthesised package size between the count and the unit: "1 (14 oz) can". */
  size: string;
  end: number;
};

const skipSpaces = (s: string, at: number) => at + /^\s*/.exec(s.slice(at))![0].length;

/** Position after the ")" closing the "(" at `at`, or null. */
function closingParen(s: string, at: number): number | null {
  const close = s.indexOf(")", at);
  return s[at] === "(" && close >= 0 ? close + 1 : null;
}

/** An amount and its unit, starting exactly at `at`. */
function matchMeasure(line: Line, at: number): Measure | null {
  const { raw, norm } = line;
  const quantity = matchQuantity(norm, at);
  if (!quantity) return null;

  let pos = skipSpaces(norm, quantity.end);
  let size = "";
  const afterSize = closingParen(norm, pos);
  if (afterSize !== null) {
    size = raw.slice(pos, afterSize);
    pos = skipSpaces(norm, afterSize);
  }

  const match = matchUnit(norm, pos);
  let unit = "";
  let end = quantity.end;
  let amount = quantity.value;
  let amountText: string | undefined = raw.slice(quantity.start, quantity.end);

  if (match) {
    unit = raw.slice(match.start, match.end);
    end = match.end;
    if (norm[end] === ".") end += 1;
    // 一个半 is one and a half; 半熟 is "soft-boiled".
    if (norm[end] === "半" && norm[end + 1] !== "熟") {
      amount += 0.5;
      amountText = undefined;
      end += 1;
    }
  } else {
    const rest = norm.slice(quantity.end);
    // Chinese numerals need a unit (五香粉), and these are names: 2%, 5-spice, 7up, 3号.
    if (quantity.chinese || /^(?:%|-[A-Za-z]|号|级)/.test(rest)) return null;
    if (/^[A-Za-z]/.test(rest) && !/^[x×](?![A-Za-z])/.test(rest)) return null;
    if (size) end = afterSize!;
  }
  return { quantity, unit, amount, amountText, size, end };
}

/** True when a second amount follows directly, as in "1 lb 4 oz" or "1 cup + 2 tbsp". */
function isCompound(line: Line, end: number): boolean {
  const glue = /^\s*(?:\+|and(?![A-Za-z])|加|又)?\s*/.exec(line.norm.slice(end))!;
  const next = matchMeasure(line, end + glue[0].length);
  return !!next && next.unit !== "";
}

/** True when the text holds an amount with a unit outside parentheses. */
function containsMeasure(line: Line): boolean {
  let depth = 0;
  for (let i = 0; i < line.norm.length; i++) {
    const c = line.norm[i]!;
    if (c === "(") depth++;
    else if (c === ")") depth--;
    else if (depth === 0 && canStartQuantity(line.norm, i) && matchMeasure(line, i)?.unit) return true;
  }
  return false;
}

function canStartQuantity(s: string, i: number): boolean {
  const c = s[i]!;
  const previous = s[i - 1] ?? "";
  if (/[\d.½⅓⅔¼¾⅕⅖⅗⅘⅙⅚⅛⅜⅝⅞]/.test(c)) {
    // Not from the middle of "150", "1.5", "1/2" or "1,000". "面粉,200克" is fine.
    return !/[\d/]/.test(previous) && !/\d[.,]$/.test(s.slice(0, i));
  }
  return isChineseNumeral(c) && !isChineseNumeral(previous);
}

type Also = NonNullable<Ingredient["alsoAmount"]>;

/**
 * Reads an equivalent amount at `at`: "(250 g)" holding exactly one amount with a
 * unit, or "/9oz".
 */
function matchAlso(line: Line, at: number): { also: Also; end: number } | null {
  const open = skipSpaces(line.norm, at);
  if (line.norm[open] === "/") {
    const measure = matchMeasure(line, skipSpaces(line.norm, open + 1));
    if (!measure?.unit || measure.size || measure.quantity.max !== undefined) return null;
    const { amount, unit, amountText, end } = measure;
    return { also: { amount, unit, text: amountText }, end };
  }
  const end = closingParen(line.norm, open);
  if (end === null) return null;
  const inner = cut(line, open + 1, end - 1);
  const start = /^\s*(?:about\s+|approx\.?\s+|~|≈|约|大约)?\s*/i.exec(inner.norm)![0].length;
  const measure = matchMeasure(inner, start);
  if (!measure?.unit || measure.size || measure.quantity.max !== undefined) return null;
  if (inner.norm.slice(measure.end).trim()) return null;
  return { also: { amount: measure.amount, unit: measure.unit, text: measure.amountText }, end };
}

const SEPARATORS = /^[\s:：\-–—,，.。、…·=]+|[\s:：\-–—,，.。、…·=]+$/g;

function cleanName(text: string): string {
  return text
    .replace(SEPARATORS, "")
    .replace(/^of\s+/i, "")
    .replace(/(?:\s+[x×*]|[×*])$/i, "") // "eggs x2"
    .replace(/^[x×]\s+/i, "") // "2 x eggs"
    .replace(/(?:\s+(?:about|approx\.?)|大约|约)$/i, "")
    .replace(SEPARATORS, "");
}

function build(source: string, name: string, measure: Measure, also?: Also): Ingredient {
  const { quantity, unit, amount, amountText } = measure;
  return {
    kind: "ingredient",
    name,
    amount,
    ...(quantity.max !== undefined && { amountMax: quantity.max }),
    unit,
    ...(also && { alsoAmount: also }),
    ...(amountText !== undefined && { amountText }),
    source,
  };
}

const unscaled = (source: string, name: string): Ingredient => ({
  kind: "ingredient",
  name,
  amount: null,
  unit: "",
  source,
});

/** "200 g flour", "2 eggs", "两个鸡蛋". Returns "compound" for lines like "1 lb 4 oz flour". */
function leadingAmount(line: Line, source: string): Ingredient | "compound" | null {
  const approx = /^(?:about\s+|approx\.?\s+|~|≈|大约|约)/i.exec(line.norm);
  let measure = matchMeasure(line, approx?.[0].length ?? 0);
  if (!measure) return null;
  if (isCompound(line, measure.end)) return "compound";

  let also: Also | undefined;
  let nameStart = measure.end;
  if (measure.unit && !isContainer(measure.unit)) {
    const found = matchAlso(line, nameStart);
    if (found) ({ also, end: nameStart } = found);
  }

  let name = cleanName(line.raw.slice(nameStart));
  if (!name && !measure.size && /^(?:cloves?|slices?|sticks?|pieces?)$/i.test(measure.unit)) {
    // "2 cloves" on its own names the ingredient.
    name = measure.unit;
    measure = { ...measure, unit: "" };
  }
  if (measure.size) name = `${name} ${measure.size}`.trim();

  // "2 cups flour (250 g)"
  const tail = /\([^()]*\)\s*$/.exec(normalize(name));
  if (!also && tail && measure.unit && !isContainer(measure.unit)) {
    const found = matchAlso({ raw: name, norm: normalize(name) }, tail.index);
    if (found) {
      also = found.also;
      name = cleanName(name.slice(0, tail.index));
    }
  }
  return build(source, name, measure, also);
}

/** "flour 200g", "Flour: 200 g, sifted", "鸡蛋两个". */
function trailingAmount(line: Line, source: string): Ingredient | "compound" | null {
  const { raw, norm } = line;
  let depth = 0;
  for (let i = 1; i < norm.length; i++) {
    if (norm[i - 1] === "(") depth++;
    if (norm[i - 1] === ")") depth--;
    if (depth > 0 || !canStartQuantity(norm, i)) continue;

    const measure = matchMeasure(line, i);
    if (!measure || measure.size) continue;

    let end = measure.end;
    let also: Also | undefined;
    if (measure.unit && !isContainer(measure.unit)) {
      const found = matchAlso(line, end);
      if (found) ({ also, end } = found);
    }

    // "200ml左右" is "about 200 ml".
    end += /^\s*左右/.exec(norm.slice(end))?.[0].length ?? 0;
    const rest = norm.slice(end);
    // A Chinese preparation note may follow a space: "鸡蛋 2个 打散".
    const spacedNote = /^[\u4e00-\u9fff]/.test(measure.unit) && /^\s+[\u4e00-\u9fff]/.test(rest);
    if (measure.unit) {
      if (isCompound(line, measure.end)) return "compound";
      if (!spacedNote && !/^\s*(?:$|[,;(、。])/.test(rest)) continue;
      if (containsMeasure(cut(line, end))) return "compound";
    } else {
      // A bare number counts only at the very end, apart from the word before it.
      if (rest.trim() || /(?:[A-WYZa-wyz]|\S[xX])$/.test(norm.slice(0, i))) continue;
    }

    const before = cleanName(raw.slice(0, i));
    if (!before) continue;
    // Two ingredients on one line cannot be scaled as one.
    if (containsMeasure({ raw: before, norm: normalize(before) })) return "compound";

    const note = raw.slice(end).trim().replace(/[。.]$/, "");
    // Full-width "（" carries its own spacing.
    const name = note.startsWith("(") || spacedNote ? `${before} ${note}` : before + note;
    return build(source, name, measure, also);
  }
  return null;
}

/** "面粉（200克）": the only amount is in parentheses at the end. */
function bracketedAmount(line: Line, source: string): Ingredient | null {
  const tail = /\([^()]*\)\s*$/.exec(line.norm);
  if (!tail) return null;
  const found = matchAlso(line, tail.index);
  const name = cleanName(line.raw.slice(0, tail.index));
  if (!found || !name) return null;
  const { amount, unit, text } = found.also;
  return { kind: "ingredient", name, amount, unit, ...(text !== undefined && { amountText: text }), source };
}

function readAmount(line: Line, source: string): Ingredient | null {
  let result = leadingAmount(line, source);
  result ??= trailingAmount(line, source);
  if (result === "compound") return null;
  return result ?? bracketedAmount(line, source);
}

/** List markers: "- ", "• ", "1. ", "2) ", "3、". */
const BULLET = /^(?:[-*•·▪◦‣□▢☐●○]+\s*|\d{1,2}(?:[.)]\s+|、\s*))/;

/** Parses one line. Returns null for a blank line. */
export function parseLine(text: string): Row | null {
  const source = text.trim();
  if (!source) return null;
  const whole: Line = { raw: source, norm: normalize(source) };
  const line = cut(whole, BULLET.exec(whole.norm)?.[0].length ?? 0);
  if (!line.raw.trim()) return unscaled(source, source);

  if (line.norm.endsWith(":")) {
    const body = cut(line, 0, line.raw.length - 1);
    const read = readAmount(body, source);
    return read?.unit ? read : { kind: "heading", text: body.raw.trim() };
  }
  return readAmount(line, source) ?? unscaled(source, line.raw.trim());
}

export function parseRecipeText(text: string): Row[] {
  return text.split(/\r\n|\r|\n/).flatMap((line) => parseLine(line) ?? []);
}
