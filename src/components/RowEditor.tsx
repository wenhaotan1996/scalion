"use client";

import { useI18n } from "./LanguageProvider";
import { parseAmountField, type DraftRow } from "@/lib/recipe/draft";
import { buttons, field } from "./styles";

type Props = {
  row: DraftRow;
  onChange: (row: DraftRow) => void;
  onRemove: () => void;
  /** Adds an ingredient at the end of this heading's group. */
  onAddToGroup: () => void;
};

export function RowEditor({ row, onChange, onRemove, onAddToGroup }: Props) {
  const { messages } = useI18n();
  const remove = (label: string) => (
    <button
      type="button"
      className={buttons.ghost}
      aria-label={`${messages.remove} ${label}`.trim()}
      onClick={onRemove}
    >
      {messages.remove}
    </button>
  );

  if (row.kind === "heading") {
    return (
      <li className="border-t border-line-strong pt-4 first:border-t-0 first:pt-0">
        <div className="flex gap-2">
          <input
            value={row.text}
            onChange={(event) => onChange({ ...row, text: event.target.value })}
            placeholder={messages.rowHeading}
            aria-label={messages.rowHeading}
            className={`${field} font-bold!`}
          />
          {remove(row.text)}
        </div>
        <button type="button" className={`${buttons.ghost} -ml-3 text-sm`} onClick={onAddToGroup}>
          {messages.addToGroup}
        </button>
      </li>
    );
  }

  const badAmount = parseAmountField(row.amount) === null;
  const also = row.original?.alsoAmount;
  const badAlso = parseAmountField(row.alsoAmount) === null || row.alsoAmount.includes("-");

  const input = (
    key: "name" | "amount" | "unit" | "alsoAmount" | "alsoUnit",
    label: string,
    invalid = false,
  ) => (
    <input
      value={row[key]}
      onChange={(event) => onChange({ ...row, [key]: event.target.value })}
      placeholder={label}
      aria-label={label}
      aria-invalid={invalid}
      autoComplete="off"
      className={field}
    />
  );

  return (
    <li className="grid grid-cols-[1fr_1fr_auto] gap-2 border-t border-line pt-3 first:border-t-0 first:pt-0">
      <div className="col-span-3">{input("name", messages.rowName)}</div>
      {input("amount", messages.rowAmount, badAmount)}
      {input("unit", messages.rowUnit)}
      {remove(row.name)}
      {also && (
        <>
          <p className="col-span-3 text-[13px] text-ink-muted">{messages.rowAlso}</p>
          {input("alsoAmount", messages.rowAlsoAmount, badAlso)}
          {input("alsoUnit", messages.rowAlsoUnit)}
        </>
      )}
      {(badAmount || (also && badAlso)) && (
        <p className="col-span-3 text-sm text-danger">{messages.amountError}</p>
      )}
    </li>
  );
}
