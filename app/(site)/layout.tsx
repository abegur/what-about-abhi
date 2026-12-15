// app/(site)/layout.tsx
// Root layout for the public site: the checkout. Its own root layout, so the checkout's styles
// (checkout.css, ported from prototypes/checkout/) and the dashboard's Tailwind styles never meet.
// Moving between this and the dashboard or exercise tracker is a full page load, by design.

import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Geist_Mono } from "next/font/google";
import AnalyticsProvider from "@/components/AnalyticsProvider";
import "./checkout.css";

// Boska for headings, Satoshi for text (both from Fontshare, files in ./fonts), Geist Mono for figures.
// checkout.css reads the three CSS variables.
const boska = localFont({
  src: "./fonts/Boska-Medium.woff2",
  weight: "500",
  variable: "--font-boska",
  display: "swap",
});

const satoshi = localFont({
  src: [
    { path: "./fonts/Satoshi-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Satoshi-Medium.woff2", weight: "500", style: "normal" },
    { path: "./fonts/Satoshi-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-satoshi",
  display: "swap",
});

const geistMono = Geist_Mono({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export const metadata: Metadata = {
  // Each old address keeps a title of its own (the old menu's words), e.g. "Projects | Abhi Begur"
  title: { default: "Abhi Begur", template: "%s | Abhi Begur" },
  description: "Personal portfolio of a software engineer & creative thinker.",
};

export const viewport: Viewport = {
  themeColor: "#0f0b09",
  viewportFit: "cover",
};

// As in the prototype: mark the page as scripted before it paints, so the wallet starts stacked
// for its deal and the receipt starts hidden. Without JavaScript both simply show as plain content.
// Also before it paints: the phone powers on (laptop) once per visit, and not when the address opens
// part of the checkout straight away ("booted" skips it; "cold" marks the first load of the visit).
const MARK_JS = 'document.documentElement.classList.add("js");' +
  'try { document.documentElement.classList.add(sessionStorage.getItem("ab_booted") || location.pathname !== "/" || location.hash ? "booted" : "cold"); } catch (e) {}';

export default function SiteLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // The font variables sit on <html> because checkout.css defines its font tokens on :root.
    // suppressHydrationWarning: the script above adds the "js" class before React hydrates.
    <html lang="en" className={`${boska.variable} ${satoshi.variable} ${geistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MARK_JS }} />
      </head>
      <body>
        <AnalyticsProvider />
        {children}
      </body>
    </html>
  );
}
