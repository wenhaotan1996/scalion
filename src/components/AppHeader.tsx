"use client";

import { useI18n } from "./LanguageProvider";
import { LanguageSwitch } from "./LanguageSwitch";
import { buttons, widePage } from "./styles";

type Props = {
  /** Where Back leads. Without it the header shows the app name. */
  back?: string;
  /** Return false to stop the navigation, for example to ask about unsaved changes. */
  onBack?: () => boolean;
  /** Lines the header up with a wide page. */
  wide?: boolean;
};

export function AppHeader({ back, onBack, wide }: Props) {
  const { messages, link } = useI18n();

  return (
    <header className="border-b border-line bg-card">
      <div
        className={`${wide ? widePage : "mx-auto max-w-[640px] px-4"} flex min-h-15 items-center justify-between gap-3 py-1.5`}
      >
        {back === undefined ? (
          <p className="min-w-0 font-display text-xl font-bold">{messages.appName}</p>
        ) : (
          // Plain links load a new document, so the browser can warn about unsaved changes.
          <a
            href={link(back)}
            className={`${buttons.ghost} -ml-3`}
            onClick={(event) => {
              if (onBack && !onBack()) event.preventDefault();
            }}
          >
            ← {messages.back}
          </a>
        )}
        <LanguageSwitch />
      </div>
    </header>
  );
}
