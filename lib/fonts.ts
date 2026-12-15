// lib/fonts.ts
// Fonts for the Tailwind pages (dashboard and exercise tracker). globals.css reads the two
// CSS variables: --font-dm-serif for headings (font-serif) and --font-inter for text (font-sans).
// The checkout's own fonts are loaded in app/(site)/layout.tsx.

import { DM_Serif_Display, Inter } from "next/font/google";

export const dmSerif = DM_Serif_Display({
  weight: ["400"],
  subsets: ["latin"],
  variable: "--font-dm-serif",
  display: "swap",
});

export const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
