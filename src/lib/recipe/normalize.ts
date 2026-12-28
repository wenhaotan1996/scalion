/**
 * Maps full-width characters to ASCII for matching only. Every character maps to
 * exactly one character, so positions found in the result also apply to the input.
 */
export function normalize(text: string): string {
  return text
    .replace(/[\uFF01-\uFF5E]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/\u3000/g, " ")
    .replace(/\u2044/g, "/");
}
