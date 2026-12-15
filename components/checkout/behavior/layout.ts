// components/checkout/behavior/layout.ts
// The phone fits the window, scrolls on its own, and the steps on the left follow it and jump it.
// Also the two one-time thresholds: the wallet deals its cards, the padlock is drawn.
// Ported from the prototype's fit(), inView(), update(), goTo() and step wiring.

import type { HairlineFigure } from "./ctx";
import { $, $$, draw, hairline, type Ctx } from "./ctx";
import type { Figure } from "@/lib/data";

const PHONE_W = 415, PHONE_H = 874; // 393 × 852 screen + 11 bezel each side

export function setupLayout(ctx: Ctx, lockFigure: Figure) {
  const { html, framed, reduce, signal } = ctx;
  const stage = $(".stage"), viewport = $("#viewport");
  const steps = $$<HTMLAnchorElement>(".steps a");
  const wallet = $("#wallet"), lock = $("#lock");
  let queued = false, pinned = -1;

  // The whole phone always shows: drawn at real size and scaled as one piece to the window's
  // height (and its column's width), whatever the browser's toolbar or zoom leaves.
  function fit() {
    if (!framed.matches) { html.style.removeProperty("--s"); return; }
    const cs = getComputedStyle(stage), px = (v: string) => parseFloat(v) || 0;
    const room = innerHeight - px(cs.paddingTop) - px(cs.paddingBottom);
    const col = (stage.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight) - px(cs.columnGap)) / 2;
    html.style.setProperty("--s", Math.max(0.4, Math.min(1, room / PHONE_H, col / PHONE_W)).toFixed(3));
  }

  function inView(el: Element, margin = 60) {
    const r = el.getBoundingClientRect();
    const v = framed.matches ? viewport.getBoundingClientRect() : { top: 0, bottom: innerHeight };
    return r.top < v.bottom - margin && r.bottom > v.top;
  }

  function update() {
    queued = false;
    if (framed.matches) {
      const y = viewport.scrollTop;
      let active = 0;
      steps.forEach((a, i) => { if ($("#" + a.dataset.goto).offsetTop <= y + viewport.clientHeight * 0.3) active = i; });
      if (y >= viewport.scrollHeight - viewport.clientHeight - 4) active = steps.length - 1;
      if (pinned >= 0) active = pinned; // a step you clicked stays lit until you scroll the phone yourself
      steps.forEach((a, i) => (i === active ? a.setAttribute("aria-current", "step") : a.removeAttribute("aria-current")));
    }
    // threshold states, once each: the wallet deals its cards; the padlock is drawn
    if (!wallet.classList.contains("is-dealt") && inView(wallet)) wallet.classList.add("is-dealt");
    if (!ctx.state.lockFig && inView(lock, 0)) {
      ctx.state.lockFig = true;
      hairline().then((lib) => {
        if (signal.aborted) return;
        ctx.state.lockFig = draw(lib, lockFigure.name, lock, { intensity: 0.9, theme: "dark", label: lockFigure.label });
      });
    }
  }
  const onScroll = () => { if (!queued) { queued = true; ctx.frame(update); } };
  viewport.addEventListener("scroll", onScroll, { passive: true, signal });
  addEventListener("scroll", onScroll, { passive: true, signal });
  addEventListener("resize", () => { fit(); onScroll(); }, { signal });
  framed.addEventListener("change", () => { fit(); update(); }, { signal });

  function goTo(el: HTMLElement, smooth = true) {
    const behavior: ScrollBehavior = smooth && !reduce.matches ? "smooth" : "auto";
    if (framed.matches) viewport.scrollTo({ top: Math.max(0, el.offsetTop - 8), behavior });
    else el.scrollIntoView({ behavior, block: "start" });
  }
  steps.forEach((a, i) => a.addEventListener("click", (e) => {
    e.preventDefault(); pinned = i; update(); goTo($("#" + a.dataset.goto));
  }, { signal }));
  const unpin = () => { if (pinned >= 0) { pinned = -1; onScroll(); } };
  for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) viewport.addEventListener(type, unpin, { passive: true, signal });

  ctx.onDispose(() => {
    html.style.removeProperty("--s");
    const fig = ctx.state.lockFig;
    if (fig && fig !== true) (fig as HairlineFigure).destroy();
    ctx.state.lockFig = null;
  });

  return {
    fit,
    update,
    goTo,
    /** Light step `i` and keep it lit until the visitor scrolls the phone. */
    pin(i: number) { pinned = i; update(); },
  };
}
