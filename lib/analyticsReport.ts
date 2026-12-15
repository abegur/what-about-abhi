// lib/analyticsReport.ts
// The private dashboard's numbers (server only). Reads the checkout site's events
// (metadata.v = 2) from Supabase a page at a time, so totals are never cut off at
// Supabase's 1,000-row response limit, then counts them with lib/analyticsSummary.ts.
// Shared by /api/analytics and /api/insights so neither has to call the other over HTTP.

import { supabaseAdmin } from '@/lib/supabase'
import { summarize, type RawEvent } from '@/lib/analyticsSummary'
import type { DashboardReport } from '@/types/analytics'

const PAGE = 1000
// Far above what a personal site sends; past it the report says so (capped) rather than stalling
const MAX_EVENTS = 200_000

export async function buildDashboardReport(): Promise<DashboardReport> {
  const events: RawEvent[] = []
  for (let from = 0; from < MAX_EVENTS; from += PAGE) {
    const { data, error } = await supabaseAdmin
      .from('page_events')
      .select('event_name,session_id,page_path,metadata,created_at')
      .eq('metadata->>v', '2')
      .order('created_at', { ascending: true })
      .order('id', { ascending: true })
      .range(from, from + PAGE - 1)
    if (error) throw new Error(error.message)
    events.push(...((data ?? []) as RawEvent[]))
    if (!data || data.length < PAGE) return summarize(events)
  }
  return summarize(events, new Date(), true)
}
