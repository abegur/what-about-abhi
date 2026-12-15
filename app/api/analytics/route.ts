// app/api/analytics/route.ts
// The private dashboard's numbers, from the checkout's events (lib/analyticsReport.ts).
// Requires the dashboard session cookie (see lib/dashboardAuth.ts).

import { NextRequest, NextResponse } from 'next/server'
import { isDashboardRequest } from '@/lib/dashboardAuth'
import { buildDashboardReport } from '@/lib/analyticsReport'

export async function GET(req: NextRequest) {
  if (!isDashboardRequest(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: { 'Cache-Control': 'no-store' } })
  }

  try {
    const data = await buildDashboardReport()
    return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } })
  } catch (err) {
    console.error('[analytics] Error:', err)
    return NextResponse.json({ error: 'Internal error' }, { status: 500 })
  }
}
