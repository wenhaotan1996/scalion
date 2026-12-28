"use client";

import { useEffect, useId, useRef } from "react";
import { useI18n } from "./LanguageProvider";
import { buttons, heading } from "./styles";

type Props = {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/** Cancel comes first, so it has focus when the dialog opens. */
export function ConfirmDialog({ open, title, body, confirmLabel, onConfirm, onCancel }: Props) {
  const { messages } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      className="m-auto w-[min(320px,calc(100%-32px))] rounded-lg bg-card p-6 text-ink shadow-raised backdrop:bg-scrim"
    >
      <h2 id={titleId} className={heading}>
        {title}
      </h2>
      <p className="mt-4 wrap-anywhere">{body}</p>
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <button type="button" className={buttons.secondary} onClick={onCancel}>
          {messages.cancel}
        </button>
        <button type="button" className={buttons.danger} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </dialog>
  );
}
