// app/(site)/preview/page.tsx
// TEMPORARY (Phases 2 and 3 of prototypes/checkout/PORT-PLAN.md): the prototype's markup, shown
// inside the real site's layout, styles and fonts, to check the port against the prototype.
// Phase 3 swaps this markup for the React components; Phase 4 deletes this page when / becomes the checkout.

import { readFileSync } from "node:fs";
import path from "node:path";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout preview",
  robots: { index: false, follow: false },
};

function prototypeMarkup(): string {
  const html = readFileSync(path.join(process.cwd(), "prototypes/checkout/index.html"), "utf8");
  const start = html.indexOf("<body>") + "<body>".length;
  const end = html.indexOf("\n<script>", start);
  return html.slice(start, end);
}

export default function CheckoutPreview() {
  return <div style={{ display: "contents" }} dangerouslySetInnerHTML={{ __html: prototypeMarkup() }} />;
}
