// app/(site)/experience/page.tsx
// The old /experience address: the checkout, scrolled to Pay with (the wallet of roles).

import type { Metadata } from "next";
import Checkout from "@/components/checkout/Checkout";

export const metadata: Metadata = { title: "Experience" };

export default function Page() {
  return <Checkout entry="experience" />;
}
