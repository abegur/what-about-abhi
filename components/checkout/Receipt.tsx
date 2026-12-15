// components/checkout/Receipt.tsx
// What Get in touch opens: the contact details, styled as an order receipt.

import { receipt } from "@/lib/data";
import { CheckIcon } from "./icons";

export default function Receipt() {
  return (
    <section className="receipt" id="receipt" aria-labelledby="receipt-title" aria-hidden="true">
      <span className="check" aria-hidden="true"><CheckIcon /></span>
      <h3 id="receipt-title" tabIndex={-1}>{receipt.title}</h3>
      <p className="receipt__lede">{receipt.lede}</p>
      <dl className="slip" id="contact">
        <div><dt>Email</dt><dd><a className="link" href={`mailto:${receipt.email}`} data-track="contact_click" data-track-channel="email">{receipt.email}</a></dd></div>
        <div><dt>LinkedIn</dt><dd><a className="link" href={receipt.linkedin.href} data-track="contact_click" data-track-channel="linkedin">{receipt.linkedin.label}</a></dd></div>
        <div><dt>City</dt><dd>{receipt.city}</dd></div>
      </dl>
      <button className="btn btn--ghost btn--block" type="button" id="receipt-back">Back to checkout</button>
    </section>
  );
}
