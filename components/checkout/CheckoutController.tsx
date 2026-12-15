"use client";
// components/checkout/CheckoutController.tsx
// Switches on the checkout's behaviour once the server-rendered markup is on the page, and
// tears it all down again on unmount (listeners, timers, observers, figures).
// Renders nothing.

import { useEffect } from "react";
import { setupCheckout, type CheckoutOptions } from "./behavior";

export default function CheckoutController(props: CheckoutOptions) {
  useEffect(() => setupCheckout(props), [props]);
  return null;
}
