"use client";

import { useState, type InputHTMLAttributes } from "react";
import { parseAmountInput } from "@/lib/recipe/scale";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & {
  value: string;
  onCommit: (value: number) => void;
};

/**
 * A number field that applies on Enter or when focus leaves. An entry that is
 * not a positive number restores the previous value.
 */
export function AmountInput({ value, onCommit, ...rest }: Props) {
  const [draft, setDraft] = useState<string | null>(null);

  function commit() {
    // Untouched text must not commit: "133" may stand for an exact 133.33.
    if (draft !== null && draft !== value) {
      const parsed = parseAmountInput(draft.replace(/\s*[x×]\s*$/i, ""));
      if (parsed !== null) onCommit(parsed);
    }
    setDraft(null);
  }

  return (
    <input
      {...rest}
      type="text"
      inputMode="decimal"
      enterKeyHint="done"
      autoComplete="off"
      value={draft ?? value}
      onChange={(event) => setDraft(event.target.value)}
      onFocus={(event) => {
        const input = event.target;
        // Deferred so that the tap which focused the field does not clear the selection.
        requestAnimationFrame(() => input.select());
      }}
      onBlur={commit}
      onKeyDown={(event) => {
        if (event.key === "Enter") event.currentTarget.blur();
        if (event.key === "Escape") setDraft(null);
      }}
    />
  );
}
