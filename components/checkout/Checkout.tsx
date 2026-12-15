// components/checkout/Checkout.tsx
// The whole site: an intro with the checkout steps, and a phone running the checkout.
// Rendered on the server from lib/data.ts; CheckoutController switches the behaviour on.
// `entry` lands a visitor on part of the checkout (Phase 4 gives each old address one).

import Link from "next/link";
import { checkoutSteps, funFacts, help, intro, shelf, summary, trackOrder, wallet, type StepId } from "@/lib/data";
import CheckoutController from "./CheckoutController";
import type { Entry } from "./behavior";
import { AddonsSection, CheckoutHead, OrderSection, PayBar, SummarySection, TrackSection, WalletSection } from "./sections";
import Receipt from "./Receipt";
import Sheet from "./Sheet";

/** The section each step jumps to (ids kept from the prototype). */
const SECTION_ID: Record<StepId, string> = { order: "s-order", addons: "s-addons", pay: "s-pay", summary: "s-total", track: "s-track" };

function Steps() {
  return (
    <ol className="steps" aria-label="Checkout steps">
      {checkoutSteps.map((s) => (
        <li key={s.step}>
          <a href={`#${SECTION_ID[s.step]}`} data-goto={SECTION_ID[s.step]}><span>{s.label}</span></a>
        </li>
      ))}
    </ol>
  );
}

function Phone() {
  return (
    <div className="phone-slot">
      <div className="phone">
        <div className="screen" id="screen">
          <div className="island" aria-hidden="true"></div>
          <div className="statusbar" aria-hidden="true">
            <span>11:11</span>
            <span className="statusbar__icons"><span className="bars"><i></i><i></i><i></i><i></i></span><span className="battery"></span></span>
          </div>

          <div className="viewport" id="viewport">
            <div className="content" id="content">
              <CheckoutHead />
              <OrderSection />
              <AddonsSection />
              <WalletSection />
              <SummarySection />
              <TrackSection />
            </div>
          </div>

          <PayBar />
          <div className="scrim" id="scrim"></div>
          <Sheet />
          <Receipt />
          <div className="homebar" aria-hidden="true"></div>
        </div>
      </div>
    </div>
  );
}

export default function Checkout({ entry }: { entry?: Entry }) {
  // Each pane's Hairline figure, keyed by the pane's id
  const figures = Object.fromEntries([
    ...wallet.map((c) => [c.id, c.figure]),
    ...shelf.map((p) => [p.id, p.figure]),
    ["insights", trackOrder.figure],
    ["help", help.figure],
  ]);

  return (
    <>
      <header className="container top">
        <Link className="wordmark" href="/" aria-label="Abhi Begur, home">ab.</Link>
      </header>

      <main className="container stage">
        <section id="hero-section" className="intro">
          <h1>{intro.heading}</h1>
          <p className="lead">{intro.lead.before}<span className="code">{summary.promoCode}</span>{intro.lead.after}</p>
          <Steps />
        </section>
        <Phone />
      </main>

      <CheckoutController
        entry={entry}
        figures={figures}
        lock={summary.lock}
        promo={{ code: summary.promoCode, applied: summary.promoApplied, invalid: summary.promoInvalid }}
        facts={funFacts}
        steps={checkoutSteps.map((s) => ({ step: s.step, section: SECTION_ID[s.step] }))}
      />
    </>
  );
}
