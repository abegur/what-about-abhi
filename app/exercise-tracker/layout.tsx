// app/exercise-tracker/layout.tsx
// Root layout for the training dashboard: the site's Tailwind styles and fonts, no menu.
// Its own root layout keeps it apart from the checkout's styles (app/(site)/layout.tsx).
// No analytics here: the tracker was always excluded from tracking.

import type { Metadata } from "next";
import "../globals.css";
import { dmSerif, inter } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Abhi Begur",
  description: "Personal portfolio of a software engineer & creative thinker.",
};

export default function ExerciseTrackerLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${dmSerif.variable} ${inter.variable} antialiased`}>
        <main>{children}</main>
      </body>
    </html>
  );
}
