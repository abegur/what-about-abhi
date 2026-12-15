// app/api/track/route.ts
// Receives analytics events from the browser and writes them to Supabase.
// Open to anyone, so it only accepts the event names in types/analytics.ts and small payloads.
// The private pages (dashboard, exercise tracker) are never tracked, whatever a browser sends.
// Only requests to the real site are written: preview links, Vercel's deploy checks and local servers are not.
// Always answers 200: errors are logged on the server and never reach the visitor.

import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { EVENT_NAMES, TRACKED_HOSTS } from '@/types/analytics'

const ALLOWED = new Set<string>(EVENT_NAMES)
const MAX_METADATA_BYTES = 2048
const NO_STORE = { 'Cache-Control': 'no-store' }
const PRIVATE_PATHS = ['/dashboard', '/exercise-tracker']

function isPrivatePath(path: string): boolean {
  return PRIVATE_PATHS.some((p) => path === p || path.startsWith(`${p}/`) || path.startsWith(`${p}?`))
}

// The address the request was sent to (Vercel passes it on as x-forwarded-host), without a port
function isTrackedHost(req: NextRequest): boolean {
  const host = (req.headers.get('x-forwarded-host') ?? req.headers.get('host') ?? '').split(',')[0].trim().toLowerCase()
  return TRACKED_HOSTS.includes(host.replace(/:\d+$/, ''))
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export async function POST(req: NextRequest) {
  if (!isTrackedHost(req)) return NextResponse.json({ ok: true }, { headers: NO_STORE }) // quietly not recorded
  const body = await req.json().catch(() => null)
  if (!isPlainObject(body)) return NextResponse.json({ ok: false }, { headers: NO_STORE })

  try {
    const { event_name, page_path, session_id } = body
    const metadata = body?.metadata ?? {}

    const valid =
      typeof event_name === 'string' && ALLOWED.has(event_name) &&
      typeof page_path === 'string' && page_path.startsWith('/') && page_path.length <= 200 && !isPrivatePath(page_path) &&
      typeof session_id === 'string' && session_id.length > 0 && session_id.length <= 100 &&
      isPlainObject(metadata) && JSON.stringify(metadata).length <= MAX_METADATA_BYTES

    if (!valid) return NextResponse.json({ ok: false }, { headers: NO_STORE })

    const { error } = await supabaseAdmin.from('page_events').insert({ event_name, page_path, session_id, metadata })
    if (error) console.error('[analytics/track] Supabase insert error:', error.message)
  } catch (err) {
    console.error('[analytics/track] Unexpected error:', err)
  }

  return NextResponse.json({ ok: true }, { headers: NO_STORE })
}
