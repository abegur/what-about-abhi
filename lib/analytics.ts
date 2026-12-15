// lib/analytics.ts
// Fire-and-forget analytics client.
// Call track() from event handlers and useEffect, never during render.
// Every call is non-blocking and fails silently: the visit is never interrupted.
//
// Each event carries:
// - session_id: one visit (sessionStorage, ends when the tab closes)
// - metadata.visitor_id: a random id kept in localStorage, so a return visit links to the first.
//   It holds no personal data.
// - metadata.v: the site version (2 = the checkout site), so old and new events never mix.

import { TRACKED_HOSTS, type EventName } from '@/types/analytics'

const SITE_VERSION = 2

function storedId(storage: Storage, key: string): string {
  let id = storage.getItem(key)
  if (!id) {
    id = crypto.randomUUID()
    storage.setItem(key, id)
  }
  return id
}

function getSessionId(): string {
  if (typeof window === 'undefined') return ''
  try { return storedId(sessionStorage, 'ab_session_id') } catch { return '' }
}

function getVisitorId(): string {
  if (typeof window === 'undefined') return ''
  try { return storedId(localStorage, 'ab_visitor_id') } catch { return '' }
}

// How far down the checkout this visit has got (the furthest step seen), for page_exit.
let furthest: { index: number; step: string } | null = null

export function noteStep(index: number, step: string): void {
  if (!furthest || index > furthest.index) furthest = { index, step }
}

export function furthestStep(): string | null {
  return furthest?.step ?? null
}

export function isTrackingPaused(): boolean {
  if (typeof window === 'undefined') return false
  try { return localStorage.getItem('ab_tracking_paused') === 'true' } catch { return false }
}

export function setTrackingPaused(paused: boolean): void {
  if (typeof window === 'undefined') return
  try { localStorage.setItem('ab_tracking_paused', String(paused)) } catch {}
  window.dispatchEvent(new Event(PAUSE_EVENT))
}

// For useSyncExternalStore: the pause switch, kept in step across tabs (storage) and in this tab
const PAUSE_EVENT = 'ab-tracking-paused'
export function subscribeTrackingPaused(onChange: () => void): () => void {
  window.addEventListener('storage', onChange)
  window.addEventListener(PAUSE_EVENT, onChange)
  return () => {
    window.removeEventListener('storage', onChange)
    window.removeEventListener(PAUSE_EVENT, onChange)
  }
}

interface TrackOptions {
  // Use for events sent as the page goes away (page_exit): the browser delivers it after the tab closes.
  beacon?: boolean
}

export function track(
  event_name: EventName,
  page_path: string,
  metadata: Record<string, unknown> = {},
  options: TrackOptions = {}
): void {
  if (typeof window === 'undefined') return
  if (!TRACKED_HOSTS.includes(location.hostname)) return // previews, Vercel's checks and local servers
  if (isTrackingPaused()) return
  const session_id = getSessionId()
  if (!session_id) return

  const visitor_id = getVisitorId()
  const body = JSON.stringify({
    event_name,
    page_path,
    session_id,
    metadata: { ...metadata, v: SITE_VERSION, ...(visitor_id ? { visitor_id } : {}) },
  })

  if (options.beacon && typeof navigator.sendBeacon === 'function') {
    try {
      if (navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }))) return
    } catch {}
  }

  // Fire-and-forget: no await, swallow all errors
  fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
    keepalive: Boolean(options.beacon),
  }).catch(() => {})
}
