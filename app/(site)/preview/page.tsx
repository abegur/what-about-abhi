// app/(site)/preview/page.tsx
// TEMPORARY (Phase 3 of prototypes/checkout/PORT-PLAN.md): the React checkout, checked here
// against the prototype before Phase 4 puts it on / and deletes this page.

import type { Metadata } from "next";
import Checkout from "@/components/checkout/Checkout";

export const metadata: Metadata = {
  title: "Checkout preview",
  robots: { index: false, follow: false },
};

export default function CheckoutPreview() {
  return <Checkout />;
}
