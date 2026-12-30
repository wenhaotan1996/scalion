/**
 * Flat ingredient drawings. Colours are design system values plus two
 * darker shades, the same in both themes: an egg does not change colour at night.
 */

const c = {
  tomato: "#a93f27",
  tomatoLight: "#f08a6c",
  tomatoDark: "#8a3320",
  leaf: "#47632f",
  leafMid: "#5d7d3f",
  leafLight: "#a9c989",
  cream: "#fffdf9",
  tan: "#e6d9c6",
  clay: "#c4b0a0",
  bark: "#937968",
  ink: "#2e2019",
};

type Props = { className?: string };

export function Scallion({ className }: Props) {
  return (
    <svg viewBox="0 0 40 240" className={className} aria-hidden>
      <path
        d="M17 224c-2 5-5 7-7 12M20 225v13M23 224c2 5 5 7 7 12"
        fill="none"
        stroke={c.bark}
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path d="M16 104C15 74 9 52 3 28c-1-7 3-8 6-2 7 18 12 42 13 78z" fill={c.leaf} />
      <path d="M24 104c1-34 6-58 12-82 1-7-3-8-6-2-7 20-11 46-12 84z" fill={c.leaf} />
      <path d="M16 112 18 12c1-9 4-9 5 0l1 100z" fill={c.leafMid} />
      <path d="M16 100h8v46h-8z" fill={c.leafLight} />
      <path
        d="M16 140h8v52c0 8 5 13 5 22 0 8-4 12-9 12s-9-4-9-12c0-9 5-14 5-22z"
        fill={c.cream}
        stroke={c.clay}
      />
      <path d="M22 140h2v52c0 8 5 13 5 22 0 8-4 12-9 12 5-6 4-14 3-22-1-6-1-9-1-12z" fill={c.tan} />
    </svg>
  );
}

export function Egg({ className }: Props) {
  return (
    <svg viewBox="0 0 40 50" className={className} aria-hidden>
      <path d="M20 1c10 0 18 17 18 29s-8 19-18 19S2 42 2 30 10 1 20 1z" fill={c.tan} />
      <path d="M20 1c9 0 14 15 14 26S27 45 18 45 2 40 2 30 10 1 20 1z" fill={c.cream} />
    </svg>
  );
}

export function RiceBowl({ className }: Props) {
  return (
    <svg viewBox="0 0 88 60" className={className} aria-hidden>
      <path d="M11 27C13 10 28 2 44 2s31 8 33 25z" fill={c.cream} />
      <path
        d="M27 15l5-2M42 9l5 1M57 16l4 3M35 21l5 1M50 20l5-2"
        stroke={c.tan}
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path d="M32 52h24v7H32z" fill={c.tomatoDark} />
      <path d="M4 25h80c0 20-16 31-40 31S4 45 4 25z" fill={c.tomato} />
      <path d="M4 25h80c0 2 0 4-.6 6H4.6C4 29 4 27 4 25z" fill={c.tomatoLight} />
    </svg>
  );
}

export function SoyDish({ className }: Props) {
  return (
    <svg viewBox="0 0 72 34" className={className} aria-hidden>
      <path d="M2 11c0 14 14 22 34 22s34-8 34-22z" fill={c.bark} />
      <ellipse cx="36" cy="11" rx="34" ry="10" fill={c.cream} />
      <ellipse cx="36" cy="12" rx="27" ry="6.5" fill={c.ink} />
      <path d="M20 10c6-2 12-3 18-3" stroke={c.bark} strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}
