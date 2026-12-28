export type Heading = { kind: "heading"; text: string };

export type Ingredient = {
  kind: "ingredient";
  name: string;
  /** null means the line does not scale. */
  amount: number | null;
  /** Upper end of a range such as "2-3". */
  amountMax?: number;
  /** Unit as written, or "" for a plain count. */
  unit: string;
  /** A second, equivalent amount that scales too, such as "(250 g)". */
  alsoAmount?: { amount: number; unit: string; text?: string };
  /** The amount as written ("1/2", "两"), for display at 1x. */
  amountText?: string;
  /** The line as pasted. */
  source: string;
};

export type Row = Heading | Ingredient;

/** Always holds original amounts; the scale factor is never stored. */
export type Recipe = {
  id: string;
  title: string;
  notes: string;
  rows: Row[];
  updatedAt: string;
};
