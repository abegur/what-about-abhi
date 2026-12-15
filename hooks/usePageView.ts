'use client'
// hooks/usePageView.ts
// page_view once per visit when the page loads; page_exit whenever the tab is hidden or closed
// (sent as a beacon so it survives the tab closing). See prototypes/checkout/TRACKING.md.
// page_exit's seconds are on-screen time: the clock runs only while the page is visible and carries
// across reloads in the same tab, so a tab left in the background never adds time (fixed 2026-12-15:
// a few tabs left open made the dashboard's median time on site read 43 minutes).
// Use via AnalyticsProvider; do not call directly in layout.tsx (Server Component).

import { useEffect } from 'react'
import { furthestStep, track } from '@/lib/analytics'

// Private pages: never tracked (/api/track refuses them too)
const EXCLUDED_PATHS = ['/dashboard', '/exercise-tracker']
// The phone is drawn in a frame from this width up (same query as the checkout's CSS)
const FRAMED = '(min-width: 56.0625rem)'

// Where the visit came from, as a category only: the referring address itself is never stored
export function sourceOf(referrer: string, ownHost: string): 'linkedin' | 'github' | 'google' | 'direct' | 'other' {
  if (!referrer) return 'direct'
  let host = ''
  try { host = new URL(referrer).hostname.toLowerCase() } catch { return 'other' }
  if (host === ownHost) return 'direct'
  if (host.includes('linkedin.') || host === 'lnkd.in') return 'linkedin'
  if (host.includes('github.')) return 'github'
  if (host.includes('google.')) return 'google'
  return 'other'
}

// One page_view per page load, even when React runs effects twice in development
let viewSent = false

// The visit's on-screen time so far, kept with the visit (sessionStorage ends when the tab closes)
const ON_SCREEN_KEY = 'ab_on_screen_ms'
function onScreenSoFar(): number {
  try { return Number(sessionStorage.getItem(ON_SCREEN_KEY)) || 0 } catch { return 0 }
}
function keepOnScreen(ms: number): void {
  try { sessionStorage.setItem(ON_SCREEN_KEY, String(ms)) } catch {}
}

export function usePageView(): void {
  useEffect(() => {
    const entry = location.pathname
    if (EXCLUDED_PATHS.some((p) => entry.startsWith(p))) return

    if (!viewSent) {
      viewSent = true
      track('page_view', entry, {
        source: sourceOf(document.referrer, location.hostname),
        entry,
        layout: matchMedia(FRAMED).matches ? 'frame' : 'mobile',
      })
    }

    // When the page came into view (null while it is hidden)
    let shownAt: number | null = document.visibilityState === 'visible' ? Date.now() : null
    const onVisibility = () => {
      if (document.visibilityState === 'visible') { shownAt ??= Date.now(); return }
      if (shownAt === null) return // already hidden: some browsers report it twice
      const total = onScreenSoFar() + (Date.now() - shownAt)
      shownAt = null
      keepOnScreen(total)
      track('page_exit', location.pathname, {
        seconds: Math.round(total / 1000),
        furthest_step: furthestStep(),
      }, { beacon: true })
    }
    document.addEventListener('visibilitychange', onVisibility)
    return () => document.removeEventListener('visibilitychange', onVisibility)
  }, [])
}
