"use client";

import { useState, type ComponentType } from "react";
import { formatAmount, formatFactor, isOriginal } from "@/lib/recipe/scale";
import { AmountInput } from "./AmountInput";
import { Egg, RiceBowl, Scallion, SoyDish } from "./Drawings";
import { useI18n } from "./LanguageProvider";
import { ScaleBar } from "./ScaleBar";
import { buttons } from "./styles";

/**
 * One drawing stands for `per` of the unit, so the counter shows the true ratio.
 * `most` is what 4× needs and what fits; the rest is given as a number.
 */
const items: {
  id: "rice" | "eggs" | "scallions" | "soy";
  amount: number;
  per: number;
  most: number;
  Drawing: ComponentType<{ className?: string }>;
  size: string;
  gap: string;
}[] = [
  { id: "rice", amount: 400, per: 200, most: 8, Drawing: RiceBowl, size: "w-[48px] sm:w-[72px]", gap: "gap-x-1.5" },
  { id: "eggs", amount: 3, per: 1, most: 12, Drawing: Egg, size: "w-[30px] sm:w-[40px]", gap: "gap-1" },
  { id: "scallions", amount: 2, per: 1, most: 8, Drawing: Scallion, size: "w-[18px] sm:w-[28px]", gap: "gap-0" },
  { id: "soy", amount: 1, per: 1, most: 4, Drawing: SoyDish, size: "w-[60px] sm:w-[84px]", gap: "gap-x-2 gap-y-1" },
];

/** A sample recipe to scale, with drawn ingredients that multiply along with it. */
export function KitchenCounter() {
  const { messages } = useI18n();
  // Starts doubled, to match the headline above it.
  const [factor, setFactor] = useState(2);
  const scaled = !isOriginal(factor);

  return (
    <section
      aria-label={messages.sampleTitle}
      className="overflow-hidden rounded-lg border border-line bg-card shadow-card"
    >
      <ul className="grid grid-cols-2 bg-saffron-soft lg:grid-cols-4">
        {items.map(({ id, amount, per, most, Drawing, size, gap }) => {
          const { name, unit } = messages.sampleItems[id];
          const count = (amount * factor) / per;
          const shown = Math.min(count, most);
          return (
            <li key={id} className="flex flex-col">
              <div
                aria-hidden
                className={`flex h-[140px] flex-wrap-reverse content-start items-end justify-center px-2 pt-4 sm:h-[204px] ${gap}`}
              >
                {Array.from({ length: Math.ceil(shown - 1e-9) }, (_, position) => {
                  // The last one is cut to size: half an egg looks like half an egg.
                  const part = shown - position;
                  return (
                    <span
                      key={position}
                      className={size}
                      style={
                        part < 1 ? { clipPath: `inset(0 ${(1 - part) * 100}% 0 0)` } : undefined
                      }
                    >
                      <Drawing className="block w-full" />
                    </span>
                  );
                })}
              </div>
              <div className="flex flex-1 flex-col items-center gap-1 border-t-8 border-line bg-card px-2 pt-4 pb-3 text-center">
                <span className="font-bold">{name}</span>
                <span className="flex items-center gap-2">
                  <AmountInput
                    value={formatAmount(amount * factor)}
                    onCommit={(value) => setFactor(value / amount)}
                    aria-label={messages.amountLabel(name)}
                    className={`min-h-touch w-21 rounded-md border px-2.5 text-center text-xl font-bold tabular-nums ${
                      scaled
                        ? "border-primary bg-primary-soft text-primary"
                        : "border-line-strong bg-card"
                    }`}
                  />
                  {unit && <span className="text-ink-muted">{unit}</span>}
                </span>
                <span className="min-h-5 text-sm text-ink-muted">
                  {scaled && messages.scaledFrom(`${amount} ${unit}`.trim())}
                  {count > most && ` · ${messages.notDrawn(Math.ceil(count - most))}`}
                </span>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="grid gap-x-10 gap-y-2 border-t border-line p-4 sm:p-6 lg:grid-cols-[1fr_260px] lg:items-center">
        <ScaleBar factor={factor} onChange={setFactor} />
        {/* Always takes the same room, so nothing jumps while scaling. */}
        <div className="flex min-h-touch items-center justify-between gap-3">
          <span role="status" className={scaled ? "" : "text-ink-muted"}>
            {scaled ? (
              <>
                {messages.scaledTo}{" "}
                <strong className="text-xl text-primary tabular-nums">
                  {formatFactor(factor)}×
                </strong>
              </>
            ) : (
              messages.originalAmounts
            )}
          </span>
          {scaled && (
            <button type="button" onClick={() => setFactor(1)} className={buttons.ghost}>
              {messages.reset}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
