# Feature Spec — abhibegur.com

A personal portfolio website built to demonstrate product thinking and engineering depth. Designed and shipped as a real product, with real analytics, interactive components, and hidden easter eggs.

**Live at:** [abhibegur.com](https://abhibegur.com)

---

## Pages

| Path | Name | Purpose |
|------|------|---------|
| `/` | The checkout | The whole site: a phone running a checkout (see The Checkout) |
| `/experience` | Experience | The checkout, scrolled to Pay with |
| `/projects` | Projects | The checkout, scrolled to Add to your order |
| `/hobbies` | Hobbies | The checkout, scrolled to Add-ons |
| `/insights` | Insights | The checkout with the Track your order sheet open |
| `/what-is-this` | What Is This? | The checkout with the What is this? sheet open |
| `/travel` | | Permanent redirect to `/` |
| `/dashboard` | Dashboard | Private analytics dashboard (password-protected) |
| `/exercise-tracker` | Exercise Tracker | Public half marathon training dashboard with owner-only workout logging |

---

## The Checkout

The site is a phone running a checkout, built from `components/checkout/` with its words in `lib/data.ts`.

- **Steps:** five steps beside the phone follow its scroll and jump to each section; a line fills down to the current step and passed steps get a tick
- **Scrolling beside the phone (laptop):** moves the phone one section per swipe; tiny nudges are ignored, the trackpad's glide after a swipe is not counted, and quick swipes and scrolling back up register straight away; the arrow and Page keys do the same
- **Power-on (laptop):** once per visit the phone turns on: the ab. mark loads, a tick draws over warm light with the welcome line, then the screen slides up onto the checkout; a tap, scroll or key skips it, and it never plays on addresses that open part of the checkout
- **Nudges toward the phone (laptop):** after the welcome the screen peeks down and back; an iPhone-style scroll bar shows while it scrolls; the pointer over the phone lifts it and shows a scroll cursor; a small scroll hint appears and the section reached from beside the phone pings, until the visitor uses the phone itself
- **Plugged in (laptop):** a cable runs out of the phone and its battery shows charging
- **Your order:** the About dropdown answers as a message thread; the project shelf opens each project in a sheet
- **Add-ons:** hobbies, each a dropdown thread
- **Pay with:** roles as wallet cards; hover lifts a card, a fine pointer tilts it, phones swipe them; a card flies into the sheet when opened
- **Summary:** promo code easter egg (fun facts), and Get in touch, which shows a receipt with email, LinkedIn and city
- **Track your order:** live totals from `/api/stats` (visitors this month, most opened experience and project, easter eggs found) and two Insights lines (see Public Numbers)
- **What is this?:** the story behind the site, in a sheet
- **Motion:** respects reduced motion (no power-on, peek, lift or sliding); sheets close with Done, Escape, the scrim or a swipe down

---

## Analytics System

The full plan is `prototypes/checkout/TRACKING.md`.

### Event Tracking

All events are fire-and-forget (never block the visit). Each tracked element in the checkout carries a `data-track` tag; one shared listener (`components/checkout/behavior/track.ts`) sends it through `track()` in `lib/analytics.ts` to `/api/track`, which saves only the allowed names into Supabase. Every event carries `metadata.v = 2` and a random visitor id kept in the browser, so a return visit links to the first (no personal data).

| Event | Trigger |
|-------|---------|
| `page_view` | The page loads, with where the visit came from (LinkedIn, GitHub, Google, direct, other), the address it landed on, and phone or laptop layout |
| `page_exit` | The tab is hidden or closed, with the seconds the page was on screen (a background tab adds nothing) and the furthest step reached |
| `section_view` | A checkout step first comes into view |
| `project_open`, `project_github_click` | A project sheet opens; its GitHub link is clicked |
| `experience_open`, `experience_detail_open` | A wallet card opens; a row inside it opens |
| `about_open`, `addon_open`, `help_open`, `track_order_open` | The About dropdown, an add-on, What is this?, Track your order |
| `promo_open`, `promo_try` | The promo code box opens; a code is tried (only whether it matched is kept, never the text) |
| **`checkout`** | Get in touch is pressed: the one conversion |
| `contact_click` | Email or LinkedIn is clicked on the receipt |

Dropdowns count only when they open. A sheet opened by an old address (`/insights`, `/what-is-this`) is marked as such and not counted as a tap.

### Counting
- People, not clicks: one visit opening a card three times counts once
- Visits under 5 seconds are left out of every number, to filter out bots and accidental hits
- "What checkouts open" counts only what a visit opened before pressing Get in touch

### Never Tracked
- `/dashboard` and `/exercise-tracker` are private: their layouts load no analytics code, and `/api/track` refuses any event from those paths
- Only www.abhibegur.com is recorded: Vercel preview links, Vercel's own check of each new deployment and local servers send nothing

### Pause Tracking
- The dashboard has a "Pause Tracking" toggle so the owner's own interactions are not recorded
- State persists across tabs and refreshes via `localStorage`, in that browser only (pause each browser and phone)
- Can also be toggled from the browser console on any page

### Private Dashboard (`/dashboard`)

Password-protected. The password is checked only on the server (`/api/dashboard-login`), which sets an httpOnly session cookie for a week; `/api/analytics` requires that cookie. A Sign out button clears it. The numbers are counted from every checkout event, read a page at a time, so totals are not capped at 1,000 rows.

Features:
- **Top row:** visitors, checkouts, conversion rate, median time on site (time the page was on screen)
- **Visits and checkouts:** daily line chart for the last 30 days (Pacific time)
- **How far visits get:** share of visits that saw each checkout step
- **What checkouts open:** for each card, project and add-on, the share of visitors who opened it before getting in touch, next to everyone else
- **Each checkout's path:** what was opened, in order, and the time to Get in touch (scrolls inside its box)
- **What people open:** projects with GitHub click-through, experience cards, add-ons, and the rows read inside cards
- **Conversion by source and layout**
- **Easter egg:** how many opened the promo code box, tried a code, and typed BREAKCHECKOUT (the finders), and whether finders get in touch more often
- **Latest visits:** the last 50, with time, landing address, source, layout, whether they got in touch, and what they opened (scrolls inside its box)
- **On a phone:** the buttons sit under the title, nothing runs off the screen, and the password field is 16px so an iPhone does not zoom the page in

### Public Numbers (Track your order)

Visible to all visitors in the Track your order sheet (`/insights` opens it). Served by `/api/stats` from `public_stats()` in Postgres: totals only, cached for five minutes.

- Visitors this month, most opened experience, most opened project, easter eggs found (visits that typed BREAKCHECKOUT)
- Two Insights lines: "Before getting in touch, people most often open {name}." (after 3 checkouts) and "{percent}% of visits make it down to Get in touch." (after 20 visits)
- Until there is enough data, a line keeps its loading bar under "Still counting. Check back soon."

---

## Easter Eggs

The checkout has one: the promo code box in Summary. The code is hidden in plain sight in the intro line ("I BREAKCHECKOUT so you don’t have to.", with the code in a dashed code box). Typing BREAKCHECKOUT answers "Applied. You broke checkout." and adds the Promo row to the Summary, which stays hidden until then; any other code gets a fun fact instead.

---

## Content Management

Every word the checkout shows lives in a single file, `lib/data.ts`, copied word for word from the approved prototype (`prototypes/checkout/index.html`); change the words there first. No component files need to be touched for routine updates.

Managed from `lib/data.ts`:
- The intro, the five steps and the power-on welcome
- Your order: name, role, Open to work, the About thread, Ship to
- The project shelf (name, year, figure, sheet text, GitHub link)
- Add-ons (hobbies), each with its thread
- Wallet cards (role, company, dates, finish, Activity rows and their details)
- Summary, the promo code and its fun facts, and the receipt (email, LinkedIn, city)
- Track your order (labels and the Insights sentences) and What is this?

---

## Exercise Tracker (`/exercise-tracker`)

A self-contained half marathon training dashboard. Publicly readable. Workout logging and AI recalibration are gated behind a PIN stored in `sessionStorage`.

**Goal:** Monterey Half Marathon, November 8, 2026. Sub-2:00 finish (9:09/mile pace).

### Countdown Banner
- Days until race day
- Current training week number (Week 1 starts June 2, 2026)
- Current phase label: Base / Build / Peak / Taper / Race
- Progress bar showing how far through the 24-week plan

### Progress Stats
Four KPI cards matching the site's dashboard card style:
- Total miles logged (all time, completed runs only)
- Runs this week: completed / planned
- Lifts this week: completed / planned
- Weeks remaining until race

### This Week
- Fetches the current week's row from `training_plan` by matching today's date
- Planned runs and lifts shown side by side as session cards
- Each card shows day, workout type, target miles or lift day
- Status badges: Planned (gray) / Completed (green) / Skipped (red)
- Owner only: **Log Run** and **Log Lift** buttons appear inline when unlocked

### Log Run Form
Inline form (owner only). Fields:
- Run selector: buttons for each planned run this week (type label, target miles, pace zone) — owner picks which run they completed
- Status toggle: Completed or Skipped
- Date picker (defaults to today)
- Miles (decimal, step 0.1)
- Pace: two separate numeric inputs (minutes and seconds) separated by a colon — avoids the mobile keyboard colon problem
- Hides miles and pace fields when status is Skipped
- The selected run type is stored on the log and used to match session cards in This Week

### Log Lift Form
Inline form (owner only). Fields:
- Status toggle: Completed or Skipped
- Date picker (defaults to today)
- Lift day selector: Day A (Power), Day B (Strength), Day C (Hypertrophy)

### Mileage Chart
- Recharts ComposedChart: bars for actual miles, dashed line for weekly target
- Covers the last 8 weeks that have started
- Bars are colored by phase: blue (base), green (build), orange (peak), yellow (taper)
- Empty state shown before training begins

### AI Recalibration (owner only)
- Button is disabled until at least 3 workouts are logged for the current week
- On click: sends week performance data to `/api/recalibrate`, which calls Claude (`claude-sonnet-4-6`)
- Loading state: spinner with "Analyzing your week..."
- On success, displays:
  - Status badge: on track / slightly behind / behind / ahead
  - 2-3 sentence summary of the week
  - List of adjustments with week number, field changed, old/new value, and reason
  - Coach's note in a highlighted terracotta callout
- Automatically applies adjustments to `training_plan` rows in Supabase via `PATCH /api/exercise-tracker/plan-update`
- Records the event in `recalibration_log`
- Recalibrated weeks display a "Adjusted" badge in the training plan table

Recalibration rules enforced by the AI prompt:
- Default is no changes — an empty adjustments array is the preferred response for minor deviations
- Only adjusts if total miles are below 60% of target AND a key session (long run or tempo) was missed; skipping a single easy run does not trigger changes
- Early weeks (1-8): minor deficits are not penalized, as base-building tolerates small misses
- When adjustments are needed, touch as few future weeks as possible
- Never increase any week by more than 10% above its original planned miles
- Never suggest more than 4 running days in any single week
- Never suggest running and lifting on the same day
- Taper weeks (21-24) are always protected, regardless of deficit
- If ahead of plan: return on_track, no changes

Server-side guard: the plan-update API rejects any adjustment targeting the current or a past week, regardless of what the AI returns. Only strictly future weeks can be modified.

### Recent Workouts
- Table of the last 10 logged entries
- Columns: Date, Type, Details (miles + pace for runs; lift day for lifts), Status
- Completed rows shown at full opacity; skipped rows dimmed

### 24-Week Training Plan Table
- Full plan overview, one row per week
- Sticky header
- Current week highlighted with a terracotta background
- Past weeks shown at reduced opacity with actual miles vs planned miles
- Recalibrated weeks show an "Adjusted" badge in orange

### Owner Access (PIN Gate)
- A small **Owner** button sits in the top-right corner, visible to anyone but intentionally unobtrusive
- Clicking it shows a centered modal overlay with a PIN input
- PIN is compared against `NEXT_PUBLIC_TRACKER_PIN` (client-side)
- Unlocked state stored in `sessionStorage` — only needs to be entered once per browser session
- A key icon and "Owner" label appears in the corner when authenticated
- Log and Recalibrate UI elements are hidden from public visitors entirely

### Database Tables

| Table | Columns |
|-------|---------|
| `training_plan` | week_number, week_start_date, phase, planned_runs (jsonb), planned_lifts (jsonb), target_weekly_miles, is_recalibrated, recalibration_notes |
| `workout_logs` | log_date, week_number, workout_type, status, miles, pace, lift_day, run_type |
| `recalibration_log` | week_number, summary_input, ai_response, adjustments_applied |

All three tables have RLS enabled with public SELECT policies (anyone can read). Writes go through server-side API routes using the service role key.

---

## Infrastructure

| Technology | Role |
|------------|------|
| Next.js | Framework (App Router, server components) |
| TypeScript | Type safety across the codebase |
| Tailwind CSS | Styling for the dashboard and exercise tracker (the checkout has its own CSS) |
| Framer Motion | Animations in the exercise tracker |
| Supabase | Analytics database (`page_events` table) |
| Recharts | Charts in the private analytics dashboard |
| Claude AI | AI collaborator for design and code; the exercise tracker's recalibration coach |
| Vercel | Deployment and edge hosting |
