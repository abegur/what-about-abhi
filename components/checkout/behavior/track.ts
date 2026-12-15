// components/checkout/behavior/track.ts
// Sends the checkout's analytics events (prototypes/checkout/TRACKING.md). Elements name their
// event in data-track and its details in data-track-* (data-track-card="aws" sends { card: "aws" }).
// - Buttons and links send on click; a sheet opened this way is marked via: "tap".
// - Dropdowns (<details>) send when they open, never when they close.
// - section_view: each checkout step, the first time it is well into view (inside the phone when framed).
// - Sheets opened by an old address (/insights, /what-is-this) are marked via: "link" (see index.ts).
// Nothing is sent while tracking is paused (lib/analytics.ts).

import { noteStep, track } from "@/lib/analytics";
import type { EventName } from "@/types/analytics";
import { $, type Ctx } from "./ctx";

export type StepTarget = { step: string; section: string };

/** Events that open a sheet: they say whether a visitor tapped or an address opened it. */
const SHEET_EVENTS = new Set<string>(["project_open", "experience_open", "help_open", "track_order_open"]);
/** The sheets an old address can open, and the event each sends. */
const LINK_EVENTS: Record<string, EventName> = { insights: "track_order_open", help: "help_open" };

// Once per page load, even if the checkout is set up again (React's development double run,
// or moving between addresses inside the site)
const stepsSeen = new Set<string>();
const linksSent = new Set<string>();

/** data-track-card="aws" data-track-detail="x" -> { card: "aws", detail: "x" } */
function detailsOf(el: HTMLElement): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(el.dataset)) {
    if (k.startsWith("track") && k.length > 5 && v !== undefined) out[k[5].toLowerCase() + k.slice(6)] = v;
  }
  return out;
}

const send = (name: string, metadata: Record<string, unknown>, beacon = false) =>
  track(name as EventName, location.pathname, metadata, { beacon });

export function setupTracking(ctx: Ctx, steps: StepTarget[], promoCode: string) {
  const { framed, signal } = ctx;

  // Buttons and links. Capture, so this runs before a pay button marks itself busy.
  document.addEventListener("click", (e) => {
    const el = (e.target as Element | null)?.closest<HTMLElement>("[data-track]");
    if (!el || el instanceof HTMLDetailsElement) return; // dropdowns send when they open (below)
    const name = el.dataset.track!;
    if (name === "checkout" && el.getAttribute("aria-busy") === "true") return; // already processing
    const meta = detailsOf(el);
    if (SHEET_EVENTS.has(name)) meta.via = "tap";
    send(name, meta, el instanceof HTMLAnchorElement); // a link may leave the page: send as a beacon
  }, { capture: true, signal });

  // Dropdowns, as they open. toggle does not bubble, so listen while it travels down.
  document.addEventListener("toggle", (e) => {
    const d = e.target;
    if (d instanceof HTMLDetailsElement && d.open && d.dataset.track) send(d.dataset.track, detailsOf(d));
  }, { capture: true, signal });

  // A promo code was tried. What was typed is never sent, only whether it was the right one.
  $<HTMLFormElement>("#promo-form").addEventListener("submit", () => {
    const code = $<HTMLInputElement>("#promo-input").value.trim().toUpperCase();
    if (code) send("promo_try", { matched: code === promoCode });
  }, { signal });

  // Each step, the first time half of it (or 40% of the screen, for a tall one) is in view
  let io: IntersectionObserver | null = null;
  const watch = () => {
    io?.disconnect();
    io = new IntersectionObserver((entries) => {
      for (const en of entries) {
        if (!en.isIntersecting) continue;
        const screen = en.rootBounds?.height ?? innerHeight;
        if (en.intersectionRect.height < Math.min(en.boundingClientRect.height * 0.5, screen * 0.4)) continue;
        const i = steps.findIndex((s) => s.section === en.target.id);
        io!.unobserve(en.target);
        if (i < 0 || stepsSeen.has(steps[i].step)) continue;
        stepsSeen.add(steps[i].step);
        noteStep(i, steps[i].step);
        send("section_view", { step: steps[i].step });
      }
    }, { root: framed.matches ? $("#viewport") : null, threshold: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] });
    for (const s of steps) {
      const el = document.getElementById(s.section);
      if (el && !stepsSeen.has(s.step)) io.observe(el);
    }
  };
  watch();
  framed.addEventListener("change", watch, { signal });
  ctx.onDispose(() => io?.disconnect());

  return {
    /** A sheet was opened by the address the visitor arrived at, not by a tap. */
    openedByLink(pane: string) {
      const name = LINK_EVENTS[pane];
      if (!name || linksSent.has(pane)) return;
      linksSent.add(pane);
      send(name, { via: "link" });
    },
  };
}
