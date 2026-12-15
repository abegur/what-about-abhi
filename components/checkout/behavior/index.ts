// components/checkout/behavior/index.ts
// The checkout's behaviour, ported from the prototype's script (prototypes/checkout/index.html)
// nearly line for line, over the markup the React components render. setupCheckout() runs once
// the page is on screen and returns a cleanup that removes every listener, timer and figure.

import type { Figure } from "@/lib/data";
import { $, createCtx } from "./ctx";
import { setupDropdowns } from "./dropdowns";
import { setupLayout } from "./layout";
import { setupPay, type PromoText } from "./pay";
import { setupSheet } from "./sheet";
import { setupTracking, type StepTarget } from "./track";
import { setupWallet } from "./wallet";

/** Where a visitor lands: each old address opens its part of the checkout. */
export type Entry = "experience" | "projects" | "hobbies" | "insights" | "what-is-this" | "contact";

export type CheckoutOptions = {
  entry?: Entry;
  /** Each pane's Hairline figure, keyed by pane id. */
  figures: Record<string, Figure>;
  lock: Figure;
  promo: PromoText;
  facts: string[];
  /** The checkout steps in order, each with the section it scrolls to (for section_view). */
  steps: StepTarget[];
};

export function setupCheckout(o: CheckoutOptions): () => void {
  const { ctx, dispose } = createCtx();
  const layout = setupLayout(ctx, o.lock);
  const dropdowns = setupDropdowns(ctx);
  setupWallet(ctx);
  const sheet = setupSheet(ctx, o.figures, dropdowns.reset);
  const pay = setupPay(ctx, o.promo, o.facts, sheet);
  const tracking = setupTracking(ctx, o.steps, o.promo.code);
  const openByLink = (pane: string) => { sheet.openPane(pane); if (sheet.isOpen()) tracking.openedByLink(pane); };

  const ROUTES: Record<string, () => void> = {
    experience: () => { layout.pin(2); layout.goTo($("#s-pay"), false); },
    projects: () => { layout.pin(0); layout.goTo($("#h-add"), false); },
    hobbies: () => { layout.pin(1); layout.goTo($("#s-addons"), false); },
    insights: () => openByLink("insights"),
    "what-is-this": () => openByLink("help"),
    contact: () => pay.openReceipt(),
  };
  const route = (key?: string) => { if (key) ROUTES[key]?.(); };
  addEventListener("hashchange", () => route(location.hash.slice(1)), { signal: ctx.signal });

  layout.fit(); layout.update(); route(o.entry ?? location.hash.slice(1));
  return dispose;
}
