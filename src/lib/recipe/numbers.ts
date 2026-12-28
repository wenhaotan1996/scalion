/** Reads quantities: digits, fractions, ranges and Chinese numerals. Input must be normalized. */

export type Quantity = {
  value: number;
  max?: number;
  start: number;
  end: number;
  /** Written in Chinese numerals, which only count as an amount before a unit. */
  chinese: boolean;
};

const VULGAR: Record<string, number> = {
  "½": 1 / 2, "⅓": 1 / 3, "⅔": 2 / 3, "¼": 1 / 4, "¾": 3 / 4,
  "⅕": 1 / 5, "⅖": 2 / 5, "⅗": 3 / 5, "⅘": 4 / 5, "⅙": 1 / 6, "⅚": 5 / 6,
  "⅛": 1 / 8, "⅜": 3 / 8, "⅝": 5 / 8, "⅞": 7 / 8,
};
const V = `[${Object.keys(VULGAR).join("")}]`;

const CN_DIGITS: Record<string, number> = {
  零: 0, 一: 1, 二: 2, 两: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9,
};
const CN_PLACES: Record<string, number> = { 十: 10, 百: 100, 千: 1000 };
// 两 starts a number (两百) but never continues one, so 二两 reads as "2" then the unit 两.
const CN_INT = "(?:两(?:[百千][零一二三四五六七八九十百]*)?|[零一二三四五六七八九十百千]+)";

/** True when the character can be part of a Chinese numeral. */
export const isChineseNumeral = (c: string) => /[零一二三四五六七八九十百千两半]/.test(c);

function chineseInt(text: string): number | null {
  if (text === "两") return 2;
  let total = 0;
  let digit: number | null = null;
  for (const c of text) {
    const place = CN_PLACES[c];
    if (place === undefined) {
      if (digit !== null && digit !== 0) return null; // 三四 is "three or four", not a number
      digit = CN_DIGITS[c] ?? null;
    } else {
      // Only 十 may lead: 十二 is 12, while 千张 and 百叶 are foods.
      if (!digit && !(c === "十" && total === 0)) return null;
      total += (digit || 1) * place;
      digit = null;
    }
  }
  return total + (digit ?? 0);
}

function sticky(pattern: string, text: string, at: number): RegExpExecArray | null {
  const re = new RegExp(pattern, "y");
  re.lastIndex = at;
  return re.exec(text);
}

type Single = { value: number; end: number; chinese: boolean; wholeNumber: boolean; fraction: boolean };

function single(s: string, at: number): Single | null {
  const done = (value: number, m: RegExpExecArray, extra: Partial<Single> = {}): Single | null =>
    Number.isFinite(value) && value > 0
      ? { value, end: at + m[0].length, chinese: false, wholeNumber: false, fraction: false, ...extra }
      : null;

  // "00 flour" is a flour grade, not an amount.
  if (sticky("0\\d", s, at)) return null;

  let m = sticky(`(\\d+)(?:\\s+|\\s+and\\s+)(\\d+)/(\\d+)`, s, at); // 1 1/2
  if (m) return done(Number(m[1]) + Number(m[2]) / Number(m[3]), m);
  m = sticky(`(\\d+)\\s*(${V})`, s, at); // 1½
  if (m) return done(Number(m[1]) + VULGAR[m[2]!]!, m);
  m = sticky(`(\\d+)/(\\d+)`, s, at); // 1/2
  if (m) return done(Number(m[1]) / Number(m[2]), m, { fraction: true });
  m = sticky(`\\d{1,3}(?:,\\d{3})+(?:\\.\\d+)?`, s, at); // 1,000
  if (m) return done(Number(m[0].replace(/,/g, "")), m);
  m = sticky(`\\d+(?:\\.\\d+)?|\\.\\d+`, s, at);
  if (m) return done(Number(m[0]), m, { wholeNumber: /^\d+$/.test(m[0]) });
  m = sticky(V, s, at);
  if (m) return done(VULGAR[m[0]]!, m, { fraction: true });

  // Chinese: (X又)Y分之Z, then 半, then whole numbers.
  m = sticky(`(?:(${CN_INT})又)?(${CN_INT})分之(${CN_INT})`, s, at);
  if (m) {
    const whole = m[1] ? chineseInt(m[1]) : 0;
    const denominator = chineseInt(m[2]!);
    const numerator = chineseInt(m[3]!);
    if (whole === null || !denominator || numerator === null) return null;
    return done(whole + numerator / denominator, m, { chinese: true });
  }
  m = sticky("半", s, at);
  if (m) return done(0.5, m, { chinese: true });
  m = sticky(CN_INT, s, at);
  if (m) {
    const value = chineseInt(m[0]);
    return value === null ? null : done(value, m, { chinese: true });
  }
  return null;
}

export function matchQuantity(s: string, at: number): Quantity | null {
  const first = single(s, at);
  if (!first) return null;
  const base = { value: first.value, start: at, end: first.end, chinese: first.chinese };

  const separator = sticky("\\s*(?:-|–|—|~|〜|to(?![A-Za-z])|至|到)\\s*", s, first.end);
  if (!separator) return base;
  const second = single(s, first.end + separator[0].length);
  if (!second) return base;

  // "1-1/2" means one and a half.
  if (separator[0] === "-" && first.wholeNumber && second.fraction && second.value < 1) {
    return { ...base, value: first.value + second.value, end: second.end };
  }
  if (second.value <= first.value) return null;
  return { ...base, max: second.value, end: second.end };
}
