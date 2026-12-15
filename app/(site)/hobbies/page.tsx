// app/(site)/hobbies/page.tsx
// The old /hobbies address: the checkout, scrolled to Add-ons.

import type { Metadata } from "next";
import Checkout from "@/components/checkout/Checkout";

export const metadata: Metadata = { title: "Hobbies" };

export default function Page() {
  return <Checkout entry="hobbies" />;
}
