/**
 * Scaling and display rounding. One factor scales the whole recipe and is always
 * applied to the original amounts, so rounding never accumulates.
 */

import { normalize } from "./normalize";
import { matchQuantity } from "./numbers";
import type { Ingredient, Row } from "./types";

export const isOriginal = (factor: number) => Math.abs(factor - 1) < 1e-9;

function trimmed(value: number, decimals: number): string {
  let text = value.toFixed(decimals);
  // A non-zero amount never shows as 0.
  if (value > 0 && Number(text) === 0) text = value.toPrecision(1);
  return text.includes(".") ? text.replace(/\.?0+$/, "") : text;
}

/** 100 or more: no decimals. 1 to under 100: one. Under 1: two. */
export const formatAmount = (value: number) =>
  trimmed(value, value >= 100 ? 0 : value >= 1 ? 1 : 2);

export const formatFactor = (factor: number) => trimmed(factor, 2);

/** The amount or range to show, or "" for a line that does not scale. */
export function scaledAmount(row: Ingredient, factor: number): string {
  if (row.amount === null) return "";
  if (isOriginal(factor) && row.amountText !== undefined) return row.amountText;
  const low = formatAmount(row.amount * factor);
  return row.amountMax === undefined ? low : `${low}–${formatAmount(row.amountMax * factor)}`;
}

/** The equivalent amount, such as "250 g", or "" when there is none. */
export function scaledAlsoAmount(row: Ingredient, factor: number): string {
  const also = row.alsoAmount;
  if (!also) return "";
  const amount =
    isOriginal(factor) && also.text !== undefined ? also.text : formatAmount(also.amount * factor);
  return `${amount} ${also.unit}`;
}

/** Drops floating-point noise, so 0.1 × 3 is stored as 0.3. */
const multiplied = (value: number, factor: number) => Number((value * factor).toPrecision(12));

/**
 * The rows with their scaled amounts as the new originals. The numbers keep their
 * precision; at 1x each line shows the same rounded text it showed when scaled.
 */
export function scaleRows(rows: Row[], factor: number): Row[] {
  if (isOriginal(factor)) return rows;
  return rows.map((row) => {
    if (row.kind === "heading" || row.amount === null) return row;
    const { amountMax, alsoAmount } = row;
    return {
      ...row,
      amount: multiplied(row.amount, factor),
      amountText: scaledAmount(row, factor),
      ...(amountMax !== undefined && { amountMax: multiplied(amountMax, factor) }),
      ...(alsoAmount && {
        alsoAmount: {
          amount: multiplied(alsoAmount.amount, factor),
          unit: alsoAmount.unit,
          text: formatAmount(alsoAmount.amount * factor),
        },
      }),
    };
  });
}

/**
 * Reads what someone typed into an amount or factor field: "300", "1.5", "1/2",
 * "1 1/2". Returns null for empty, zero, negative or non-numeric entries.
 */
export function parseAmountInput(text: string): number | null {
  const input = normalize(text)
    .trim()
    .replace(/\.$/, "")
    .replace(/^0+(?=\d)/, "");
  const quantity = matchQuantity(input, 0);
  if (!quantity || quantity.end !== input.length || quantity.max !== undefined) return null;
  return quantity.value;
}
