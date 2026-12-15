# Analytics tracking plan for the checkout site

Approved by Abhi on 2026-12-15. Built into the real site in Phase 5 of the port; FEATURES.md's Analytics System section is written from this.

## The one conversion

**`checkout`**: a visitor presses **Get in touch** (the Summary button or the mobile pay bar). That visitor has checked out. Every other event records something a visitor opened, so for any visit we can see what was opened and whether it ended in a checkout. The "Get in touch" step on the left only scrolls the phone and is not a checkout.

## Events

Every event keeps the existing shape (`event_name`, `page_path`, `session_id`, `metadata`) and adds `metadata.v = 2` (site version) and `metadata.visitor_id` (a random id kept in the browser, no personal data, so a return visit links to the first one).

| Event | Fires when | Metadata |
|---|---|---|
| `page_view` | The page loads | `source` (referrer: linkedin, github, google, direct, other), `entry` (address they landed on, e.g. `/projects`), `layout` (`frame` or `mobile`) |
| `page_exit` | The tab closes or is hidden (sent with `navigator.sendBeacon`) | `seconds` (on-screen time so far this visit), `furthest_step` |
| `section_view` | A checkout step first comes into view (inside the phone on desktop) | `step`: `order`, `addons`, `pay`, `summary`, `track` |
| `project_open` | A project tile opens its sheet | `project`, `via` (`tap` or `link`) |
| `project_github_click` | The GitHub link in a project sheet is clicked | `project` |
| `about_open` | "Engineer by trade, product-minded by nature." opens | none |
| `addon_open` | An add-on row opens | `addon` |
| `help_open` | The ? button opens What is this? | `via` |
| `experience_open` | A wallet card opens its sheet | `card`, `via` |
| `experience_detail_open` | A row inside a card's sheet opens | `card`, `detail` (e.g. `nightly-regression`) |
| `track_order_open` | Track your order opens | `via` |
| `promo_open` | The promo code box opens | none |
| `promo_try` | A code is submitted | `matched` (true only for BREAKCHECKOUT: the easter egg is found). The typed text is never stored |
| **`checkout`** | Get in touch is pressed | `from` (`summary` or `paybar`) |
| `contact_click` | Email or LinkedIn is clicked on the receipt | `channel` (`email` or `linkedin`) |

Ids: projects `what-about-abhi`, `brewme`, `nba-forecast`, `otree-visual-markets` (NBA Forecast has no GitHub link). Cards `early-warning`, `aws`, `veeva`, `leeps`, `ucsc`. Add-ons `working-out`, `bay-area-sports`, `friends-family`, `traveling`.

## Counting rules

- Count people (sessions), not clicks: one visitor opening a card three times is one.
- `via: link` marks a sheet opened by an old address (`/insights`, `/what-is-this`; the other old addresses only scroll), so automatic opens are not counted as taps.
- For "what checkouts open", only items opened before the `checkout` event in that visit count.
- Keep the existing filter that drops sessions shorter than 5 seconds, and the pause switch (`ab_tracking_paused`) that keeps Abhi's own visits out.

## Removed

`scroll_depth` (the step funnel replaces it), `nav_click` (the top nav is gone), the old `section_view` names (hero, currently, about), `what_is_this_visit` (now `help_open`), `contact_open` (now `checkout`), and the old easter egg types (name hover, hidden dot, footer message).

## Dashboard (`/dashboard`)

- Top row: visitors, checkouts, conversion rate, median time on site.
- What checkouts open: for each item, the share of checked-out visitors who opened it first, next to the share of other visitors.
- Each checkout's path: what was opened, in order, and the time to checkout.
- Step funnel: Your order, Add-ons, Pay with, Summary, Track.
- Projects with GitHub click-through (GitHub clicks divided by opens).
- Rankings: add-ons, experience cards, details read inside cards.
- Conversion by source and by layout.
- Easter eggs found (typed BREAKCHECKOUT; the code is hidden until then), and whether finders check out more often.
- Session list with a checked-out flag.

## Public numbers (the Track your order sheet)

Visitors this month, Most opened experience, Most opened project, Easter eggs found (Abhi chose both "most opened" rows on 2026-12-14; on 2026-12-15 he made "found" mean typing BREAKCHECKOUT, not opening the box). Served by `/api/stats`.

Two Insights lines under them (wording approved 2026-12-15): "Before getting in touch, people most often open {name}." (from 3 checkouts) and "{percent}% of visits make it down to Get in touch." (from 20 visits). Until there is enough data, a line keeps its loading bar under "Still counting. Check back soon." 

## Build notes

- Each trackable element carries a tag (`data-track="project_open" data-track-id="brewme"`); one shared listener sends it.
- `/api/track` accepts only the event names above and caps metadata size.
- Counting moves into Postgres (a view or function) so totals are not capped by Supabase's default 1,000-row response limit.
- The public numbers come from a new endpoint that returns totals only. The dashboard password moves server-side (no `NEXT_PUBLIC_DASHBOARD_PASSWORD`) and is changed, since the current one ships in the page's JavaScript.

## Supabase

- The project is paused. Abhi unpauses it from the Supabase dashboard when testing starts.
- The same project holds the exercise tracker (`training_plan`, `workout_logs`, `recalibration_log`). Never touch those tables.
- Launch day: download a CSV backup of `page_events`, then clear only `page_events` and `ai_insights_cache`.
