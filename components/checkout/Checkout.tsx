// components/checkout/Checkout.tsx
// The whole site: an intro with the checkout steps, and a phone running the checkout.
// Rendered on the server from lib/data.ts; CheckoutController switches the behaviour on.
// `entry` lands a visitor on part of the checkout (Phase 4 gives each old address one).

import Link from "next/link";
import { checkoutSteps, funFacts, help, intro, powerOn, shelf, summary, trackOrder, wallet, type StepId } from "@/lib/data";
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
      {checkoutSteps.map((s, i) => (
        <li key={s.step}>
          {/* data-n: each step's number, written in so a passed step's tick can never shift the others */}
          <a href={`#${SECTION_ID[s.step]}`} data-goto={SECTION_ID[s.step]} data-n={String(i + 1).padStart(2, "0")}><span>{s.label}</span></a>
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
            <span className="statusbar__icons"><span className="bars"><i></i><i></i><i></i><i></i></span><span className="battery"><i className="bolt"></i></span></span>
          </div>
          {/* Power-on (laptop, once per visit): the CSS plays it; behavior/layout.ts ends it early and remembers it */}
          <div className="boot" id="boot" aria-hidden="true">
            <div className="boot__logo"><span className="boot__mark">ab.</span><span className="boot__bar"></span></div>
            <div className="boot__hi">
              <svg className="boot__check" viewBox="0 0 56 56"><circle cx="28" cy="28" r="26" /><path d="M17 29l7.5 7.5L39.5 21" /></svg>
              <p className="boot__title">{powerOn.lines[0]}</p>
              <p className="boot__sub">{powerOn.lines[1]}</p>
            </div>
          </div>

          {/* Laptop nudges toward the phone: a scroll hint, and an iPhone-style scroll bar (behavior/layout.ts) */}
          <div className="cue" id="cue" aria-hidden="true"><span className="cue__mouse"></span></div>
          <span className="sbar" id="sbar" aria-hidden="true"></span>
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
        {/* Plugged in (laptop): inside the phone so it scales with it */}
        <svg className="cable" viewBox="0 0 120 480" aria-hidden="true">
          <path className="cable__cord" d="M60 58 C60 96 64 118 78 150 S104 300 100 480" />
          <rect className="cable__relief" x="50" y="36" width="20" height="28" rx="7" />
          <rect className="cable__plug" x="43" y="0" width="34" height="42" rx="8" />
        </svg>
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
