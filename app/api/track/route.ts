// app/api/track/route.ts
// Receives analytics events from the browser and writes them to Supabase.
// Open to anyone, so it only accepts the event names in types/analytics.ts and small payloads.
// The private pages (dashboard, exercise tracker) are never tracked, whatever a browser sends.
// Always answers 200: errors are logged on the server and never reach the visitor.

import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase'
import { EVENT_NAMES } from '@/types/analytics'

const ALLOWED = new Set<string>(EVENT_NAMES)
const MAX_METADATA_BYTES = 2048
const NO_STORE = { 'Cache-Control': 'no-store' }
const PRIVATE_PATHS = ['/dashboard', '/exercise-tracker']

function isPrivatePath(path: string): boolean {
  return PRIVATE_PATHS.some((p) => path === p || path.startsWith(`${p}/`) || path.startsWith(`${p}?`))
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export async function POST(req: NextRequest) {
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
