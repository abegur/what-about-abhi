# what-about-abhi

A personal portfolio website built with AI as a collaborator — part learning experiment, part product showcase.

This project was built to serve a dual purpose: showcase my background as a software engineer and demonstrate product thinking. Rather than using a template, I worked with Claude (Anthropic's AI) to design and build the entire site from scratch, treating it as a real product with a real user (you).

The full story behind why this exists is in the site's What is this? sheet ([abhibegur.com/what-is-this](https://abhibegur.com/what-is-this)).

> **Live at:** [abhibegur.com](https://abhibegur.com)

---

## Pages

The site is one page: a phone running a checkout (`components/checkout/`). The old addresses still work and land on their part of it.

| Page | Description |
|------|-------------|
| `/` | The checkout: your order, add-ons, a wallet of roles, summary, Get in touch, Track your order |
| `/experience` | The checkout, scrolled to Pay with (the wallet of roles) |
| `/projects` | The checkout, scrolled to Add to your order (the project shelf) |
| `/hobbies` | The checkout, scrolled to Add-ons |
| `/insights` | The checkout with the Track your order sheet open (live visitor numbers) |
| `/what-is-this` | The checkout with the What is this? sheet open |
| `/travel` | Permanent redirect to `/` |
| `/dashboard` | Private analytics dashboard (password-protected) |
| `/exercise-tracker` | Public half marathon training dashboard with PIN-gated workout logging |

---

## Tech Stack

| Technology | Role |
|------------|------|
| [Next.js](https://nextjs.org) | Framework — App Router, server components |
| [TypeScript](https://www.typescriptlang.org) | Type safety across the codebase |
| [Tailwind CSS](https://tailwindcss.com) | Styling for the dashboard and exercise tracker (the checkout has its own CSS) |
| [Framer Motion](https://www.framer.com/motion/) | Animations in the exercise tracker |
| [Supabase](https://supabase.com) | Analytics database (page_events table) |
| [Recharts](https://recharts.org) | Charts in the private analytics dashboard |
| [Claude AI](https://www.anthropic.com) | AI collaborator for design and code |
| [Vercel](https://vercel.com) | Deployment and edge hosting |
| [Anthropic Claude](https://www.anthropic.com) | AI recalibration coach for the exercise tracker |

---

## Running Locally

Requires Node 24 LTS (pinned in `.nvmrc`; with nvm, run `nvm use`).

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

---

## Project Structure

```
app/
  (site)/               # The checkout redesign: its own root layout, styles and fonts
    layout.tsx          #   Root layout: Boska, Satoshi, Geist Mono; checkout.css; analytics
    checkout.css        #   Ported word for word from prototypes/checkout/
    fonts/              #   Self-hosted Boska and Satoshi (see fonts/README.md)
    page.tsx            #   / : the checkout
    experience/ projects/ hobbies/ insights/ what-is-this/
                        #   The old addresses: the checkout, landed on their part of it
  dashboard/            # Private analytics dashboard (own root layout, no menu, never tracked)
    layout.tsx
    page.tsx
  exercise-tracker/
    layout.tsx                 # Own root layout: no menu, never tracked
    page.tsx                   # Training dashboard (public + PIN-gated owner actions)
    types.ts                   # TypeScript interfaces + shared utilities
    components/                # All exercise tracker components
  api/
    track/route.ts             # POST: write analytics events to Supabase (allowlisted names only)
    analytics/route.ts         # GET: the dashboard report (dashboard session required)
    dashboard-login/route.ts   # POST: sign in to /dashboard (httpOnly cookie); DELETE: sign out
    stats/route.ts             # GET: public totals and the two Insights lines (counted in Postgres)
    recalibrate/route.ts       # POST: AI recalibration via Claude
    exercise-tracker/
      data/route.ts            # GET: training plan + workout logs
      log/route.ts             # POST: insert workout log entry
      plan-update/route.ts     # PATCH: apply AI adjustments to training plan
components/
  checkout/             # The checkout redesign: server-rendered markup, LiveStats, behavior/ (ported prototype script)
    behavior/track.ts   #   One shared listener that sends every data-track event
  dashboard/            # The dashboard's parts: totals, charts, what checkouts open, paths, rankings, visits
  AnalyticsProvider.tsx # Mounts page view tracking in the checkout's layout
  PageWrapper.tsx       # Page fade-in used by the exercise tracker
hooks/
  usePageView.ts        # Fires page_view (source, entry, layout) and page_exit (seconds on screen, furthest step)
lib/
  data.ts               # Every word the checkout shows lives here
  analytics.ts          # track(): fire-and-forget event client (session, visitor id, pause switch)
  analyticsReport.ts    # Reads every checkout event from Supabase, a page at a time
  analyticsSummary.ts   # Counts them into the dashboard report (pure, so it can be tested)
  slug.ts               # Ids for the rows inside a card ("Nightly regression" -> nightly-regression)
  supabase.ts           # Supabase client instances
  insightsHelpers.ts    # The two Insights sentences in Track your order
types/
  analytics.ts          # Shared TypeScript interfaces
scripts/
  setup-supabase.ts     # DB connectivity check + setup instructions
```

---

## Analytics System

The site has a custom analytics pipeline that captures real visitor behavior without any third-party tracking tools.

### Architecture

```
Browser (the checkout)
  └─ elements tagged data-track="event" (+ data-track-* details)
       └─ components/checkout/behavior/track.ts: one shared listener
            └─ lib/analytics.ts: track(), fire-and-forget POST (beacon on exit) → /api/track
                 └─ supabaseAdmin.insert() → Supabase: page_events table

/api/dashboard-login (POST)
  └─ checks DASHBOARD_PASSWORD on the server, sets an httpOnly session cookie

/api/analytics (GET, dashboard session required)
  └─ lib/analyticsReport.ts reads every checkout event (metadata.v = 2), a page at a time
  └─ lib/analyticsSummary.ts counts them; consumed by /dashboard

/api/stats (GET, public, cached 5 minutes)
  └─ public_stats() in Postgres: totals and the two Insights lines, never raw events
```

The full plan (events, counting rules, dashboard) is `prototypes/checkout/TRACKING.md`.

### Events Tracked

Every event carries `metadata.v = 2` (the checkout site) and a random `visitor_id` kept in the browser (no personal data). `/api/track` saves only these names.

| Event | When |
|-------|------|
| `page_view` | The page loads: `source` (linkedin, github, google, direct, other), `entry`, `layout` (frame or mobile) |
| `page_exit` | The tab is hidden or closed: `seconds` (time the page was on screen; time in a background tab is not counted), `furthest_step` |
| `section_view` | A checkout step first comes into view: `step` |
| `project_open` / `project_github_click` | A project sheet opens / its GitHub link is clicked |
| `experience_open` / `experience_detail_open` | A wallet card opens / a row inside it opens |
| `about_open`, `addon_open`, `help_open`, `track_order_open` | The About dropdown, an add-on, What is this?, Track your order |
| `promo_open` / `promo_try` | The promo code box opens / a code is tried (`matched`; the typed text is never stored) |
| **`checkout`** | Get in touch is pressed: the one conversion (`from`: summary or paybar) |
| `contact_click` | Email or LinkedIn on the receipt: `channel` |

Sheets opened by an old address (`/insights`, `/what-is-this`) carry `via: link` and are not counted as taps.

### Database Schema

```sql
CREATE TABLE page_events (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  event_name   TEXT        NOT NULL,
  page_path    TEXT        NOT NULL,
  session_id   TEXT        NOT NULL,
  metadata     JSONB       NOT NULL DEFAULT '{}',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
-- Indexes on: created_at, event_name, session_id
```

`supabase/migrations/20261215000000_analytics_v2.sql` adds row-level security (server-only access), an index for the checkout's events, and `public_stats()`. `supabase/migrations/20261215120000_easter_eggs_found.sql` then makes "Easter eggs found" count visits that typed the code. Run them once, in that order, in the Supabase SQL editor; both are safe to run again.

### Setup

1. Copy `.env.example` to `.env.local` and fill in all values
2. Get your Supabase service role key from: Dashboard → Settings → API
3. Run the setup script to verify connectivity and get the CREATE TABLE SQL:
   ```bash
   npx ts-node --project tsconfig.node.json scripts/setup-supabase.ts
   ```
4. Paste the printed SQL into the [Supabase SQL editor](https://supabase.com/dashboard/project/_/sql)
5. Then run `supabase/migrations/20261215000000_analytics_v2.sql` and `supabase/migrations/20261215120000_easter_eggs_found.sql` there too, in that order (the Track your order numbers need them)

### Accessing the Dashboard

Navigate to `/dashboard` and enter the password from `DASHBOARD_PASSWORD` in your environment. It shows visitors, checkouts and conversion, how far visits get, what checkouts open and each checkout's path, what people open, conversion by source and layout, the promo code easter egg, and the latest visits. The password is checked on the server only; signing in sets an httpOnly cookie that lasts a week. Changing `DASHBOARD_PASSWORD` signs every session out. Never add a `NEXT_PUBLIC_` copy of it.

### Pausing Tracking

The dashboard and the exercise tracker are never tracked: their layouts load no analytics code, and `/api/track` refuses events from their paths.

Only visits to www.abhibegur.com (or abhibegur.com) are recorded. Vercel preview links, Vercel's own check of each new deployment and local servers send nothing (`TRACKED_HOSTS` in `types/analytics.ts`, checked in the browser and again in `/api/track`).

To stop your own interactions from being recorded (e.g. while reviewing the dashboard), click **"Pause Tracking"** in the dashboard header. The button turns terracotta to indicate tracking is off. Click **"Resume Tracking"** to re-enable it.

The paused state persists across tabs and page refreshes via `localStorage`, in that browser only: pause each browser and phone you use. You can also toggle it from the browser console on any page:

```js
localStorage.setItem('ab_tracking_paused', 'true')   // pause
localStorage.setItem('ab_tracking_paused', 'false')  // resume
```

---

## Exercise Tracker

The `/exercise-tracker` page is a self-contained half marathon training dashboard targeting the Monterey Half Marathon on November 8, 2026.

### Setup

1. Run the Supabase migration to create the three tables and seed the 24-week plan:
   - Open the [Supabase SQL editor](https://supabase.com/dashboard/project/_/sql)
   - Paste the contents of `supabase/migrations/20260525000000_exercise_tracker.sql` and run it

2. Add the following to `.env.local`:
   ```
   NEXT_PUBLIC_TRACKER_PIN=yourpin
   ```
   Add `ANTHROPIC_API_KEY` too: the recalibration coach uses it.

### Owner Access

The page is publicly readable. To log workouts or trigger recalibration, click the small **Owner** link in the top-right corner and enter the PIN. The unlocked state persists for the browser session via `sessionStorage`.

### AI Recalibration

At the end of each training week (after logging at least 3 workouts), click **Recalibrate My Plan**. The page sends the week's performance data to Claude, which returns a JSON adjustment plan. The client automatically applies the changes to the `training_plan` table and records the event in `recalibration_log`.

### Database Tables

| Table | Purpose |
|-------|---------|
| `training_plan` | 24-week plan with planned runs and lifts per week |
| `workout_logs` | Every run and lift logged by the owner |
| `recalibration_log` | History of every AI recalibration event |

---

## Updating Content

Every word the checkout shows (your order, projects, add-ons, wallet cards, summary, receipt, Track your order, What is this?) is managed from a single file: **`lib/data.ts`**. It is copied word for word from the approved prototype in `prototypes/checkout/`, so change the words there first. No need to touch any component files for routine content updates.
