/**
 * Turns rows into editable text fields and back. A row nobody touched comes back
 * exactly as it was, so nothing is lost by opening the editor.
 */

import { normalize } from "./normalize";
import { matchQuantity } from "./numbers";
import type { Ingredient, Row } from "./types";

export type HeadingDraft = { key: number; kind: "heading"; text: string };

export type IngredientDraft = {
  key: number;
  kind: "ingredient";
  name: string;
  /** "200", "1/2", "2-3", or "" for a line that does not scale. */
  amount: string;
  unit: string;
  alsoAmount: string;
  alsoUnit: string;
  original?: Ingredient;
};

export type DraftRow = HeadingDraft | IngredientDraft;

type Amount = { amount: number | null; amountMax?: number };

/** Returns null when the text is neither empty, a number nor a range. */
export function parseAmountField(text: string): Amount | null {
  const input = normalize(text).trim();
  if (!input) return { amount: null };
  const quantity = matchQuantity(input, 0);
  if (!quantity || quantity.end !== input.length) return null;
  return {
    amount: quantity.value,
    ...(quantity.max !== undefined && { amountMax: quantity.max }),
  };
}

function fields(row: Ingredient) {
  const range = row.amountMax === undefined ? "" : `-${row.amountMax}`;
  return {
    name: row.name,
    amount: row.amount === null ? "" : (row.amountText ?? `${row.amount}${range}`),
    unit: row.unit,
    alsoAmount: row.alsoAmount ? (row.alsoAmount.text ?? String(row.alsoAmount.amount)) : "",
    alsoUnit: row.alsoAmount?.unit ?? "",
  };
}

export function toDraft(row: Row, key: number): DraftRow {
  return row.kind === "heading"
    ? { key, kind: "heading", text: row.text }
    : { key, kind: "ingredient", ...fields(row), original: row };
}

export const newIngredient = (key: number): IngredientDraft => ({
  key,
  kind: "ingredient",
  name: "",
  amount: "",
  unit: "",
  alsoAmount: "",
  alsoUnit: "",
});

/** The row to save, null for a blank row to drop, or "invalid" for a bad amount. */
export function fromDraft(draft: DraftRow): Row | null | "invalid" {
  if (draft.kind === "heading") {
    const text = draft.text.trim();
    return text ? { kind: "heading", text } : null;
  }

  const { original } = draft;
  if (original) {
    const before = fields(original);
    const same = (Object.keys(before) as (keyof typeof before)[]).every(
      (key) => before[key] === draft[key],
    );
    if (same) return original;
  }

  const name = draft.name.trim();
  const amountText = draft.amount.trim();
  const parsed = parseAmountField(amountText);
  if (!parsed) return "invalid";

  if (parsed.amount === null) {
    // Without an amount the line shows as its name alone, so keep the unit in it.
    const text = [name, draft.unit.trim()].filter(Boolean).join(" ");
    return text
      ? { kind: "ingredient", name: text, amount: null, unit: "", source: original?.source ?? text }
      : null;
  }

  const also = parseAmountField(draft.alsoAmount);
  if (!also || also.amountMax !== undefined) return "invalid";

  return {
    kind: "ingredient",
    name,
    ...parsed,
    unit: draft.unit.trim(),
    ...(also.amount !== null && {
      alsoAmount: { amount: also.amount, unit: draft.alsoUnit.trim(), text: draft.alsoAmount.trim() },
    }),
    amountText,
    source: original?.source ?? name,
  };
}
