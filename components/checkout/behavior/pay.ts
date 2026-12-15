// components/checkout/behavior/pay.ts
// The promo code is the easter egg: its summary row stays hidden until someone types it. Paying means getting in touch: the padlock opens as you
// reach for the button, a beat of processing, then the receipt with the contact details.
// Ported from the prototype's promo, nearLock(), openReceipt(), closeReceipt() and pay buttons.

import { $, $$, type Ctx } from "./ctx";

export type PromoText = { code: string; applied: string; invalid: string };

export function setupPay(ctx: Ctx, promo: PromoText, facts: string[], sheet: { closeSheet: () => void; isOpen: () => boolean }) {
  const { reduce, signal } = ctx;
  const lock = $("#lock"), pay = $<HTMLButtonElement>("#pay"), receipt = $("#receipt");

  $<HTMLFormElement>("#promo-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const code = $<HTMLInputElement>("#promo-input").value.trim().toUpperCase();
    if (!code) return;
    const found = code === promo.code; // the row stays hidden until someone types the code
    if (found) $<HTMLElement>("#promo-row").hidden = false;
    $("#promo-out").textContent = found ? promo.applied : promo.invalid + facts[Math.floor(Math.random() * facts.length)];
  }, { signal });

  const nearLock = (on: boolean) => {
    const fig = ctx.state.lockFig;
    if (!fig || fig === true) return;
    if (!on) { lock.dispatchEvent(new PointerEvent("pointerleave", { pointerType: "mouse" })); return; }
    const r = lock.getBoundingClientRect();
    lock.dispatchEvent(new PointerEvent("pointermove", { pointerType: "mouse", clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
  };
  pay.addEventListener("pointerenter", () => nearLock(true), { signal }); pay.addEventListener("focus", () => nearLock(true), { signal });
  pay.addEventListener("pointerleave", () => nearLock(false), { signal }); pay.addEventListener("blur", () => nearLock(false), { signal });

  let payOpener: HTMLElement | null = null;
  function openReceipt(from?: HTMLElement | null) {
    payOpener = from ?? null;
    sheet.closeSheet();
    receipt.setAttribute("aria-hidden", "false"); receipt.classList.add("is-open"); ctx.setLock();
    $("#receipt-title").focus({ preventScroll: true });
  }
  function closeReceipt() {
    receipt.classList.remove("is-open"); receipt.setAttribute("aria-hidden", "true"); ctx.setLock();
    nearLock(false);
    (payOpener ?? pay).focus({ preventScroll: true });
  }

  $$<HTMLButtonElement>("[data-pay-btn]").forEach((btn) => btn.addEventListener("click", () => {
    if (btn.getAttribute("aria-busy") === "true") return;
    // Keep the button's own text node so React's copy of it stays the one on the page
    const own = [...btn.childNodes];
    const spinner = document.createElement("span");
    spinner.className = "spinner"; spinner.setAttribute("aria-hidden", "true");
    btn.setAttribute("aria-busy", "true");
    btn.replaceChildren(spinner, "Processing");
    ctx.later(() => { btn.removeAttribute("aria-busy"); btn.replaceChildren(...own); openReceipt(btn); }, reduce.matches ? 300 : 900);
  }, { signal }));
  $("#receipt-back").addEventListener("click", closeReceipt, { signal });
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (sheet.isOpen()) sheet.closeSheet(); else if (receipt.classList.contains("is-open")) closeReceipt();
  }, { signal });

  ctx.onDispose(() => {
    receipt.classList.remove("is-open"); receipt.setAttribute("aria-hidden", "true");
    $$<HTMLButtonElement>("[data-pay-btn][aria-busy]").forEach((b) => b.removeAttribute("aria-busy"));
  });

  return { openReceipt };
}

