"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { useI18n } from "./LanguageProvider";
import { cleanRecognizedText } from "@/lib/ocr/clean";
import { readImageText } from "@/lib/ocr/recognize";
import { buttons } from "./styles";

type State =
  | { status: "idle" | "added" | "noText" | "failed" }
  /** `done` is absent until the engine has loaded and reading has begun. */
  | { status: "reading"; done?: number };

/** Turns a photo of an ingredient list into text for the user to check. */
export function PhotoInput({
  onText,
  onBusy,
}: {
  onText: (text: string) => void;
  onBusy: (busy: boolean) => void;
}) {
  const { messages } = useI18n();
  const [state, setState] = useState<State>({ status: "idle" });
  const input = useRef<HTMLInputElement>(null);
  const running = useRef<AbortController>(null);
  const busy = state.status === "reading";
  /** Kept on screen so the text can be checked against it. */
  const [photo, setPhoto] = useState<string>();

  useEffect(() => {
    if (photo) return () => URL.revokeObjectURL(photo);
  }, [photo]);

  useEffect(() => () => running.current?.abort(), []);
  useEffect(() => onBusy(busy), [busy, onBusy]);

  async function read(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // So that choosing the same photo again is noticed.
    event.target.value = "";
    if (!file) return;

    const controller = new AbortController();
    running.current = controller;
    setState({ status: "reading" });
    setPhoto(URL.createObjectURL(file));
    try {
      const raw = await readImageText(file, {
        signal: controller.signal,
        onProgress: (done) => setState({ status: "reading", done }),
      });
      const text = cleanRecognizedText(raw);
      if (text) onText(text);
      setState({ status: text ? "added" : "noText" });
    } catch {
      if (!controller.signal.aborted) {
        setPhoto(undefined);
        setState({ status: "failed" });
      }
    }
  }

  function cancel() {
    running.current?.abort();
    setPhoto(undefined);
    setState({ status: "idle" });
  }

  return (
    <div className="flex flex-col gap-2">
      <input
        ref={input}
        type="file"
        accept="image/*"
        onChange={read}
        className="hidden"
        aria-hidden
        tabIndex={-1}
      />
      {busy ? (
        <button type="button" className={buttons.secondary} onClick={cancel}>
          {messages.cancel}
        </button>
      ) : (
        <button
          type="button"
          className={buttons.secondary}
          onClick={() => input.current?.click()}
        >
          {messages.photoAdd}
        </button>
      )}

      {state.status === "reading" && (
        <progress
          value={state.done}
          aria-label={messages.photoReading}
          className="h-2 w-full accent-primary"
        />
      )}

      {photo && (
        <div className="max-h-72 overflow-auto rounded-md border border-line">
          {/* A local preview: there is nothing for next/image to optimize. */}
          <img src={photo} alt={messages.photoAlt} className="w-full" />
        </div>
      )}

      <p role="status" className="text-sm text-ink-muted">
        {state.status === "idle" && messages.photoHint}
        {state.status === "reading" &&
          (state.done === undefined
            ? messages.photoPreparing
            : `${messages.photoReading} ${Math.round(state.done * 100)}%`)}
        {state.status === "added" && messages.photoAdded}
        {state.status === "noText" && messages.photoNoText}
        {state.status === "failed" && messages.photoFailed}
      </p>
    </div>
  );
}
