/** Class names shared between screens, following the design system. */

const button =
  "inline-flex min-h-touch cursor-pointer items-center justify-center rounded-full px-5 text-center font-bold disabled:cursor-default disabled:opacity-45";

export const buttons = {
  primary: `${button} bg-primary text-on-primary`,
  secondary: `${button} border border-line-strong bg-card`,
  ghost: `${button} shrink-0 px-3! whitespace-nowrap text-primary`,
  danger: `${button} bg-danger text-on-danger`,
};

export const card = "rounded-lg border border-line bg-card p-4 shadow-card";

export const field =
  "w-full min-w-0 min-h-12 rounded-md border border-line-strong bg-card px-3.5 py-2.5 text-base font-normal placeholder:text-ink-muted aria-invalid:border-danger";

export const page = "mx-auto flex max-w-[640px] flex-col gap-4 p-4 pb-12";

/** For the front page only; every other screen keeps to the 640px column. */
export const widePage = "mx-auto w-full max-w-[1120px] px-4 sm:px-8";

export const title =
  "font-display text-[32px] leading-[38px] font-bold break-keep wrap-anywhere";

export const heading = "font-display text-[22px] leading-7 font-semibold";
