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

// What /api/stats returns: the public numbers on the Track your order sheet.
export interface PublicStats {
  visitors_this_month: number
  most_opened_experience: { id: string; people: number } | null
  most_opened_project: { id: string; people: number } | null
  easter_eggs_found: number
  updated_at: string
}
