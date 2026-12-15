// components/checkout/behavior/ctx.ts
// What every behaviour module shares: element lookups, the media queries the prototype reads,
// and timers, frames and listeners that are all cleaned up when the checkout unmounts.

import type { Figure as HairlineFigure, HairlineOptions } from "@lucasmarkes/hairline";

export type { HairlineFigure };

/** Hairline's clock for a discrete change (the prototype's EASE). */
export const EASE = "cubic-bezier(0.32, 0.72, 0, 1)";

export const $ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document): T => el.querySelector(s) as T;
export const $$ = <T extends Element = HTMLElement>(s: string, el: ParentNode = document): T[] => [...el.querySelectorAll<T>(s)];

type HairlineLib = typeof import("@lucasmarkes/hairline");
type Draw = (el: HTMLElement, options?: HairlineOptions) => HairlineFigure;

let hairlineLib: Promise<HairlineLib> | null = null;
/** Loads Hairline the first time a figure is needed, then reuses it. */
export function hairline(): Promise<HairlineLib> {
  hairlineLib ??= import("@lucasmarkes/hairline");
  return hairlineLib;
}
/** Draws the named Hairline figure into `el`. */
export function draw(lib: HairlineLib, name: string, el: HTMLElement, options: HairlineOptions): HairlineFigure {
  return (lib as unknown as Record<string, Draw>)[name](el, options);
}

export type Ctx = {
  signal: AbortSignal;
  html: HTMLElement;
  reduce: MediaQueryList;
  /** The phone frame is drawn (wide screens). */
  framed: MediaQueryList;
  /** The wallet swipes sideways (narrow screens). */
  carousel: MediaQueryList;
  finePointer: MediaQueryList;
  later: (fn: () => void, ms: number) => number;
  cancelLater: (id: number) => void;
  frame: (fn: FrameRequestCallback) => number;
  onDispose: (fn: () => void) => void;
  /** Shared state between modules: the padlock figure (true while it loads). */
  state: { lockFig: HairlineFigure | true | null };
  /** The page stops scrolling under an open sheet or receipt. */
  setLock: () => void;
};

export function createCtx(): { ctx: Ctx; dispose: () => void } {
  const ac = new AbortController();
  const timers = new Set<number>();
  const frames = new Set<number>();
  const disposers: (() => void)[] = [];

  const ctx: Ctx = {
    signal: ac.signal,
    html: document.documentElement,
    reduce: matchMedia("(prefers-reduced-motion: reduce)"),
    framed: matchMedia("(min-width: 56.0625rem)"),
    carousel: matchMedia("(max-width: 56rem)"),
    finePointer: matchMedia("(hover: hover) and (pointer: fine)"),
    later(fn, ms) {
      const id = window.setTimeout(() => { timers.delete(id); fn(); }, ms);
      timers.add(id);
      return id;
    },
    cancelLater(id) { clearTimeout(id); timers.delete(id); },
    frame(fn) {
      const id = requestAnimationFrame((t) => { frames.delete(id); fn(t); });
      frames.add(id);
      return id;
    },
    onDispose(fn) { disposers.push(fn); },
    state: { lockFig: null },
    setLock() {
      const sheet = $<HTMLDialogElement>("#sheet"), receipt = $("#receipt");
      ctx.html.classList.toggle("is-locked", Boolean(sheet?.open || receipt?.classList.contains("is-open")));
    },
  };

  const dispose = () => {
    ac.abort();
    timers.forEach(clearTimeout); timers.clear();
    frames.forEach(cancelAnimationFrame); frames.clear();
    disposers.splice(0).reverse().forEach((fn) => fn());
    ctx.html.classList.remove("is-locked");
  };
  return { ctx, dispose };
}
