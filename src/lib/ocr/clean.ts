/**
 * Tidies recognized text before it is shown for checking. It only changes things
 * that cannot have been meant; other misreadings are left for the user to see.
 */

/** Chinese characters and the full-width punctuation written between them. */
const CJK = "[\\u3000-\\u303f\\u3400-\\u9fff\\uff00-\\uffef]";

/** A space between two of them. Chinese is written without it; OCR adds it. */
const CJK_GAP = new RegExp(`(?<=${CJK}) +(?=${CJK})`, "g");

/** "11/2" is 1 1/2 with its space lost: recipes do not write 11 halves. */
const JOINED_FRACTION = /(?<![\d./])([1-9])([1-9])\/([2348])(?![\d/])/g;

/** The letter o read for a zero, as in "18o ml" or "3og". */
const LETTER_ZERO = /(?<=\d)[oO]+(?=\d|\s?(?:g|kg|ml)(?![a-z]))/g;

function repair(line: string): string {
  return line
    .replace(JOINED_FRACTION, (all, whole, top, bottom) =>
      Number(top) < Number(bottom) ? `${whole} ${top}/${bottom}` : all,
    )
    .replace(LETTER_ZERO, (letters) => "0".repeat(letters.length));
}

export function cleanRecognizedText(text: string): string {
  return (
    text
      .split(/\r\n|\r|\n/)
      .map((line) => repair(line.replace(/\s+/g, " ").trim().replace(CJK_GAP, "")))
      // Borders, rules and specks come out as lines of punctuation.
      .filter((line) => /[\p{L}\p{N}]/u.test(line))
      .join("\n")
  );
}
