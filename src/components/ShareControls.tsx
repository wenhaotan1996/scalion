"use client";

import { useEffect, useState } from "react";
import { useI18n } from "./LanguageProvider";
import { withLanguage } from "@/lib/i18n/language";
import { formatFactor, isOriginal } from "@/lib/recipe/scale";
import {
  encodeRecipe,
  linksSupported,
  MAX_LINK_LENGTH,
  type SharedRecipe,
} from "@/lib/share/codec";
import { Notice } from "./Notice";
import { buttons, field } from "./styles";

type Links = { full: string; withoutNotes: string };
type Result = "copied" | "manual" | "tooLong";

/** The Share button. A link always carries the original amounts. */
export function ShareControls({ recipe, factor }: { recipe: SharedRecipe; factor: number }) {
  const { messages, language } = useI18n();
  const [links, setLinks] = useState<Links>();
  const [result, setResult] = useState<Result>();
  const [url, setUrl] = useState("");

  // Built ahead of the tap: some phones only allow sharing straight from the tap itself.
  useEffect(() => {
    if (!linksSupported()) return;
    let current = true;
    // The link opens in the language it was shared from.
    const address = (data: string) =>
      window.location.origin + withLanguage(`/recipe?r=${data}`, language);
    Promise.all([encodeRecipe(recipe), encodeRecipe({ ...recipe, notes: "" })]).then(
      ([full, withoutNotes]) => {
        if (current) setLinks({ full: address(full), withoutNotes: address(withoutNotes) });
      },
    );
    return () => {
      current = false;
    };
  }, [recipe, language]);

  function copy(link: string) {
    const manual = () => setResult("manual");
    // The clipboard is missing on pages that are not served over HTTPS.
    if (!navigator.clipboard) return manual();
    navigator.clipboard.writeText(link).then(() => setResult("copied"), manual);
  }

  function send(link: string) {
    setUrl(link);
    setResult(undefined);
    // Phones get their share sheet; computers get the link copied.
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      navigator.share({ title: recipe.title, url: link }).catch((error: Error) => {
        // AbortError means the person closed the sheet.
        if (error.name !== "AbortError") copy(link);
      });
    } else {
      copy(link);
    }
  }

  if (!linksSupported()) {
    return (
      <Notice tone="warning" title={messages.sharingUnavailableTitle}>
        {messages.linksUnsupported}
      </Notice>
    );
  }

  const canDropNotes =
    !!links && recipe.notes !== "" && links.withoutNotes.length <= MAX_LINK_LENGTH;

  return (
    <div className="flex flex-col gap-3">
      {!isOriginal(factor) && (
        <Notice tone="warning" title={messages.sharesOriginalTitle}>
          {messages.sharesOriginal(formatFactor(factor))}
        </Notice>
      )}

      <button
        type="button"
        className={buttons.secondary}
        disabled={!links}
        onClick={() => {
          if (links!.full.length > MAX_LINK_LENGTH) setResult("tooLong");
          else send(links!.full);
        }}
      >
        {messages.share}
      </button>

      {result === "copied" && (
        <Notice tone="success" title={messages.linkCopied}>
          {messages.linkCopiedHint}
        </Notice>
      )}
      {result === "manual" && (
        <label className="flex flex-col gap-2 text-sm font-bold">
          {messages.copyManually}
          <input
            readOnly
            value={url}
            onFocus={(event) => event.target.select()}
            className={field}
          />
        </label>
      )}
      {result === "tooLong" && (
        <Notice tone="warning" title={messages.tooLongTitle}>
          {canDropNotes ? messages.tooLongDropNotes : messages.tooLong}
          {canDropNotes && (
            <button
              type="button"
              className={`${buttons.secondary} mt-2 flex w-full`}
              onClick={() => send(links!.withoutNotes)}
            >
              {messages.shareWithoutNotes}
            </button>
          )}
        </Notice>
      )}
    </div>
  );
}
