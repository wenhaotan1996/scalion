"use client";

import { useI18n } from "./LanguageProvider";
import { formatFactor, isOriginal } from "@/lib/recipe/scale";
import { AmountInput } from "./AmountInput";

const PRESETS = [
  { label: "½×", factor: 0.5 },
  { label: "2×", factor: 2 },
  { label: "3×", factor: 3 },
];

type Props = { factor: number; onChange: (factor: number) => void };

/** Multiplier chips and a custom factor. Each replaces the factor; none stack. */
export function ScaleBar({ factor, onChange }: Props) {
  const { messages } = useI18n();
  return (
    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={messages.multiply}>
      {PRESETS.map((preset) => (
        <button
          key={preset.label}
          type="button"
          aria-pressed={Math.abs(factor - preset.factor) < 1e-9}
          onClick={() => onChange(preset.factor)}
          className="min-h-touch min-w-14 cursor-pointer rounded-full border border-line-strong bg-card px-4 font-bold aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-on-primary"
        >
          {preset.label}
        </button>
      ))}
      <AmountInput
        value=""
        onCommit={onChange}
        placeholder={messages.customFactor}
        aria-label={messages.customFactorLabel}
        className="min-h-touch w-24 rounded-full border border-line-strong bg-card px-3 text-center placeholder:text-ink-muted"
      />
    </div>
  );
}

/** The current factor with Reset, shown whenever it is not 1×. Sticks while scrolling. */
export function FactorStrip({ factor, onChange }: Props) {
  const { messages } = useI18n();
  if (isOriginal(factor)) return null;
  return (
    <div className="sticky top-0 z-10 flex items-center justify-between gap-3 rounded-md bg-primary-soft py-1 pr-1 pl-4 shadow-card">
      <span role="status">
        {messages.scaledTo} <strong className="text-xl tabular-nums">{formatFactor(factor)}×</strong>
      </span>
      <button
        type="button"
        onClick={() => onChange(1)}
        className="min-h-touch cursor-pointer rounded-full px-4 font-bold text-primary"
      >
        {messages.reset}
      </button>
    </div>
  );
}
