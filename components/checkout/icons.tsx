// components/checkout/icons.tsx
// The checkout's line icons, drawn in currentColor, exactly as in prototypes/checkout/index.html.

import type { ShelfProject } from "@/lib/data";

export function TickIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

export function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}

/** The contactless mark on the current role's card. */
export function WaveIcon() {
  return (
    <svg className="card__wave" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      <path d="M8 7.5a6 6 0 0 1 0 9M12 5a9.5 9.5 0 0 1 0 14M16 2.5a13 13 0 0 1 0 19" />
    </svg>
  );
}

/** What a project tile shows: the ab. mark or a line drawing. */
export function TileArt({ art }: { art: ShelfProject["art"] }) {
  switch (art) {
    case "mark":
      return <>ab.</>;
    case "cup":
      return (
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6.5 5h11l-1.4 15H7.9z" />
          <path d="M7 10h10" />
          <path d="M17.3 8.5h1.6a1.6 1.6 0 0 1 1.6 1.6v3.3a1.6 1.6 0 0 1-1.6 1.6h-2" />
        </svg>
      );
    case "ball":
      return (
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
          <circle cx="12" cy="12" r="8.5" />
          <path d="M3.5 12h17M12 3.5v17M6.2 5.8c2.9 3.4 2.9 9 0 12.4M17.8 5.8c-2.9 3.4-2.9 9 0 12.4" />
        </svg>
      );
    case "chart":
      return (
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 17l4.5-5.5 3.5 3 7.5-8.5" />
          <path d="M4 20.5h16" />
        </svg>
      );
  }
}
