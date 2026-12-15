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

Abhi: unpause Supabase, run the migration in the SQL editor (done 2026-12-15), and set a new `DASHBOARD_PASSWORD` in `.env.local` and in Vercel. The password waits for launch day: the live site checks it in the browser, so changing it earlier breaks its dashboard and /insights.

## Phase 2: design foundation (done)

The checkout got its own root layout instead of sharing one with the Tailwind pages, so neither side's styles can touch the other (Tailwind's reset would otherwise change link underlines, button styles and more). Abhi approved this on 2026-12-14.

| File | Change |
|---|---|
| `app/(site)/layout.tsx` | New root layout for the public site: Boska, Satoshi (self-hosted), Geist Mono, `checkout.css`, the `js` flag before paint, analytics |
| `app/(site)/checkout.css` | tokens.css + base.css + checkout.css from the prototype, word for word; only the font names point at the loaded fonts. Matched the prototype with zero computed-style differences at 1280x800, 1920x1080 and 390x844 |
| `app/(site)/fonts/` | Boska 500 and Satoshi 400/500/700 woff2 from Fontshare (Abhi chose Satoshi; the prototype's combined Fontshare link had silently loaded only Boska, now fixed in the prototype too) |
| `app/(site)/preview/page.tsx` | Temporary: the prototype's markup inside the real layout. Phase 3 replaced it with the components; Phase 4 deleted it |
| `app/(legacy)/` | The old root layout and old public pages, moved unchanged until Phase 4 replaced them (now parked in `app/_legacy/`) |
| `app/dashboard/layout.tsx`, `app/exercise-tracker/layout.tsx` | Their own plain root layouts (Tailwind, DM Serif, Inter), no menu, no analytics |
| `lib/fonts.ts` | DM Serif Display and Inter for those two layouts |
| `lib/data.ts` | New checkout section, every string checked word for word against the prototype. `currentlyItems` removal moves to Phase 6 (the old home still reads it) |
| `app/api/track/route.ts`, `hooks/usePageView.ts` | Abhi's rule: the dashboard and exercise tracker are never tracked; the endpoint refuses their paths |
| `package.json` | `@lucasmarkes/hairline@0.5.1` (MIT, no dependencies; has a `./react` entry) |

## Phase 3: the checkout as React components (done)

Built at `/preview`, then moved onto the real routes in Phase 4. The markup is server-rendered from `lib/data.ts` with the prototype's exact elements, ids and classes, so `checkout.css` styles it unchanged. One client controller then switches on the behaviour, ported from the prototype script nearly line for line, and removes every listener, timer, observer and figure on unmount.

| File | What it is |
|---|---|
| `components/checkout/Checkout.tsx` | The page: intro, steps, the phone and everything in it; takes `entry` for Phase 4's routes |
| `components/checkout/sections.tsx` | Checkout head, Your order and shelf, Add-ons, Pay with, Summary, Track your order, the pay bar |
| `components/checkout/Sheet.tsx` | The sheet and its panes: a role, a project, Track your order, What is this? |
| `components/checkout/LiveStats.tsx` | Client: the four Track your order numbers from `/api/stats`; each keeps its loading bar until its number arrives |
| `components/checkout/Receipt.tsx`, `Thread.tsx`, `icons.tsx` | The receipt, message bubbles (split into sentences on the server), and line icons |
| `components/checkout/CheckoutController.tsx` | Client: runs `setupCheckout()` once the markup is on the page, cleans it up on unmount |
| `components/checkout/behavior/` | `layout` (fit, steps, deal, padlock), `dropdowns` (open/close, typing), `wallet` (lift, tilt spring, carousel), `sheet` (panes, figures, card flight, swipe to close), `pay` (promo, padlock, receipt, Escape), `index` (old-address landing) |
| `app/(site)/preview/page.tsx` | Now renders `<Checkout />` |
| `checkout.css` (both copies) | One rule for the live numbers (`.tracker b`), sized to the loading bar it replaces |

Differences from the prototype, all on purpose: pane ids are the analytics ids (`early-warning`, not `ews`); the placeholder note "Live data loads here on the real site" is gone; the wordmark links to `/`; addon, pay, GitHub and contact elements carry `data-*` hooks for Phase 5. Hairline loads only when a figure is first needed.

Checked against the prototype at 1440x860, 1024x700 and 390x844: computed styles (0 differences), the whole DOM after load (614 elements, same apart from the items above), and 36 interactions with the same results (steps, dropdowns and typing, hover lift and its stagger, card and tile flights, pane swap, drag to close, Escape, promo, processing and receipt, phone carousel and flight, reduced motion, landing from each old address). Same results on the production build; no console errors. The one landing difference is the prototype's: Chrome's own jump to `#projects` and `#hobbies` ran after its script and hid the heading; the port lands where the script meant to.

## Phase 4: routes (done)

Every old address renders the checkout and keeps its own title for search results.

| Route | File | Lands on | Title |
|---|---|---|---|
| `/` | `app/(site)/page.tsx` | The checkout | Abhi Begur |
| `/experience` | `app/(site)/experience/page.tsx` | Pay with | Experience \| Abhi Begur |
| `/projects` | `app/(site)/projects/page.tsx` | Add to your order | Projects \| Abhi Begur |
| `/hobbies` | `app/(site)/hobbies/page.tsx` | Add-ons | Hobbies \| Abhi Begur |
| `/insights` | `app/(site)/insights/page.tsx` | The Track your order sheet open | Insights \| Abhi Begur |
| `/what-is-this` | `app/(site)/what-is-this/page.tsx` | The ? sheet open | What Is This? \| Abhi Begur |
| `/travel` | `next.config.ts` | Permanent redirect (308) to `/`, query kept | |

- The titles use the old menu's words with the template `%s | Abhi Begur` in `app/(site)/layout.tsx` (the old pages had no titles of their own). Abhi approved them on 2026-12-15.
- Two pages cannot own one address, so the old site moved from `app/(legacy)/` to `app/_legacy/`: the leading underscore keeps a folder out of Next's routing. Nothing was deleted; Phase 6 deletes it once the list is approved.
- `app/(site)/preview/` is deleted, as planned.
- Unmatched addresses get Next's plain default 404 page (unstyled), because there is no single top-level layout to draw it in; true since Phase 2 split the layouts. A styled one would need `app/global-not-found.tsx` (experimental in this Next) and copy Abhi approves.
- Checked on the production build at 1440x860 and 390x844: each address lands as in the table with no console errors, `/Travel` and `/travel?x=1` redirect too, `/preview` and unknown addresses return 404, the dashboard and tracker still load, and moving between addresses inside the app tears the checkout down and sets it up again cleanly.

## Phase 5: wire the analytics into the checkout (done)

Status on 2026-12-15:
- Done: `data-track` tags and `components/checkout/behavior/track.ts` (one shared listener, dropdowns send on open, section_view observer, via tap/link); `hooks/usePageView.ts` (page_view with source/entry/layout once per load, page_exit beacon with seconds and furthest_step). Every event checked in a browser with requests intercepted (nothing written).
- Done: dashboard counting in `lib/analyticsSummary.ts` (pure, tested on made-up visits) read a page at a time by `lib/analyticsReport.ts`, so totals are not capped at 1,000 rows (counting stays in TypeScript, not Postgres, so it can be tested; `public_stats()` stays in Postgres). New dashboard parts: KPICards, PageViewsChart, ConversionDrivers, FunnelChart, CheckoutPaths, Rankings, ConversionBySegment, EasterEggCounts, SessionTable, labels.ts, Bars.tsx. The old lint errors are fixed. The AI insights box is off the dashboard (Abhi's call, 2026-12-15). Its files stay until Phase 6.
- Done: live run against Supabase (2026-12-15, session ids `phase5-test-1797350770270-A` to `-E`, 65 rows; the launch-day clear removes them). Every event landed with `v: 2` and a visitor id. Laptop and phone, entries `/`, `/insights`, `/what-is-this`, `/experience`, `/projects`. The dashboard, signed in on a local server with a throwaway password, counted them: the two checkouts with their paths, the return visit as the same visitor, the 1 to 3 second visit left out, link-opened sheets not counted as opens; `/api/analytics` answers 401 without a session. Referrer categories checked separately (linkedin, lnkd.in, google, github, other): the local test server is http, so a browser drops an https referrer there and those visits read "direct"; the https live site keeps it. Two `page_exit` rows per visit in the test come from the test hiding the page and then closing it; the counting uses the longest.
- Fixed in the run: the visits chart's draw-in animation stalled with real data, leaving the lines unseen; it is now drawn without animation.
- Abhi ran the migration on 2026-12-15. Checked the same day: `/api/stats` answers from `public_stats()` (6 visitors, all test visits; both Insights lines still counting), and the public key can no longer read `page_events` or `ai_insights_cache`, add rows, or run `public_stats()`.
- Done: the two Insights lines in the Track your order sheet, worded by Abhi on 2026-12-15: "Before getting in touch, people most often open {name}." and "{percent}% of visits make it down to Get in touch." Counted in `public_stats()` (`contact_driver`: the card or project most checkouts opened first, from 3 checkouts; `contact_reach`: share of visits of 5 seconds or more that reached Get in touch, from 20 visits). Until then a line keeps its loading bar under "Still counting. Check back soon." The function was run against a throwaway local Postgres 14 with made-up events (the right card wins, link-opened sheets and short visits are left out, a non-numeric `seconds` cannot break it, both lines stay empty below the thresholds, the anon role is refused).
- Done: README (structure, analytics architecture, events, setup) and FEATURES (Analytics System rewritten from TRACKING.md, Public Numbers, Easter Eggs) updated.


- `data-track` tags on tiles, cards, add-ons, About, ?, Track your order, GitHub links, the promo box, Get in touch and the receipt links; one shared click listener sends them.
- `components/AnalyticsProvider.tsx`, `hooks/usePageView.ts`: page_view with source, entry and layout; page_exit as the tab closes.
- `section_view` observer for the checkout steps (inside the phone on desktop).
- Dashboard: `KPICards` (visitors, checkouts, conversion rate, time on site), `PageViewsChart` (visits and checkouts by day), new `ConversionDrivers.tsx` replaces `PageBreakdownChart` (what checkouts open), new `FunnelChart.tsx` replaces `ScrollDepthChart`, `EasterEggCounts` (promo found and tried), `SessionTable` (checked-out flag and path), `AIInsights` (removed from the dashboard at Abhi's request; files deleted in Phase 6).
- `lib/insightsHelpers.ts`: rewritten for the Insights lines in the Track your order sheet. Any new sentence goes to Abhi for approval first.
- Test against Supabase: click every tracked item locally and confirm each row lands.

## Phase 6: remove the old site (done 2026-12-15; list approved by Abhi the same day, with the extras below)

Delete: `components/Navbar.tsx`, `ScrollProgress.tsx`, `BottomEasterEgg.tsx`, `HiddenEasterEgg.tsx`, `ContactModal.tsx`, `components/home/Hero.tsx`, `components/home/Currently.tsx`, `components/experience/Timeline.tsx`, `components/projects/ProjectCard.tsx`, `components/hobbies/HobbyGrid.tsx`, `hooks/useScrollDepth.ts`, `components/dashboard/PageBreakdownChart.tsx`, `ScrollDepthChart.tsx`, `NavClickHeatmap.tsx`, `components/dashboard/AIInsights.tsx` and the `/api/insights` route (`app/api/insights/route.ts`; the dashboard no longer shows AI insights; keep `@anthropic-ai/sdk` and `ANTHROPIC_API_KEY`, which the exercise tracker's `/api/recalibrate` uses; the `ai_insights_cache` table is Abhi's to drop or keep), the whole `app/_legacy/` folder (old root layout and page bodies, parked there since Phase 4), and the old exports in `lib/data.ts` that nothing reads any more (`currentlyItems` first).

Extras found while checking the list, approved with it: `generateInsights()` in `lib/insightsHelpers.ts` (the old Insights page's cards), the analytics types in `types/analytics.ts` that only the removed pieces use, the `zod` package (installed with the first analytics system, never imported), and the five create-next-app images in `public/` (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`) that nothing shows.

Keep untouched: everything under `app/exercise-tracker/` and its API routes, `app/api/recalibrate`, `components/PageWrapper.tsx` and `framer-motion` (the tracker uses both), the exercise tracker migration, `app/globals.css` (the dashboard and tracker use it), `prototypes/`.

Checked after removing: build, types and the counting tests pass; lint shows only the exercise tracker's own older errors. Every address answers (`/travel` still redirects, `/api/insights` is gone), and the checkout (laptop and phone), the dashboard (signed in with a throwaway password) and the exercise tracker load with no errors. README and FEATURES no longer describe the old site.

Found while checking: earlier local screenshot runs had leaked 20 lone `page_exit` rows into `page_events` (Dec 14 10:06 PM; Dec 15 8:08, 9:18, 9:43 and 9:44 AM Pacific): the beacon a closing tab sends slipped past request interception. Three of them last 5 seconds or more and show as visits on the dashboard. The launch-day clear removes them; local checks now also stub `navigator.sendBeacon`, and a before-and-after row count confirmed nothing more was written.

## Phase 7: check and preview

`npm run lint`, `npm run build`, Hallmark lint against the dev server, the prototype's click-through tests ported to localhost at laptop and phone sizes, README and FEATURES updated. With Abhi's go-ahead: push the branch for a Vercel preview link. Merging to main makes it live. Launch day: back up and clear the old analytics tables.

Checks run 2026-12-15, every server pointed at a dead database address (`SUPABASE_URL=http://127.0.0.1:9`) so nothing could reach `page_events`; the row count was 94 before and after.

- `npm run build`: passes. `npm run lint`: 3 errors and 2 warnings, all in `app/exercise-tracker/` (older code the port never touched); everything the port wrote is clean.
- Hallmark (`sloplint.mjs app/(site) components/checkout --genre atmospheric --render`, then `--kept` against the old site's `.hallmark/before.json`): 0 FAIL, down from 32 on the old site. Fixed on the way: the stamp is line 1 of `checkout.css` again, `.note--start` uses `--space-2xs`, the five icon SVGs carry `aria-hidden` themselves (their wrappers already did). The removals Abhi approved (top menu and its links, contact pop-up, old easter eggs, Currently) are recorded as `dropped` lines under the stamp. Every old Experience heading and figure is still on the site, inside the wallet cards' sheets, which the checker does not open.
- Hallmark notes left as they are, all part of the approved prototype or checker blind spots: 39b (the `?` button already has a 44px tap area through `.help::after`; the project tiles are picture cards, not buttons), 44c and 79 (the intro column beside the phone ends above the fold), 81 (the wallet cards' faces are colour by design), 77 (one stage, not a strip of sections), 58 (it counts text inside closed dropdowns; a visitor sees 81 words on the first laptop screen).
- Click-through tests, prototype against the site: laptop 21 checks and phone 19 checks behave the same; extra checks (hover lift, drag to close, phone swipe, reduced motion, landing from every old address) 15 the same. The only differences: the site's panel ids are the tracking ids (`pane-early-warning` where the prototype says `pane-ews`), `--s` reads `.8` for `0.8`, and two landings sit 1px apart. No page errors on the site.

## After the preview (2026-12-15)

From Abhi's look at the preview:
- The receipt's LinkedIn link goes to `linkedin.com/in/abhi-begur-1a9197156`.
- Dashboard on a phone: What checkouts open scrolls inside its box; the easter egg tiles stack so "Typed BREAKCHECKOUT" fits.
- The promo code is a real easter egg now (Abhi's call): the Summary's Promo row stays hidden until someone types BREAKCHECKOUT, which answers "Applied. You broke checkout." The clue is the intro line, which Abhi reworded to "I BREAKCHECKOUT so you don’t have to.", with the code in a dashed code box (code font) that keeps the "I" on its line. A finder is a visit that typed the code: the dashboard compares them with everyone else, and its first tile reads "Opened the promo box". Prototype changed first, then the site.
- Abhi ran `supabase/migrations/20261215120000_easter_eggs_found.sql` on 2026-12-15, so Track your order's "Easter eggs found" counts the same way. Checked the same day: it reports 1, the one visit that typed the code (the old rule would have said 2), and the public key is still refused.

## Launch (2026-12-15)

- **11:04 AM, live:** GitHub `main` fast-forwarded to `62cb690`; www.abhibegur.com serves the checkout. Abhi set a new `DASHBOARD_PASSWORD` in Vercel and `.env.local`, deleted `NEXT_PUBLIC_DASHBOARD_PASSWORD` and redeployed; dashboard login confirmed. The `?` button got an orange ring that pings on arrival (`62cb690`).
- **12:13 PM, second release** (`main` to `4c03f86`, branch `checkout-motion`, from Abhi's backburner list and his look at two previews):
  - Phone and laptop: section titles and Ship to are 20px bold white.
  - Laptop only: the phone powers on once per visit (the ab. mark loads over a bar, warm light, a drawn tick, a serif "Welcome." with "Your checkout is ready.", then the screen slides up like an unlock); it is plugged in (a cable and a charging battery); the steps show progress (a line fills, passed steps get a tick; numbers are written in with `data-n` because a CSS counter let the tick shift them in some browsers).
  - Laptop only: scrolling beside the phone moves it one section per swipe. Abhi found the first tuning too hard to move and slow to scroll back up; the retune ignores tiny nudges and the trackpad's glide, and counts a new swipe when the scrolling pauses, picks up again or turns around.
  - Laptop only, to steer visitors to the phone (Abhi's picks): the section reached from beside the phone pings like the `?` (his idea); a small scroll hint; a peek down and back after the welcome; an iPhone-style scroll bar while it scrolls; the pointer over the phone lifts it and shows a scroll cursor. Each stops once the visitor scrolls or taps the phone. He passed on adding a line of words.
  - Checks: tsc, eslint, Hallmark (0 FAIL), build; the click-through tests show the same three known differences; every live address checked at laptop and phone sizes with tracking blocked.
- **About 12:20 PM, analytics cleared:** Abhi ran `truncate table page_events, ai_insights_cache restart identity;` without a backup (his call: the old data is not used anywhere). Before: 2,009 `page_events` rows back to 2026-03-26 (353 from the checkout) and 1 cached insight. After: both empty; the first new row arrived at 12:20:27 PM, so the site still records visits.
- **Afternoon, analytics fixes** (from Abhi's look at the empty dashboard, which read a 43 minute median time on site): time on site was counted from page load, including time a tab sat in the background, so a few tabs left open since the morning set the median. `page_exit` now sends on-screen time only, carried across reloads in the same tab; the dashboard reads that (the events' span is only the fallback when no `page_exit` arrived; which visits count is unchanged, matching `public_stats()`). Only www.abhibegur.com is recorded now: Vercel opens each new deployment the moment it is ready, which had made two short visits after each push, and preview links were recorded too. The dashboard on a phone: the buttons ran off the screen beside the title and let the page slide sideways, and the 14px password field made an iPhone zoom in and stay zoomed; both fixed, plus spacing in the tables. Abhi has paused tracking until his LinkedIn post and plans to clear the table again just before it.
- Local note: `~/Documents` syncs to iCloud, which made "name 2" copies inside `node_modules` and broke the local type check; `npm ci` cleared them. Vercel builds are unaffected.

## Open decisions

1. ~~Fonts~~: decided, self-hosted Satoshi and Boska.
2. ~~Top menu~~: decided, the dashboard and exercise tracker have none.
3. ~~Track your order numbers~~: decided, show both "Most opened experience" and "Most opened project" (four rows).
4. ~~The Phase 6 deletion list~~: decided and done 2026-12-15 (see Phase 6).
5. ~~Page titles~~: decided, `Experience | Abhi Begur` and so on.
