/** Checks data that comes from outside the app, such as browser storage. */

import type { Recipe, Row } from "./types";

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isString = (value: unknown) => typeof value === "string";

const isAmount = (value: unknown) =>
  typeof value === "number" && Number.isFinite(value) && value > 0;

const optional = (value: unknown, check: (value: unknown) => boolean) =>
  value === undefined || check(value);

export function isRow(value: unknown): value is Row {
  if (!isObject(value)) return false;
  if (value.kind === "heading") return isString(value.text);
  const also = value.alsoAmount;
  return (
    value.kind === "ingredient" &&
    isString(value.name) &&
    isString(value.unit) &&
    isString(value.source) &&
    (value.amount === null || isAmount(value.amount)) &&
    optional(value.amountMax, isAmount) &&
    optional(value.amountText, isString) &&
    (also === undefined ||
      (isObject(also) && isAmount(also.amount) && isString(also.unit) && optional(also.text, isString)))
  );
}

export function isRecipe(value: unknown): value is Recipe {
  return (
    isObject(value) &&
    isString(value.id) &&
    isString(value.title) &&
    isString(value.notes) &&
    isString(value.updatedAt) &&
    Array.isArray(value.rows) &&
    value.rows.every(isRow)
  );
}
