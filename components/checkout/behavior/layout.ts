// components/checkout/behavior/layout.ts
// The phone fits the window, scrolls on its own, and the steps on the left follow it and jump it.
// Scrolling beside the phone moves it one section at a time, and the phone powers on once per visit (laptop).
// Also the laptop nudges toward the phone: a peek, an iPhone-style scroll bar, a scroll hint and the section ping.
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
    e.preventDefault(); pinned = i; update(); goTo($("#" + a.dataset.goto)); fromSide(i);
  }, { signal }));
  const unpin = () => { if (pinned >= 0) { pinned = -1; onScroll(); } };
  for (const type of ["wheel", "touchstart", "keydown", "pointerdown"]) viewport.addEventListener(type, unpin, { passive: true, signal });

  // ── Power-on (laptop, once per visit): the ab. mark loads, a tick draws, a welcome, then the screen slides up.
  // The CSS plays it; this ends it early on a tap, a scroll or a key, and remembers it for the visit.
  const boot = $("#boot");
  const booting = () => framed.matches && !reduce.matches && !html.classList.contains("booted");
  function endBoot() {
    if (html.classList.contains("booted")) return;
    html.classList.add("booted"); try { sessionStorage.setItem("ab_booted", "1"); } catch {}
    ctx.later(peek, 350); ctx.later(() => showCue(), 1700); // then the phone shows it can be scrolled: a peek, then the hint
  }
  boot.addEventListener("animationend", (e) => { if (e.target === boot) endBoot(); }, { signal });
  boot.addEventListener("pointerdown", endBoot, { signal });

  // ── Nudges toward the phone (laptop): a small scroll hint inside it, shown after the welcome and whenever the
  // steps or the space beside the phone move it, until the visitor scrolls or taps the phone themselves.
  // The section reached from outside the phone pings, like the ?, so the eye lands on the phone.
  const cue = $("#cue");
  let phoneUsed = false, cueTimer = 0, pingToken = 0;
  try { phoneUsed = Boolean(sessionStorage.getItem("ab_phone")); } catch {}
  function showCue(ms = 4200) {
    if (phoneUsed || !framed.matches || html.classList.contains("is-locked")) return;
    cue.classList.add("is-on"); ctx.cancelLater(cueTimer); cueTimer = ctx.later(() => cue.classList.remove("is-on"), ms);
  }
  function usedPhone() {
    if (phoneUsed) return;
    phoneUsed = true; cue.classList.remove("is-on"); html.classList.add("phone-used"); try { sessionStorage.setItem("ab_phone", "1"); } catch {}
  }
  if (phoneUsed) html.classList.add("phone-used"); // the scroll cursor over the phone is only for visitors who have not used it yet
  for (const type of ["wheel", "touchstart", "pointerdown"]) viewport.addEventListener(type, usedPhone, { passive: true, signal });
  function afterScroll(fn: () => void) { // once the phone's scroll comes to rest (or straight away if it does not move)
    let t = ctx.later(done, 150);
    function onMove() { ctx.cancelLater(t); t = ctx.later(done, 120); }
    function done() { viewport.removeEventListener("scroll", onMove); fn(); }
    viewport.addEventListener("scroll", onMove, { passive: true, signal });
  }
  function ping(section: HTMLElement) {
    const el = section.querySelector<HTMLElement>("h3, .trackrow");
    if (!el) return;
    el.classList.remove("is-pinged"); void el.offsetWidth; el.classList.add("is-pinged");
    el.addEventListener("animationend", (e) => { if (e.target === el && e.pseudoElement === "::after") el.classList.remove("is-pinged"); }, { signal });
  }
  function fromSide(i: number) {
    const token = ++pingToken;
    afterScroll(() => { if (token !== pingToken) return; ping($("#" + steps[i].dataset.goto)); showCue(); });
  }

  // ── It scrolls (laptop, Abhi's picks 2026-12-15): an iPhone-style scroll bar shows while the phone scrolls, and the
  // screen peeks down and back once after the welcome. (The pointer over the phone lifts it and shows a scroll cursor: CSS.)
  const sbar = $("#sbar"), content = $("#content"), PEEK = 120;
  let sbarTimer = 0;
  function barGeometry() {
    const view = viewport.clientHeight, full = viewport.scrollHeight, room = full - view, track = view - 30;
    const h = Math.max(36, (track * view) / full), per = room > 0 ? (track - h) / room : 0;
    return { h, at: per * Math.min(room, Math.max(0, viewport.scrollTop)), per };
  }
  function flashBar(ms = 900) {
    if (!framed.matches) return;
    const g = barGeometry();
    sbar.style.height = g.h + "px"; sbar.style.transform = "translateY(" + g.at + "px)";
    sbar.classList.add("is-on"); ctx.cancelLater(sbarTimer); sbarTimer = ctx.later(() => sbar.classList.remove("is-on"), ms);
  }
  viewport.addEventListener("scroll", () => flashBar(), { passive: true, signal });
  function peek() {
    if (phoneUsed || !framed.matches || reduce.matches || viewport.scrollTop > 4 || html.classList.contains("is-locked")) return;
    content.style.setProperty("--peek", -PEEK + "px"); sbar.style.setProperty("--peek-bar", barGeometry().per * PEEK + "px");
    content.classList.add("is-peeking"); sbar.classList.add("is-peeking"); flashBar(1500);
    content.addEventListener("animationend", () => { content.classList.remove("is-peeking"); sbar.classList.remove("is-peeking"); }, { once: true, signal });
  }

  // ── Scrolling beside the phone moves it one section per swipe (Abhi, 2026-12-15; retuned the same day: it was
  // too hard to move, and scrolling back up felt stuck). A swipe counts once it pushes a little; the glide a
  // trackpad keeps sending after it is ignored. A new swipe counts as soon as the scrolling pauses, picks up
  // again, or turns around, so quick swipes and scrolling back up register straight away.
  const PUSH = 12, PAUSE = 140, RAMP = 200, AFTER = 350, TURN = 150;
  let pushed = 0, lastWheel = -1e4, lastStep = -1e4, lastDir = 0, armed = false, fresh = false, need = AFTER;
  let recent: number[] = [];
  function stepBy(dir: number) {
    const from = activeStep(), to = Math.max(0, Math.min(steps.length - 1, from + dir));
    if (to === from) return;
    pinned = to; update(); goTo($("#" + steps[to].dataset.goto)); fromSide(to);
  }
  addEventListener("wheel", (e) => {
    if (!framed.matches || e.ctrlKey || viewport.contains(e.target as Node) || html.classList.contains("is-locked")) return;
    const d = e.deltaY * (e.deltaMode === 1 ? 20 : e.deltaMode === 2 ? innerHeight : 1);
    if (!d || Math.abs(e.deltaX) > Math.abs(d)) return;
    const now = performance.now(), size = Math.abs(d), dir = Math.sign(d), since = now - lastStep;
    const paused = now - lastWheel > PAUSE, turned = !paused && lastDir !== 0 && dir !== lastDir;
    const rising = !paused && since > RAMP && recent.length >= 2 && size >= 6 && size > Math.min(...recent) * 2 + 3;
    recent = paused ? [size] : [...recent, size].slice(-4);
    lastWheel = now; lastDir = dir;
    if (booting()) { endBoot(); armed = fresh = false; lastStep = now; return; } // this scroll only skips the welcome
    if (turned) { fresh = true; need = TURN; armed = false; }
    else if (!armed && (paused || rising)) { if (!fresh) need = AFTER; fresh = true; } // a swipe still speeding up is not a second swipe
    if (fresh && !armed && since >= need) { armed = true; fresh = false; pushed = 0; }
    if (!armed) return;
    pushed += d;
    if (Math.abs(pushed) < PUSH) return;
    armed = fresh = false; lastStep = now;
    stepBy(dir);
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
