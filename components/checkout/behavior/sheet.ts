// components/checkout/behavior/sheet.ts
// Every detail opens in the sheet, one pane at a time, each with a Hairline figure that answers
// the pointer. Selecting a card or project tile lifts it out of its slot and flies it into the
// sheet's header while the sheet rises; closing flies it home (Hairline 01: the hit area never
// moves, a stand-in travels). Swipe the sheet down to close it.
// Ported from the prototype's figure(), tour(), flyIn(), flyHome(), reveal(), openPane(), closeSheet().

import type { Figure } from "@/lib/data";
import { $, $$, draw, EASE, hairline, type Ctx, type HairlineFigure } from "./ctx";

type Stage = { host: HTMLElement; fixed: boolean; map: (r: DOMRect) => { x: number; y: number; w: number; h: number } };
type Flight = { btn: HTMLElement; art: HTMLElement; mini: HTMLElement; id: string; ghost: HTMLElement | null; anim: Animation | null };

export function setupSheet(ctx: Ctx, figures: Record<string, Figure>, resetDropdown: (d: HTMLDetailsElement) => void) {
  const { framed, reduce, signal } = ctx;
  const sheet = $<HTMLDialogElement>("#sheet"), scrim = $("#scrim"), sheetBody = $("#sheet-body");
  const drawn: Record<string, HairlineFigure> = {};
  let opener: HTMLElement | null = null;
  let flight: Flight | null = null;

  async function figure(id: string) {
    const host = $(`.pane[data-pane="${id}"] .pane__fig`);
    if (host && !drawn[id] && figures[id]) {
      const lib = await hairline();
      if (signal.aborted || drawn[id]) return host;
      drawn[id] = draw(lib, figures[id].name, host, { intensity: 0.7, theme: "dark", label: figures[id].label });
    }
    return host;
  }

  // Once, as a pane opens, a ghost hand crosses the figure so it is plain the drawing answers.
  function tour(host: HTMLElement | null) {
    if (!host || reduce.matches || host.matches(":hover")) return;
    let start = 0;
    const step = (t: number) => {
      if (!sheet.open || host.closest<HTMLElement>(".pane")!.hidden || host.matches(":hover")) return;
      start ||= t + 450;
      if (t < start) { ctx.frame(step); return; }
      const p = Math.min(1, (t - start) / 1600), r = host.getBoundingClientRect();
      host.dispatchEvent(new PointerEvent("pointermove", { pointerType: "mouse", clientX: r.left + r.width * (0.25 + 0.5 * p), clientY: r.top + r.height * (0.3 + 0.4 * p) }));
      if (p < 1) ctx.frame(step); else host.dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse" }));
    };
    ctx.frame(step);
  }

  const artOf = (b?: HTMLElement | null) => (b?.matches?.(".card") ? $(".card__tilt", b) : b?.matches?.(".tile") ? $(".tile__art", b) : null);
  const T = (x: number, y: number, s: number) => `translate(${x}px, ${y}px) scale(${s})`;

  function stageFor(): Stage { // where the stand-in lives, and how to turn a window rect into its coordinates
    if (framed.matches) {
      const screen = $("#screen"), sr = screen.getBoundingClientRect(), s = sr.width / screen.offsetWidth;
      return { host: screen, fixed: false, map: (r) => ({ x: (r.left - sr.left) / s, y: (r.top - sr.top) / s, w: r.width / s, h: r.height / s }) };
    }
    return { host: document.body, fixed: true, map: (r) => ({ x: r.left, y: r.top, w: r.width, h: r.height }) };
  }
  function standIn(btn: HTMLElement, art: HTMLElement, st: Stage, box: { w: number; h: number }) {
    const g = document.createElement("div");
    g.className = "standin" + (st.fixed ? " standin--fixed" : "");
    g.setAttribute("aria-hidden", "true");
    for (const c of [...btn.classList, ...art.classList]) if (c.startsWith("card--")) g.classList.add(c);
    const face = art.cloneNode(true) as HTMLElement;
    face.removeAttribute("style");
    g.append(face);
    Object.assign(g.style, { width: box.w + "px", height: box.h + "px" });
    st.host.append(g);
    return g;
  }
  // the face's words and marks fade as it shrinks to the plain swatch in the header (and come back on the way home)
  function fadeMarks(face: HTMLElement, art: HTMLElement, show: boolean, timing: KeyframeAnimationOptions) {
    const c = getComputedStyle(art).color, o = show ? [0, 0, 1] : [1, 1, 0];
    face.animate({ color: show ? ["transparent", "transparent", c] : [c, c, "transparent"], offset: [0, show ? 0.3 : 0.45, 1] }, timing);
    ([...face.children] as HTMLElement[]).forEach((ch) => ch.animate({ opacity: o, offset: [0, show ? 0.3 : 0.45, 1] }, timing));
  }

  function flyIn(btn: HTMLElement | null, id: string) {
    const art = artOf(btn), mini = $(`.pane[data-pane="${id}"] .mini`, sheet);
    if (!btn || !art || !mini || reduce.matches) return;
    const st = stageFor();
    const a = st.map(art.getBoundingClientRect());
    sheet.style.transition = "none"; sheet.classList.add("is-open"); // read where the header lands once the sheet is up
    const b = st.map(mini.getBoundingClientRect());
    sheet.classList.remove("is-open"); void sheet.offsetHeight; sheet.style.transition = "";
    const g = standIn(btn, art, st, a), face = g.firstElementChild as HTMLElement, k = b.w / a.w, up = 1.04;
    const r0 = parseFloat(getComputedStyle(art).borderTopLeftRadius), r1 = parseFloat(getComputedStyle(mini).borderTopLeftRadius) / k;
    art.style.opacity = "0"; mini.style.opacity = "0";
    const timing: KeyframeAnimationOptions = { duration: 860, fill: "forwards" };
    const PICK = "cubic-bezier(0.2, 0.8, 0.2, 1)";
    const anim = g.animate([
      { transform: T(a.x, a.y, 1), easing: PICK },
      { transform: T(a.x - (a.w * (up - 1)) / 2, a.y - (a.h * (up - 1)) / 2 - 14, up), offset: 0.18, easing: EASE }, // picked up
      { transform: T(b.x, b.y, k) },
    ], timing);
    face.animate([{ borderRadius: r0 + "px", easing: PICK }, { borderRadius: r0 + "px", offset: 0.18, easing: EASE }, { borderRadius: r1 + "px" }], timing);
    fadeMarks(face, art, false, timing);
    flight = { btn, art, mini, id, ghost: g, anim };
    anim.onfinish = () => { g.remove(); mini.style.opacity = ""; if (flight) { flight.ghost = null; flight.anim = null; } };
  }

  function flyHome() {
    const f = flight;
    flight = null;
    if (!f) return;
    f.anim?.cancel(); f.ghost?.remove(); f.mini.style.opacity = "";
    const settle = () => { f.art.style.opacity = ""; };
    const mr = f.mini.getBoundingClientRect(), br = sheetBody.getBoundingClientRect();
    const showing = $(".pane:not([hidden])", sheet)?.dataset.pane === f.id && mr.bottom > br.top && mr.top < br.bottom;
    if (reduce.matches || !showing) { // the header is out of sight: the card just fades back into its slot
      settle();
      if (!reduce.matches) f.art.animate({ opacity: [0, 1] }, { duration: 320, delay: 160, easing: "ease-out", fill: "backwards" });
      return;
    }
    const st = stageFor(), a = st.map(mr), b = st.map(f.art.getBoundingClientRect());
    const g = standIn(f.btn, f.art, st, b), face = g.firstElementChild as HTMLElement, k = a.w / b.w;
    const r0 = parseFloat(getComputedStyle(f.art).borderTopLeftRadius), r1 = parseFloat(getComputedStyle(f.mini).borderTopLeftRadius) / k;
    f.mini.style.opacity = "0";
    const timing: KeyframeAnimationOptions = { duration: 600, easing: EASE, fill: "forwards" };
    g.animate({ transform: [T(a.x, a.y, k), T(b.x, b.y, 1)] }, timing).onfinish = () => { settle(); g.remove(); f.mini.style.opacity = ""; };
    face.animate({ borderRadius: [r1 + "px", r0 + "px"] }, timing);
    fadeMarks(face, f.art, true, timing);
  }

  // what is in the sheet arrives just behind the card, one piece after another (Hairline 02: stagger by distance)
  function reveal(id: string, first: boolean) {
    if (reduce.matches) return;
    const pane = $(`.pane[data-pane="${id}"]`, sheet);
    const parts = [$(".pane__head > div", pane), ...([...pane.children] as HTMLElement[]).slice(1).flatMap((el) => (el.matches("ul, ol") ? [...el.children] : [el]))].filter(Boolean) as HTMLElement[];
    parts.forEach((el, i) => el.animate(
      { opacity: [0, 1], transform: ["translateY(16px)", "none"] },
      { duration: 600, delay: (first ? 180 : 40) + Math.min(i, 9) * 45, easing: EASE, fill: "backwards" },
    ));
  }

  function openPane(id: string, from?: HTMLElement | null) {
    if (!$(`.pane[data-pane="${id}"]`, sheet)) return;
    const first = !sheet.open;
    if (first) opener = from ?? null;
    sheet.setAttribute("aria-labelledby", "pane-" + id);
    $$(".pane", sheet).forEach((p) => (p.hidden = p.dataset.pane !== id));
    $$<HTMLDetailsElement>("details[open]", sheet).forEach(resetDropdown);
    if (first) sheet.show();
    sheetBody.scrollTop = 0; ctx.setLock();
    if (first) { flyIn(from ?? null, id); ctx.frame(() => { sheet.classList.add("is-open"); scrim.classList.add("is-on"); }); }
    reveal(id, first);
    $("#pane-" + id).focus({ preventScroll: true });
    figure(id).then(tour);
  }

  function closeSheet() {
    if (!sheet.open) return;
    flyHome();
    sheet.classList.remove("is-open"); scrim.classList.remove("is-on");
    ctx.later(() => { if (!sheet.classList.contains("is-open")) { sheet.close(); ctx.setLock(); } }, reduce.matches ? 0 : 460);
    opener?.focus({ preventScroll: true });
  }

  $$<HTMLButtonElement>("button[data-pane]").forEach((b) => b.addEventListener("click", () => openPane(b.dataset.pane!, b), { signal }));
  $("[data-close]").addEventListener("click", closeSheet, { signal });
  scrim.addEventListener("click", closeSheet, { signal });

  // Swipe the sheet down to close it
  const bar = $(".sheet__bar");
  let drag: { y0: number; t0: number; dy: number } | null = null;
  bar.addEventListener("pointerdown", (e) => {
    if ((e.target as Element).closest("button")) return;
    drag = { y0: e.clientY, t0: performance.now(), dy: 0 };
    bar.setPointerCapture(e.pointerId); sheet.style.transition = "none";
  }, { signal });
  bar.addEventListener("pointermove", (e) => {
    if (!drag) return;
    drag.dy = Math.max(0, e.clientY - drag.y0);
    sheet.style.transform = `translateY(${drag.dy}px)`;
    scrim.style.opacity = String(Math.max(0, 1 - drag.dy / 420));
  }, { signal });
  const release = () => {
    if (!drag) return;
    const fast = drag.dy / Math.max(1, performance.now() - drag.t0) > 0.5;
    // close first, while the sheet still sits where the finger left it, so the card flies home from there
    if (drag.dy > 110 || (fast && drag.dy > 30)) closeSheet();
    sheet.style.transition = ""; sheet.style.transform = ""; scrim.style.opacity = "";
    drag = null;
  };
  bar.addEventListener("pointerup", release, { signal }); bar.addEventListener("pointercancel", release, { signal });

  ctx.onDispose(() => {
    if (flight) { flight.anim?.cancel(); flight.ghost?.remove(); flight.art.style.opacity = ""; flight.mini.style.opacity = ""; }
    $$(".standin").forEach((g) => g.remove());
    Object.values(drawn).forEach((f) => f.destroy());
    if (sheet.open) sheet.close();
    sheet.classList.remove("is-open"); scrim.classList.remove("is-on");
  });

  return { openPane, closeSheet, isOpen: () => sheet.open };
}
