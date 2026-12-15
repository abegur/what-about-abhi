// components/checkout/behavior/layout.ts
// The phone fits the window, scrolls on its own, and the steps on the left follow it and jump it.
// Scrolling beside the phone moves it one section at a time, and the phone powers on once per visit (laptop).
// Also the two one-time thresholds: the wallet deals its cards, the padlock is drawn.
// Ported from the prototype's fit(), inView(), update(), goTo(), step wiring, power-on and wheel stepping.

import type { HairlineFigure } from "./ctx";
import { $, $$, draw, hairline, type Ctx } from "./ctx";
import type { Figure } from "@/lib/data";

const PHONE_W = 415, PHONE_H = 874; // 393 × 852 screen + 11 bezel each side

export function setupLayout(ctx: Ctx, lockFigure: Figure) {
  const { html, framed, reduce, signal } = ctx;
  const stage = $(".stage"), viewport = $("#viewport");
  const steps = $$<HTMLAnchorElement>(".steps a"), stepList = $(".steps");
  const wallet = $("#wallet"), lock = $("#lock");
  let queued = false, pinned = -1;

  // The whole phone always shows: drawn at real size and scaled as one piece to the window's
  // height (and its column's width), whatever the browser's toolbar or zoom leaves.
  function fit() {
    if (!framed.matches) { html.style.removeProperty("--s"); return; }
    const cs = getComputedStyle(stage), px = (v: string) => parseFloat(v) || 0;
    const room = innerHeight - px(cs.paddingTop) - px(cs.paddingBottom) - px(cs.getPropertyValue("--cable-room")); // room under the phone for its cable
    const col = (stage.clientWidth - px(cs.paddingLeft) - px(cs.paddingRight) - px(cs.columnGap)) / 2;
    html.style.setProperty("--s", Math.max(0.4, Math.min(1, room / PHONE_H, col / PHONE_W)).toFixed(3));
  }

  function inView(el: Element, margin = 60) {
    const r = el.getBoundingClientRect();
    const v = framed.matches ? viewport.getBoundingClientRect() : { top: 0, bottom: innerHeight };
    return r.top < v.bottom - margin && r.bottom > v.top;
  }

  function activeStep() {
    if (pinned >= 0) return pinned; // a step you clicked (or scrolled to from beside the phone) stays lit until you scroll the phone yourself
    const y = viewport.scrollTop;
    let active = 0;
    steps.forEach((a, i) => { if ($("#" + a.dataset.goto).offsetTop <= y + viewport.clientHeight * 0.3) active = i; });
    if (y >= viewport.scrollHeight - viewport.clientHeight - 4) active = steps.length - 1;
    return active;
  }

  function update() {
    queued = false;
    if (framed.matches) {
      const active = activeStep();
      steps.forEach((a, i) => {
        if (i === active) a.setAttribute("aria-current", "step"); else a.removeAttribute("aria-current");
        a.classList.toggle("is-done", i < active); // passed steps get a tick
      });
      // the line beside the steps fills down to the current one
      const on = steps[active], pad = parseFloat(getComputedStyle(on).paddingTop) || 0;
      stepList.style.setProperty("--fill", ((on.offsetTop + on.offsetHeight - 2 * pad) / (stepList.clientHeight - 2 * pad)).toFixed(3));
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

  // ── Power-on (laptop, once per visit): a dark screen, the ab. mark, a welcome, then the checkout.
  // The CSS plays it; this ends it early on a tap, a scroll or a key, and remembers it for the visit.
  const boot = $("#boot");
  const booting = () => framed.matches && !reduce.matches && !html.classList.contains("booted");
  function endBoot() { html.classList.add("booted"); try { sessionStorage.setItem("ab_booted", "1"); } catch {} }
  boot.addEventListener("animationend", (e) => { if (e.target === boot) endBoot(); }, { signal });
  boot.addEventListener("pointerdown", endBoot, { signal });

  // ── Scrolling beside the phone moves it one section at a time (Abhi, 2026-12-15: visitors scrolled the page
  // and missed the phone). Deliberately not sensitive: a small nudge does nothing, and one gesture moves one
  // section; then the phone waits for the wheel or trackpad, momentum included, to go still before moving again.
  const PUSH = 30, STILL = 240, HOLD = 900; // px of scroll it takes; ms of stillness that ends a gesture; ms at least between moves
  let pushed = 0, lastWheel = 0, heldUntil = 0, held = false, stillTimer = 0;
  function stepBy(dir: number) {
    const from = activeStep(), to = Math.max(0, Math.min(steps.length - 1, from + dir));
    if (to === from) return;
    pinned = to; update(); goTo($("#" + steps[to].dataset.goto));
  }
  function settle() {
    const wait = heldUntil - performance.now();
    if (wait > 0) stillTimer = ctx.later(settle, wait); else { held = false; pushed = 0; }
  }
  addEventListener("wheel", (e) => {
    if (!framed.matches || e.ctrlKey || viewport.contains(e.target as Node) || html.classList.contains("is-locked")) return;
    const now = performance.now(), gap = now - lastWheel; lastWheel = now;
    ctx.cancelLater(stillTimer); stillTimer = ctx.later(settle, STILL); // every wheel event pushes the release back
    if (booting()) { endBoot(); held = true; heldUntil = now + HOLD; return; } // this scroll skips the welcome and moves nothing
    if (held || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    if (gap > 600) pushed = 0; // after a pause, a new push starts from nothing
    pushed += e.deltaY * (e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? innerHeight : 1);
    if (Math.abs(pushed) < PUSH) return;
    held = true; heldUntil = now + HOLD;
    stepBy(Math.sign(pushed));
  }, { passive: true, signal });
  const KEY_STEP: Record<string, number> = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 };
  addEventListener("keydown", (e) => {
    if (!framed.matches || e.altKey || e.metaKey || e.ctrlKey) return;
    if (booting()) { endBoot(); return; }
    const dir = KEY_STEP[e.key], at = document.activeElement;
    if (!dir || html.classList.contains("is-locked") || $(".phone").contains(at) || /^(INPUT|TEXTAREA|SELECT)$/.test(at?.tagName ?? "")) return;
    e.preventDefault(); stepBy(dir);
  }, { signal });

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
