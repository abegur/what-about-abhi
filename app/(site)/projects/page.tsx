// app/(site)/projects/page.tsx
// The old /projects address: the checkout, scrolled to Add to your order (the project shelf).

import type { Metadata } from "next";
import Checkout from "@/components/checkout/Checkout";

export const metadata: Metadata = { title: "Projects" };

export default function Page() {
  return <Checkout entry="projects" />;
}
