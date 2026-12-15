// components/checkout/sections.tsx
// The checkout's sections inside the phone, top to bottom. Markup and classes match
// prototypes/checkout/index.html exactly, so app/(site)/checkout.css styles them unchanged.
// Every button with data-pane opens that pane in the sheet (behavior/sheet.ts).
// data-track names the analytics event an element sends, and data-track-* its details
// (prototypes/checkout/TRACKING.md; sent by behavior/track.ts).

import type { CSSProperties } from "react";
import { addons, order, shelf, summary, trackOrder, wallet } from "@/lib/data";
import Thread from "./Thread";
import { TickIcon, TileArt, WaveIcon } from "./icons";

export function CheckoutHead() {
  return (
    <div className="co-head">
      <h2>Checkout</h2>
      <span className="merchant"><b aria-hidden="true">ab</b>abhi begur</span>
      <button className="help" type="button" data-pane="help" data-track="help_open" aria-haspopup="dialog" aria-label="What is this?">?</button>
    </div>
  );
}

export function OrderSection() {
  return (
    <section className="co-sec" id="s-order" aria-labelledby="h-order">
      <h3 id="h-order">Your order</h3>
      <div className="item">
        <span className="item__img" aria-hidden="true">ab.</span>
        <span><span className="item__name">{order.name}</span><br /><span className="item__sub">{order.role}</span></span>
        <span className="item__price">{order.status}</span>
      </div>
      <details className="about" id="about-section" data-track="about_open">
        <summary>{order.aboutTitle}<span className="plus" aria-hidden="true"></span></summary>
        <Thread text={order.about} />
      </details>
      <div className="shipto"><span>Ship to</span><b>{order.shipTo}</b></div>

      <h3 className="sub" id="h-add">Add to your order</h3>
      <ul className="shelf" id="projects" aria-labelledby="h-add">
        {shelf.map((p) => (
          <li key={p.id}>
            <button className="tile" type="button" data-pane={p.id} data-track="project_open" data-track-project={p.id} aria-haspopup="dialog">
              <span className={`tile__art card--${p.finish}`} aria-hidden="true"><TileArt art={p.art} /></span>
              <span className="tile__name">{p.name}</span><span className="tile__year">{p.year}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function AddonsSection() {
  return (
    <section className="co-sec" id="s-addons" aria-labelledby="h-addons">
      <h3 id="h-addons">Add-ons</h3>
      <ul className="addons" id="hobbies">
        {addons.map((a) => (
          <li key={a.id}>
            <details className="addon" data-track="addon_open" data-track-addon={a.id}>
              <summary>
                <span className="tick" aria-hidden="true"><TickIcon /></span>
                <span className="addon__name">{a.name}</span>
                <span className="addon__inc">Included</span>
              </summary>
              <Thread text={a.detail} />
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function WalletSection() {
  const first = wallet[0];
  return (
    <section className="co-sec" id="s-pay" aria-labelledby="h-pay">
      <h3 id="h-pay">Pay with</h3>
      <ul className="wallet" id="wallet">
        {wallet.map((c, i) => (
          <li key={c.id} style={{ "--i": i } as CSSProperties}>
            <button className={`card card--${c.finish}`} type="button" data-pane={c.id} data-track="experience_open" data-track-card={c.id} data-name={c.name} data-read={c.readout} aria-haspopup="dialog" aria-label={c.label}>
              <span className="card__face"><span className="card__tilt">
                <span className="card__name">{c.name}</span>
                {c.tag && <span className="card__tag">{c.tag}</span>}
                <span className="card__chip" aria-hidden="true"></span>
                <span className="card__num" aria-hidden="true">•••• {c.digits}</span>
                {c.wave && <WaveIcon />}
              </span></span>
            </button>
          </li>
        ))}
      </ul>
      <p className="readout" id="readout"><b>{first.name}</b><span>{first.readout}</span></p>
    </section>
  );
}

export function SummarySection() {
  return (
    <section className="co-sec" id="s-total" aria-labelledby="h-total">
      <div className="co-sec__head"><h3 id="h-total">Summary</h3><div className="lock hl" id="lock"></div></div>
      <details className="promo" data-track="promo_open">
        <summary>Promo code<span className="plus" aria-hidden="true"></span></summary>
        <form id="promo-form" autoComplete="off">
          <input id="promo-input" name="code" aria-label="Promo code" placeholder="Enter code" maxLength={24} spellCheck={false} />
          <button className="btn btn--ghost btn--sm" type="submit">Apply</button>
        </form>
        <p className="promo__out" id="promo-out" aria-live="polite"></p>
      </details>
      <dl className="summary">
        {summary.rows.map((r) => (
          <div key={r.label}><dt>{r.label}</dt><dd>{r.value}</dd></div>
        ))}
        <div id="promo-row" hidden><dt>{summary.promoRow.label} <span className="code">{summary.promoCode}</span></dt><dd>{summary.promoRow.value}</dd></div>
        <div className="total"><dt>Total</dt><dd>{summary.total}</dd></div>
      </dl>
      <button className="btn btn--primary btn--block" type="button" id="pay" data-pay-btn data-track="checkout" data-track-from="summary">{summary.cta}</button>
      <p className="fine">{summary.fine}</p>
    </section>
  );
}

export function TrackSection() {
  return (
    <section className="co-sec" id="s-track" aria-label={trackOrder.title}>
      <button className="trackrow" type="button" data-pane="insights" data-track="track_order_open" aria-haspopup="dialog">
        <span className="live" aria-hidden="true"></span>
        <span><b>{trackOrder.title}</b><small>{trackOrder.sub}</small></span>
        <span className="chev" aria-hidden="true"></span>
      </button>
    </section>
  );
}

/** The bar pinned to the bottom of the phone on small screens. */
export function PayBar() {
  return (
    <div className="paybar">
      <div className="paybar__total"><span className="small muted">Total</span><b>{summary.total}</b></div>
      <button className="btn btn--primary" type="button" data-pay-btn data-track="checkout" data-track-from="paybar">{summary.cta}</button>
    </div>
  );
}
