# Port plan: the checkout into the real site

Branch `checkout-redesign`. Source of truth for the design: `prototypes/checkout/` (index.html, checkout.css, ../kiln/tokens.css, ../kiln/base.css). Tracking spec: `TRACKING.md`. Status: waiting for Abhi's approval. Read the Next 16 guides in `node_modules/next/dist/docs/` before writing code (AGENTS.md).

## Phase 1: analytics foundation and the security fix

Independent of the design, so it goes first. Fixes the dashboard password that the current code ships to every browser.

| File | Change |
|---|---|
| `app/api/dashboard-login/route.ts` | New. Checks the password on the server and sets an httpOnly cookie |
| `lib/dashboardAuth.ts` | New. Verifies that cookie for the protected routes |
| `app/api/analytics/route.ts` | Rewrite. Cookie auth; counts come from a Postgres function, so totals are no longer capped at 1,000 rows |
| `app/api/insights/route.ts` | Cookie auth instead of the header password |
| `app/dashboard/page.tsx`, `components/dashboard/AIInsights.tsx` | Login posts to the server; no password in browser code |
| `app/api/stats/route.ts` | New. Public totals only (visitors this month, the most opened item, easter eggs found), cached for a few minutes |
| `app/api/track/route.ts` | Accepts only the event names in TRACKING.md; caps metadata size |
| `types/analytics.ts` | The new event names and data shapes |
| `lib/analytics.ts` | Adds visitor_id and `v: 2`; exits sent with `navigator.sendBeacon` |
| `supabase/migrations/20261215000000_analytics_v2.sql` | New. Counting functions; row-level security on `page_events` and `ai_insights_cache` (server-only access). Never touches the exercise tracker tables |
| `.env.example` | Drops `NEXT_PUBLIC_DASHBOARD_PASSWORD` |

Abhi: unpause Supabase, run the migration in the SQL editor, and set a new `DASHBOARD_PASSWORD` in `.env.local` and in Vercel.

## Phase 2: design foundation

| File | Change |
|---|---|
| `app/(site)/layout.tsx` | New route group for the public pages: loads the checkout fonts and styles, wraps pages in a `.co` root |
| `app/(site)/checkout.css` | New. tokens.css + base.css + checkout.css from the prototype, kept as plain CSS so it matches exactly. Element-level rules scoped under `.co`, so the dashboard and exercise tracker (Tailwind) look unchanged |
| `app/layout.tsx` | Keeps html, body, metadata, analytics and the DM Serif/Inter fonts the dashboard and tracker use. Drops Navbar, ScrollProgress and both old easter eggs |
| `app/fonts/` | Satoshi and Boska woff2 files loaded with `next/font/local` (needs Abhi's OK to download them from Fontshare; free license). Geist Mono via `next/font/google` |
| `lib/data.ts` | Adds what the checkout needs (card finish, card read-out, each role's activity rows, project tile art and years, help copy) using the existing words verbatim. Removes `currentlyItems` |
| `package.json` | Adds `@lucasmarkes/hairline@0.5.1` (MIT, no dependencies) instead of loading it from a CDN |

## Phase 3: the checkout as React components (`components/checkout/`)

`Checkout.tsx` (client root: stage, steps, which sheet is open), `Steps.tsx`, `Phone.tsx` and `useFitScale.ts` (fit the whole phone to the window), `useActiveStep.ts`, `OrderSection.tsx` (item, About, Ship to), `ProjectShelf.tsx`, `Addons.tsx`, `Wallet.tsx` (deal, hover lift, tilt spring, phone carousel), `Summary.tsx` (promo easter egg, totals, Get in touch), `TrackRow.tsx`, `Sheet.tsx` (dialog, swipe to close, the card flight), `panes/RolePane.tsx`, `panes/ProjectPane.tsx`, `panes/HelpPane.tsx`, `panes/InsightsPane.tsx` (live numbers from `/api/stats`), `Thread.tsx` (message bubbles and typing), `Disclosure.tsx` (animated dropdown), `Receipt.tsx`, `PayBar.tsx`, `HairlineFigure.tsx`. Behaviour is ported from the prototype script nearly line for line.

## Phase 4: routes (every one renders the checkout; the address stays)

| Route | Lands on |
|---|---|
| `/` (`app/(site)/page.tsx`) | The checkout |
| `/experience` | Pay with |
| `/projects` | Add to your order |
| `/hobbies` | Add-ons |
| `/what-is-this` | The ? sheet open |
| `/insights` | The Track your order sheet open |
| `/travel` | Permanent redirect to `/` (`next.config.ts`) |

Each route keeps its own page title for search results.

## Phase 5: wire the analytics into the checkout

- `data-track` tags on tiles, cards, add-ons, About, ?, Track your order, GitHub links, the promo box, Get in touch and the receipt links; one shared click listener sends them.
- `components/AnalyticsProvider.tsx`, `hooks/usePageView.ts`: page_view with source, entry and layout; page_exit as the tab closes.
- `section_view` observer for the checkout steps (inside the phone on desktop).
- Dashboard: `KPICards` (visitors, checkouts, conversion rate, time on site), `PageViewsChart` (visits and checkouts by day), new `ConversionDrivers.tsx` replaces `PageBreakdownChart` (what checkouts open), new `FunnelChart.tsx` replaces `ScrollDepthChart`, `EasterEggCounts` (promo found and tried), `SessionTable` (checked-out flag and path), `AIInsights` (prompt updated for the new events).
- `lib/insightsHelpers.ts`: rewritten for the Insights lines in the Track your order sheet. Any new sentence goes to Abhi for approval first.
- Test against Supabase: click every tracked item locally and confirm each row lands.

## Phase 6: remove the old site (Hallmark needs this list approved)

Delete: `components/Navbar.tsx`, `ScrollProgress.tsx`, `BottomEasterEgg.tsx`, `HiddenEasterEgg.tsx`, `ContactModal.tsx`, `components/home/Hero.tsx`, `components/home/Currently.tsx`, `components/experience/Timeline.tsx`, `components/projects/ProjectCard.tsx`, `components/hobbies/HobbyGrid.tsx`, `hooks/useScrollDepth.ts`, `components/dashboard/PageBreakdownChart.tsx`, `ScrollDepthChart.tsx`, `NavClickHeatmap.tsx`, and the old page bodies in `app/page.tsx`, `app/experience`, `app/projects`, `app/hobbies`, `app/insights`, `app/what-is-this` (moved into `app/(site)/`).

Keep untouched: everything under `app/exercise-tracker/` and its API routes, `app/api/recalibrate`, `components/PageWrapper.tsx` and `framer-motion` (the tracker uses both), the exercise tracker migration.

## Phase 7: check and preview

`npm run lint`, `npm run build`, Hallmark lint against the dev server, the prototype's click-through tests ported to localhost at laptop and phone sizes, README and FEATURES updated. With Abhi's go-ahead: push the branch for a Vercel preview link. Merging to main makes it live. Launch day: back up and clear the old analytics tables.

## Open decisions

1. Fonts: self-host Satoshi and Boska (recommended) or load them from Fontshare like the prototype.
2. The dashboard and exercise tracker lose the old top menu, since the site no longer has one.
3. The Track your order sheet's second number: "Most opened experience" or "Most opened project".
4. The Phase 6 deletion list.
