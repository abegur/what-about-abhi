// components/checkout/behavior/dropdowns.ts
// Every dropdown in the checkout opens and closes on the same clock: the box eases to its new
// height while what is inside fades up into place. A thread inside types out its bubbles the
// first time it opens (tap to skip). Ported from the prototype's setOpen() and play().

import { $$, EASE, type Ctx } from "./ctx";

export function setupDropdowns(ctx: Ctx) {
  const { reduce, signal } = ctx;
  const heights = new WeakMap<Element, Animation>(); // a dropdown's height animation
  const fades = new WeakMap<Element, Animation>(); // its contents' fade
  const played = new WeakSet<Element>();
  const finishers = new WeakMap<Element, () => void>();

  function play(ol: HTMLElement) {
    if (played.has(ol)) return;
    played.add(ol);
    if (reduce.matches) return;
    const lis = $$("li", ol), timers: number[] = [];
    const finish = () => {
      timers.forEach(ctx.cancelLater); finishers.delete(ol);
      lis.forEach((li) => { li.classList.remove("is-typing"); li.classList.add("is-shown"); });
      ol.classList.remove("is-playing");
    };
    ol.classList.add("is-playing");
    let t = 350;
    lis.forEach((li) => {
      timers.push(ctx.later(() => li.classList.add("is-typing"), t));
      t += Math.min(800, 300 + (li.textContent ?? "").length * 3.5);
      timers.push(ctx.later(() => { li.classList.remove("is-typing"); li.classList.add("is-shown"); }, t));
      t += 180;
    });
    timers.push(ctx.later(finish, t));
    finishers.set(ol, finish);
    ol.addEventListener("click", finish, { once: true, signal });
  }

  function setOpen(d: HTMLDetailsElement, open: boolean) {
    const summary = d.querySelector<HTMLElement>(":scope > summary")!;
    const kids = ([...d.children] as HTMLElement[]).filter((c) => c !== summary);
    const from = d.offsetHeight; // read before cancelling, so an interrupted move turns around where it is
    heights.get(d)?.cancel(); kids.forEach((k) => fades.get(k)?.cancel());
    const thread = d.querySelector<HTMLElement>(".thread");
    if (open) { d.classList.remove("is-closing"); d.open = true; if (thread) play(thread); }
    else { d.classList.add("is-closing"); if (thread) finishers.get(thread)?.(); }
    const cs = getComputedStyle(d), px = (v: string) => parseFloat(v) || 0;
    const to = open ? d.offsetHeight : summary.offsetHeight + px(cs.paddingTop) + px(cs.paddingBottom) + px(cs.borderTopWidth) + px(cs.borderBottomWidth);
    d.style.overflow = "hidden";
    const h = d.animate({ height: [from + "px", to + "px"] }, { duration: open ? 480 : 320, easing: EASE });
    heights.set(d, h);
    kids.forEach((k) => fades.set(k, open
      ? k.animate({ opacity: [0, 1], transform: ["translateY(-8px)", "none"] }, { duration: 380, delay: 90, easing: EASE, fill: "backwards" })
      : k.animate({ opacity: [1, 0] }, { duration: 160, easing: "ease-out", fill: "forwards" })));
    h.onfinish = () => {
      d.style.overflow = ""; heights.delete(d);
      if (!open) { d.open = false; d.classList.remove("is-closing"); kids.forEach((k) => fades.get(k)?.cancel()); }
    };
  }

  $$<HTMLDetailsElement>(".screen details").forEach((d) => {
    const thread = d.querySelector<HTMLElement>(":scope > .thread-wrap > .thread");
    if (thread) d.addEventListener("toggle", () => { if (d.open) play(thread); }, { signal }); // opens that skip the click below
    d.querySelector(":scope > summary")!.addEventListener("click", (e) => {
      if (reduce.matches) return; // the plain toggle
      e.preventDefault();
      setOpen(d, !d.open || d.classList.contains("is-closing"));
    }, { signal });
  });

  return {
    /** Snap a dropdown shut with no animation (used when the sheet swaps panes). */
    reset(d: HTMLDetailsElement) {
      heights.get(d)?.cancel(); heights.delete(d);
      d.style.overflow = ""; d.classList.remove("is-closing"); d.removeAttribute("open");
    },
  };
}
