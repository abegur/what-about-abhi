// app/api/stats/route.ts
// The public numbers for the Track your order sheet: totals only, never sessions or raw events.
// Counted in Postgres (public_stats() in supabase/migrations/20261215000000_analytics_v2.sql)
// and cached at the edge for five minutes, so visitors never trigger a fresh count each.

import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import type { PublicStats } from '@/types/analytics'

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin.rpc('public_stats')
    if (error) throw new Error(error.message)
    return NextResponse.json({ ok: true, ...(data as PublicStats) }, {
      headers: { 'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=600' },
    })
  } catch (err) {
    console.error('[stats] Error:', err)
    return NextResponse.json({ ok: false }, { headers: { 'Cache-Control': 'no-store' } })
  }
}
