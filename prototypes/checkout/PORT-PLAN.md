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

## Phase 2: design foundation (done)

The checkout got its own root layout instead of sharing one with the Tailwind pages, so neither side's styles can touch the other (Tailwind's reset would otherwise change link underlines, button styles and more). Abhi approved this on 2026-12-14.

| File | Change |
|---|---|
| `app/(site)/layout.tsx` | New root layout for the public site: Boska, Satoshi (self-hosted), Geist Mono, `checkout.css`, the `js` flag before paint, analytics |
| `app/(site)/checkout.css` | tokens.css + base.css + checkout.css from the prototype, word for word; only the font names point at the loaded fonts. Matched the prototype with zero computed-style differences at 1280x800, 1920x1080 and 390x844 |
| `app/(site)/fonts/` | Boska 500 and Satoshi 400/500/700 woff2 from Fontshare (Abhi chose Satoshi; the prototype's combined Fontshare link had silently loaded only Boska, now fixed in the prototype too) |
| `app/(site)/preview/page.tsx` | Temporary: the prototype's markup inside the real layout. Phase 3 renders the components here; Phase 4 deletes it |
| `app/(legacy)/` | The old root layout and old public pages, moved unchanged until Phase 4 replaces them |
| `app/dashboard/layout.tsx`, `app/exercise-tracker/layout.tsx` | Their own plain root layouts (Tailwind, DM Serif, Inter), no menu, no analytics |
| `lib/fonts.ts` | DM Serif Display and Inter for those two layouts |
| `lib/data.ts` | New checkout section, every string checked word for word against the prototype. `currentlyItems` removal moves to Phase 6 (the old home still reads it) |
| `app/api/track/route.ts`, `hooks/usePageView.ts` | Abhi's rule: the dashboard and exercise tracker are never tracked; the endpoint refuses their paths |
| `package.json` | `@lucasmarkes/hairline@0.5.1` (MIT, no dependencies; has a `./react` entry) |

## Phase 3: the checkout as React components (`components/checkout/`)

Built at `/preview` first, then moved onto the real routes in Phase 4.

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

Delete: `components/Navbar.tsx`, `ScrollProgress.tsx`, `BottomEasterEgg.tsx`, `HiddenEasterEgg.tsx`, `ContactModal.tsx`, `components/home/Hero.tsx`, `components/home/Currently.tsx`, `components/experience/Timeline.tsx`, `components/projects/ProjectCard.tsx`, `components/hobbies/HobbyGrid.tsx`, `hooks/useScrollDepth.ts`, `components/dashboard/PageBreakdownChart.tsx`, `ScrollDepthChart.tsx`, `NavClickHeatmap.tsx`, the whole `app/(legacy)/` folder (old root layout and page bodies), `app/(site)/preview/`, and the old exports in `lib/data.ts` that nothing reads any more (`currentlyItems` first).

Keep untouched: everything under `app/exercise-tracker/` and its API routes, `app/api/recalibrate`, `components/PageWrapper.tsx` and `framer-motion` (the tracker uses both), the exercise tracker migration.

## Phase 7: check and preview

`npm run lint`, `npm run build`, Hallmark lint against the dev server, the prototype's click-through tests ported to localhost at laptop and phone sizes, README and FEATURES updated. With Abhi's go-ahead: push the branch for a Vercel preview link. Merging to main makes it live. Launch day: back up and clear the old analytics tables.

## Open decisions

1. ~~Fonts~~: decided, self-hosted Satoshi and Boska.
2. ~~Top menu~~: decided, the dashboard and exercise tracker have none.
3. The Track your order sheet's second number: "Most opened experience" or "Most opened project".
4. The Phase 6 deletion list, which now also includes `app/(legacy)/` and `app/(site)/preview/`.
