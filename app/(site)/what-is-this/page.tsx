// app/(site)/what-is-this/page.tsx
// The old /what-is-this address: the checkout, with the What is this? sheet open.

import type { Metadata } from "next";
import Checkout from "@/components/checkout/Checkout";

export const metadata: Metadata = { title: "What Is This?" };

export default function Page() {
  return <Checkout entry="what-is-this" />;
}
