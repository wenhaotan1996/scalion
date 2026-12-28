"use client";

import { useI18n } from "./LanguageProvider";
import { isOriginal, scaledAlsoAmount, scaledAmount } from "@/lib/recipe/scale";
import type { Ingredient } from "@/lib/recipe/types";
import { AmountInput } from "./AmountInput";

type Props = {
  row: Ingredient;
  factor: number;
  onFactorChange: (factor: number) => void;
};

export function IngredientRow({ row, factor, onFactorChange }: Props) {
  const { messages } = useI18n();
  const { amount } = row;
  const scaled = !isOriginal(factor);
  const shown = scaledAmount(row, factor);
  const also = scaledAlsoAmount(row, factor);

  return (
    <li className="flex min-h-15 items-center justify-between gap-3 border-t border-line py-2 first:border-t-0">
      <div className="min-w-0 wrap-anywhere">
        {row.name}
        {also && (
          <span className={`block text-sm ${scaled ? "text-primary" : "text-ink-muted"}`}>
            {also}
          </span>
        )}
      </div>

      {amount === null ? (
        <span className="shrink-0 rounded-full bg-well px-3 py-0.5 text-[13px] text-ink-muted">
          {messages.notScaled}
        </span>
      ) : (
        <div className="flex shrink-0 items-center gap-2">
          {row.amountMax === undefined ? (
            <AmountInput
              value={shown}
              onCommit={(value) => onFactorChange(value / amount)}
              aria-label={messages.amountLabel(row.name)}
              className={`min-h-touch w-21 rounded-md border px-2.5 text-right text-xl font-bold tabular-nums ${
                scaled
                  ? "border-primary bg-primary-soft text-primary"
                  : "border-line-strong bg-card"
              }`}
            />
          ) : (
            // A range cannot set the factor: there is no single number to compare with.
            <span className={`text-xl font-bold tabular-nums ${scaled ? "text-primary" : ""}`}>
              {shown}
            </span>
          )}
          <span className="min-w-11 max-w-20 text-ink-muted wrap-anywhere">{row.unit}</span>
        </div>
      )}
    </li>
  );
}
