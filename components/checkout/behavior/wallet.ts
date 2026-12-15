// components/checkout/behavior/wallet.ts
// Hover lifts a card; its neighbours answer later the farther they are (Hairline rule 02).
// The card under a fine pointer tilts toward it on a spring (rule 08). On a phone the wallet
// swipes, and the card that settles in view is the one the read-out names.
// Ported from the prototype's light(), aimTilt(), springStep() and the carousel observer.

import { $, $$, type Ctx } from "./ctx";

export function setupWallet(ctx: Ctx) {
  const { carousel, finePointer, reduce, signal } = ctx;
  const wallet = $("#wallet"), readout = $("#readout");
  const cards = $$<HTMLButtonElement>(".card", wallet), items = cards.map((c) => c.closest("li")!);
  let lit: number | string = -1;

  function light(a: number, lifting = true) {
    const key = a + (lifting ? "" : "f"); if (key === lit) return;
    lit = key;
    items.forEach((li, i) => {
      const d = a < 0 ? 0 : Math.abs(i - a);
      const lift = a < 0 || !lifting ? 0 : i === a ? (i === 0 ? 8 : 22) : i > a ? Math.max(0, 9 - (i - a) * 3) : 0;
      li.style.setProperty("--lift", lift + "px");
      li.style.setProperty("--delay", d * 45 + "ms");
      li.classList.toggle("is-lit", i === a);
    });
    const c = cards[Math.max(0, a)];
    const b = document.createElement("b"); b.textContent = c.dataset.name ?? "";
    const s = document.createElement("span"); s.textContent = c.dataset.read ?? "";
    readout.replaceChildren(b, s);
  }

  const tilt = { el: null as HTMLElement | null, x: 0, y: 0, vx: 0, vy: 0, tx: 0, ty: 0, raf: 0, last: 0 };
  function aimTilt(card: HTMLElement | null, e?: PointerEvent) {
    if (card && e) {
      const r = card.getBoundingClientRect(); // the button: the rest pose, so the hit area never moves (rule 01)
      const face = card.querySelector<HTMLElement>(".card__tilt");
      if (tilt.el && tilt.el !== face) { tilt.el.style.removeProperty("--rx"); tilt.el.style.removeProperty("--ry"); }
      tilt.el = face;
      tilt.tx = -((e.clientY - r.top) / r.height - 0.5) * 10;
      tilt.ty = ((e.clientX - r.left) / r.width - 0.5) * 12;
    } else { tilt.tx = 0; tilt.ty = 0; }
    if (!tilt.raf) { tilt.last = performance.now(); tilt.raf = ctx.frame(springStep); }
  }
  function springStep(t: number) {
    const dt = Math.min(0.032, (t - tilt.last) / 1000); tilt.last = t;
    const ax = -100 * (tilt.x - tilt.tx) - 18 * tilt.vx, ay = -100 * (tilt.y - tilt.ty) - 18 * tilt.vy;
    tilt.vx += ax * dt; tilt.vy += ay * dt; tilt.x += tilt.vx * dt; tilt.y += tilt.vy * dt;
    if (tilt.el) { tilt.el.style.setProperty("--rx", tilt.x.toFixed(2) + "deg"); tilt.el.style.setProperty("--ry", tilt.y.toFixed(2) + "deg"); }
    const moving = Math.abs(tilt.x - tilt.tx) + Math.abs(tilt.y - tilt.ty) + Math.abs(tilt.vx) + Math.abs(tilt.vy) > 0.02;
    tilt.raf = moving ? ctx.frame(springStep) : 0;
    if (!moving && !tilt.tx && !tilt.ty && tilt.el) { tilt.el.style.removeProperty("--rx"); tilt.el.style.removeProperty("--ry"); tilt.el = null; }
  }

  cards.forEach((card, i) => {
    card.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch" && !carousel.matches) light(i); }, { signal });
    card.addEventListener("focus", () => { if (!carousel.matches) light(i, false); }, { signal }); // keyboard: the card holds still under its ring; the read-out names it
    card.addEventListener("pointermove", (e) => { if (finePointer.matches && !reduce.matches && !carousel.matches) aimTilt(card, e); }, { signal });
    card.addEventListener("pointerleave", () => { if (tilt.el) aimTilt(null); }, { signal });
  });
  wallet.addEventListener("pointerleave", () => { if (!carousel.matches) light(-1); }, { signal });
  wallet.addEventListener("focusout", (e) => { if (!carousel.matches && !wallet.contains(e.relatedTarget as Node | null)) light(-1); }, { signal });

  const io = new IntersectionObserver((es) => {
    if (!carousel.matches) return;
    for (const e of es) if (e.isIntersecting) light(items.indexOf(e.target as HTMLLIElement));
  }, { root: wallet, threshold: 0.6 });
  items.forEach((li) => io.observe(li));
  carousel.addEventListener("change", () => { lit = -2; light(carousel.matches ? 0 : -1); }, { signal });
  if (carousel.matches) light(0);

  ctx.onDispose(() => {
    io.disconnect();
    tilt.el?.style.removeProperty("--rx"); tilt.el?.style.removeProperty("--ry");
  });
}
