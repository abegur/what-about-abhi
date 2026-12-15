// app/(site)/insights/page.tsx
// The old /insights address: the checkout, with the Track your order sheet open.

import type { Metadata } from "next";
import Checkout from "@/components/checkout/Checkout";

export const metadata: Metadata = { title: "Insights" };

export default function Page() {
  return <Checkout entry="insights" />;
}
