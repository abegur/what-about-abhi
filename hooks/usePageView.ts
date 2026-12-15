'use client'
// hooks/usePageView.ts
// page_view once per visit when the page loads; page_exit whenever the tab is hidden or closed
// (sent as a beacon so it survives the tab closing). See prototypes/checkout/TRACKING.md.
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

export function usePageView(): void {
  useEffect(() => {
    const entry = location.pathname
    if (EXCLUDED_PATHS.some((p) => entry.startsWith(p))) return

    const start = Date.now()
    if (!viewSent) {
      viewSent = true
      track('page_view', entry, {
        source: sourceOf(document.referrer, location.hostname),
        entry,
        layout: matchMedia(FRAMED).matches ? 'frame' : 'mobile',
      })
    }

    const onHide = () => {
      if (document.visibilityState !== 'hidden') return
      track('page_exit', location.pathname, {
        seconds: Math.round((Date.now() - start) / 1000),
        furthest_step: furthestStep(),
      }, { beacon: true })
    }
    document.addEventListener('visibilitychange', onHide)
    return () => document.removeEventListener('visibilitychange', onHide)
  }, [])
}
