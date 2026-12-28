/**
 * A share link carries a whole recipe in one URL parameter: compact JSON,
 * compressed, then URL-safe base64. It holds original amounts only.
 *
 * Link data is untrusted: decoding checks its size and every field.
 */

import type { Recipe, Row } from "../recipe/types";
import { isRow } from "../recipe/validate";

export type SharedRecipe = Pick<Recipe, "title" | "notes" | "rows">;

/** Above this, hosts and chat apps may refuse or cut off the link. */
export const MAX_LINK_LENGTH = 8000;

/** Stored in every link, so later versions can still read old ones. */
const VERSION = 1;
const MAX_DATA_LENGTH = 100_000;
/** Stops a tiny link from inflating into something huge. */
const MAX_JSON_BYTES = 500_000;

type Extras = { m?: number; t?: string; a?: [number, string, string?] };

/** A heading is a string. An ingredient is [name, amount?, unit?, extras?]. */
type Packed = string | [string] | [string, number, string, Extras?];

function pack(row: Row): Packed {
  if (row.kind === "heading") return row.text;
  if (row.amount === null) return [row.name];
  const { amountMax, amountText, alsoAmount } = row;
  const extras: Extras = {
    ...(amountMax !== undefined && { m: amountMax }),
    ...(amountText !== undefined && { t: amountText }),
    ...(alsoAmount && {
      a:
        alsoAmount.text === undefined
          ? [alsoAmount.amount, alsoAmount.unit]
          : [alsoAmount.amount, alsoAmount.unit, alsoAmount.text],
    }),
  };
  return Object.keys(extras).length
    ? [row.name, row.amount, row.unit, extras]
    : [row.name, row.amount, row.unit];
}

function unpack(packed: unknown): Row | null {
  if (typeof packed === "string") return { kind: "heading", text: packed };
  if (!Array.isArray(packed) || ![1, 3, 4].includes(packed.length)) return null;

  const [name, amount = null, unit = "", extras = {}] = packed;
  if (typeof extras !== "object" || extras === null) return null;
  const { m, t, a } = extras as Extras;
  if (a !== undefined && !Array.isArray(a)) return null;

  const row = {
    kind: "ingredient",
    name,
    amount,
    unit,
    ...(m !== undefined && { amountMax: m }),
    ...(t !== undefined && { amountText: t }),
    ...(a && { alsoAmount: { amount: a[0], unit: a[1], ...(a[2] !== undefined && { text: a[2] }) } }),
    source: name,
  };
  return isRow(row) ? row : null;
}

/** What a link holds. Two recipes with the same value are the same recipe. */
export const linkContent = ({ title, notes, rows }: SharedRecipe) =>
  JSON.stringify([VERSION, title.trim(), notes, rows.map(pack)]);

/** False in browsers too old to compress or decompress. */
export const linksSupported = () =>
  typeof CompressionStream !== "undefined" && typeof DecompressionStream !== "undefined";

async function transform(
  input: Uint8Array<ArrayBuffer>,
  stream: CompressionStream | DecompressionStream,
  limit = Infinity,
): Promise<Uint8Array> {
  const reader = new Blob([input]).stream().pipeThrough(stream).getReader();
  const chunks: Uint8Array<ArrayBuffer>[] = [];
  let length = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > limit) {
      await reader.cancel();
      throw new Error("Link data is too large");
    }
    chunks.push(new Uint8Array(value));
  }
  return new Uint8Array(await new Blob(chunks).arrayBuffer());
}

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
  const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(binary, (character) => character.charCodeAt(0));
}

export async function encodeRecipe(recipe: SharedRecipe): Promise<string> {
  const json = new TextEncoder().encode(linkContent(recipe));
  return toBase64Url(await transform(json, new CompressionStream("deflate-raw")));
}

/** Returns null for a link that is broken, cut off, too large or not a recipe. */
export async function decodeRecipe(data: string): Promise<SharedRecipe | null> {
  if (data.length > MAX_DATA_LENGTH || !/^[A-Za-z0-9_-]+$/.test(data)) return null;
  try {
    const bytes = await transform(
      fromBase64Url(data),
      new DecompressionStream("deflate-raw"),
      MAX_JSON_BYTES,
    );
    const file: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes));
    if (!Array.isArray(file) || file.length !== 4) return null;

    const [version, title, notes, packed] = file;
    if (version !== VERSION || typeof title !== "string" || !title.trim()) return null;
    if (typeof notes !== "string" || !Array.isArray(packed)) return null;

    const rows = packed.map(unpack);
    if (rows.some((row) => row === null)) return null;
    return { title, notes, rows: rows as Row[] };
  } catch {
    return null;
  }
}
