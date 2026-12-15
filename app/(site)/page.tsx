// app/(site)/page.tsx
// The site: a phone running a checkout. The old addresses (/experience, /projects, /hobbies,
// /insights, /what-is-this) render the same checkout, landed on their part of it.

import Checkout from "@/components/checkout/Checkout";

export default function Home() {
  return <Checkout />;
}
