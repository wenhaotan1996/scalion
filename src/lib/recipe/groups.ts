import type { Ingredient, Row } from "./types";

export type Group = { heading?: string; items: Ingredient[] };

/** Splits rows at each heading. Ingredients before the first heading have none. */
export function groupRows(rows: Row[]): Group[] {
  const groups: Group[] = [];
  for (const row of rows) {
    if (row.kind === "heading") {
      groups.push({ heading: row.text, items: [] });
    } else {
      if (!groups.length) groups.push({ items: [] });
      groups.at(-1)!.items.push(row);
    }
  }
  return groups;
}
