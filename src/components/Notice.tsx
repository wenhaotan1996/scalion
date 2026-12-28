import type { ReactNode } from "react";

const tones = {
  success: ["bg-herb-soft", "text-herb"],
  warning: ["bg-saffron-soft", "text-saffron"],
  error: ["bg-danger-soft", "text-danger"],
} as const;

type Props = { tone: keyof typeof tones; title: string; children?: ReactNode };

/** A message whose title states the outcome in words, so colour is not the only signal. */
export function Notice({ tone, title, children }: Props) {
  const [background, text] = tones[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`rounded-md px-4 py-3 ${background}`}>
      <strong className={`block ${text}`}>{title}</strong>
      {children}
    </div>
  );
}

/** An error that says what happened and what still works. */
export function ErrorNotice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Notice tone="error" title={title}>
      {children}
    </Notice>
  );
}
