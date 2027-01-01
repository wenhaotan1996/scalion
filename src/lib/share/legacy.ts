/**
 * Links from the previous version of the app: `/recipe?ingredients=` followed by
 * plain JSON, `[{"name":"面粉","quantity":150,"unit":"克"}]`. They are only read,
 * never made.
 *
 * Link data is untrusted: every field is checked.
 */

import type { Row } from "../recipe/types";
import { isRow } from "../recipe/validate";
import type { SharedRecipe } from "./codec";

const MAX_DATA_LENGTH = 100_000;
const TITLE_NAMES = 3;

/** Shows 2.25 as 2.25 at 1x, without the long tail of a calculated 0.30000000000000004. */
function written(quantity: unknown): { amountText?: string } {
  const rounded = typeof quantity === "number" ? Number(quantity.toFixed(2)) : 0;
  return rounded > 0 ? { amountText: String(rounded) } : {};
}

function toRow(item: unknown): Row | null {
  if (typeof item !== "object" || item === null) return null;
  const { name, quantity, unit } = item as Record<string, unknown>;
  if (typeof name !== "string" || !name.trim()) return null;
  if (typeof (unit ?? "") !== "string") return null;

  const label = name.trim();
  const measure = ((unit ?? "") as string).trim();
  // Without an amount the line shows as its name alone, so keep the unit in it.
  const row =
    (quantity ?? 0) === 0
      ? { name: [label, measure].filter(Boolean).join(" "), amount: null, unit: "" }
      : { name: label, amount: quantity, unit: measure, ...written(quantity) };
  const ingredient = { kind: "ingredient", ...row, source: label };
  return isRow(ingredient) ? ingredient : null;
}

/** Old links have no title, and a recipe needs one: "面粉、盐、水". */
function titleFrom(rows: Row[]): string {
  const names = rows.map((row) => (row.kind === "heading" ? row.text : row.name));
  const chinese = /\p{Script=Han}/u.test(names.join(""));
  const title = names.slice(0, TITLE_NAMES).join(chinese ? "、" : ", ");
  return names.length > TITLE_NAMES ? `${title}…` : title;
}

/** Takes the URL-decoded parameter. Returns null when it is not a list of ingredients. */
export function decodeLegacyRecipe(data: string): SharedRecipe | null {
  if (data.length > MAX_DATA_LENGTH) return null;
  try {
    const items: unknown = JSON.parse(data);
    if (!Array.isArray(items) || items.length === 0) return null;
    const rows = items.map(toRow).filter((row) => row !== null);
    if (rows.length !== items.length) return null;
    return { title: titleFrom(rows), notes: "", rows };
  } catch {
    return null;
  }
}
