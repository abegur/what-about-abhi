// types/analytics.ts — Shared TypeScript types for the analytics system

// The events the checkout site sends (prototypes/checkout/TRACKING.md).
// /api/track accepts these names and nothing else.
export const EVENT_NAMES = [
  'page_view',
  'page_exit',
  'section_view',
  'project_open',
  'project_github_click',
  'about_open',
  'addon_open',
  'help_open',
  'experience_open',
  'experience_detail_open',
  'track_order_open',
  'promo_open',
  'promo_try',
  'checkout', // the conversion: Get in touch was pressed
  'contact_click',
] as const

export type EventName = (typeof EVENT_NAMES)[number]

// Still sent by the old pages until the checkout port deletes them (Phase 6). /api/track drops them.
export type LegacyEventName =
  | 'nav_click'
  | 'contact_open'
  | 'scroll_depth'
  | 'easter_egg'
  | 'what_is_this_visit'

export interface TrackingEvent {
  id?: string
  event_name: EventName
  page_path: string
  session_id: string
  metadata: Record<string, unknown>
  created_at?: string
}

export interface PageViewsByDay {
  day: string
  views: number
}

export interface PageViewsByPath {
  page_path: string
  views: number
}

export interface ScrollDepthData {
  depth: 25 | 50 | 75 | 100
  count: number
}

export interface EasterEggCount {
  type: string
  count: number
}

export interface SessionSummary {
  session_id: string
  first_seen: string
  last_seen: string
  event_count: number
  pages_visited: string[]
}

export interface NavClickData {
  destination: string
  clicks: number
}

export interface SectionViewData {
  section: string
  count: number
}

/** The old site's dashboard numbers. Read only by app/_legacy/ and lib/insightsHelpers.ts until Phase 6. */
export interface AnalyticsData {
  page_views_by_day: PageViewsByDay[]
  page_views_by_path: PageViewsByPath[]
  unique_sessions: number
  total_views: number
  scroll_depth_distribution: ScrollDepthData[]
  easter_egg_counts: EasterEggCount[]
  avg_time_by_path: Array<{ page_path: string; avg_seconds: number }>
  nav_clicks: NavClickData[]
  recent_sessions: SessionSummary[]
  section_views: SectionViewData[]
  last_updated: string
}

export interface InsightCard {
  title: string
  body: string
  metric: string
  icon: string
}

// ── The private dashboard (/api/analytics), counted from the checkout's events ──
// Built by lib/analyticsSummary.ts. People are counted (sessions), not clicks; shares are 0 to 1.
// Item keys: "project:brewme", "card:aws", "addon:traveling", "about", "help", "track", "promo",
// and in paths also "github:brewme" and "detail:early-warning/nightly-regression".

export interface Segment {
  key: string
  sessions: number
  checkouts: number
  rate: number
}

export interface DashboardReport {
  totals: { visitors: number; sessions: number; checkouts: number; conversion_rate: number; median_seconds: number | null }
  /** Last 30 days (Pacific time), oldest first, days with no visits included. */
  by_day: { day: string; visits: number; checkouts: number }[]
  /** What checkouts open: share of checked-out sessions that opened it before checking out,
   *  next to the share of other sessions that opened it at all. Taps only. */
  drivers: { item: string; checked_out: number; others: number; checked_out_share: number; others_share: number }[]
  /** Latest checkouts first: what was opened, in order, before Get in touch. */
  checkout_paths: { session_id: string; at: string; seconds_to_checkout: number; from: string | null; source: string | null; path: string[] }[]
  funnel: { step: string; sessions: number; share: number }[]
  projects: { project: string; opened: number; github: number; click_through: number }[]
  addons: { addon: string; people: number }[]
  cards: { card: string; people: number }[]
  details: { card: string; detail: string; people: number }[]
  by_source: Segment[]
  by_layout: Segment[]
  easter_eggs: { found: number; tried: number; matched: number; finders_conversion: number; others_conversion: number }
  /** Latest 50 sessions. */
  sessions: {
    session_id: string; started_at: string; seconds: number; entry: string | null; source: string | null
    layout: string | null; checked_out: boolean; opened: string[]
  }[]
  /** Sessions dropped for lasting under 5 seconds. */
  short_sessions: number
  events_read: number
  /** True when there were more events than the server reads in one go (see lib/analyticsReport.ts). */
  capped: boolean
  last_updated: string
}

// What /api/stats returns: the public numbers on the Track your order sheet.
export interface PublicStats {
  visitors_this_month: number
  most_opened_experience: { id: string; people: number } | null
  most_opened_project: { id: string; people: number } | null
  easter_eggs_found: number
  /** The card or project most checkouts opened before Get in touch; null under 3 checkouts */
  contact_driver: { id: string; people: number } | null
  /** Share (0 to 1) of visits that scrolled down to Get in touch; null under 20 visits */
  contact_reach: number | null
  updated_at: string
}
