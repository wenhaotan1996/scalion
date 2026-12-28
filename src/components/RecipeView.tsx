"use client";

import { useState, type ReactNode } from "react";
import { useI18n } from "./LanguageProvider";
import { groupRows } from "@/lib/recipe/groups";
import type { Row } from "@/lib/recipe/types";
import { IngredientRow } from "./IngredientRow";
import { FactorStrip, ScaleBar } from "./ScaleBar";
import { card, title as titleStyle } from "./styles";

type Props = {
  title: string;
  notes: string;
  rows: Row[];
  /** Buttons under the recipe, told the current factor. */
  actions?: (factor: number) => ReactNode;
};

/** The recipe itself. The scale factor is screen state and is never stored. */
export function RecipeView({ title, notes, rows, actions }: Props) {
  const { messages } = useI18n();
  const [factor, setFactor] = useState(1);

  return (
    <div className="flex flex-col gap-4">
      <h1 className={titleStyle}>{title}</h1>
      <ScaleBar factor={factor} onChange={setFactor} />
      <FactorStrip factor={factor} onChange={setFactor} />

      {groupRows(rows).map((group, groupIndex) => (
        <section key={groupIndex} className={card}>
          {group.heading !== undefined && (
            <h2 className="pb-1 text-[17px] font-bold">{group.heading}</h2>
          )}
          <ul>
            {group.items.map((row, index) => (
              <IngredientRow key={index} row={row} factor={factor} onFactorChange={setFactor} />
            ))}
          </ul>
        </section>
      ))}

      {notes && (
        <section className={card}>
          <h2 className="pb-1 text-[17px] font-bold">{messages.notes}</h2>
          <p className="whitespace-pre-wrap wrap-anywhere">{notes}</p>
        </section>
      )}

      {actions?.(factor)}
    </div>
  );
}
