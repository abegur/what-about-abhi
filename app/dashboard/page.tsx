'use client'
// app/dashboard/page.tsx — Private analytics dashboard
// Protected by a server-side session: the password is checked by /api/dashboard-login,
// never in the browser, and the session lives in an httpOnly cookie.

// The numbers come from the checkout's events (prototypes/checkout/TRACKING.md, "Dashboard").

import { useState, useEffect, useCallback, useSyncExternalStore } from 'react'
import dynamic from 'next/dynamic'
import type { DashboardReport } from '@/types/analytics'
import { isTrackingPaused, setTrackingPaused, subscribeTrackingPaused } from '@/lib/analytics'
import KPICards from '@/components/dashboard/KPICards'
import ConversionDrivers from '@/components/dashboard/ConversionDrivers'
import CheckoutPaths from '@/components/dashboard/CheckoutPaths'
import FunnelChart from '@/components/dashboard/FunnelChart'
import Rankings from '@/components/dashboard/Rankings'
import ConversionBySegment from '@/components/dashboard/ConversionBySegment'
import EasterEggCounts from '@/components/dashboard/EasterEggCounts'
import SessionTable from '@/components/dashboard/SessionTable'
import { count } from '@/components/dashboard/labels'

// Dynamic import to avoid SSR issues with recharts
const PageViewsChart = dynamic(() => import('@/components/dashboard/PageViewsChart'), { ssr: false })

// ── Password wall ─────────────────────────────────────────────────────────────
function LoginScreen({ onSuccess }: { onSuccess: () => void }) {
  const [input, setInput] = useState('')
  const [error, setError] = useState(false)
  const [checking, setChecking] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input || checking) return
    setChecking(true)
    try {
      const res = await fetch('/api/dashboard-login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: input }),
      })
      if (res.ok) return onSuccess()
      setError(true)
      setInput('')
    } catch {
      setError(true)
    } finally {
      setChecking(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <p className="text-terracotta text-xs tracking-[0.3em] uppercase mb-3">Dashboard</p>
        <h1 className="font-serif text-3xl text-cream mb-8">Enter password</h1>
        <form onSubmit={submit} className="space-y-4">
          {/* 16px text: an iPhone zooms the page in on a smaller field and stays zoomed after signing in */}
          <input
            type="password"
            value={input}
            onChange={(e) => { setInput(e.target.value); setError(false) }}
            placeholder="Password"
            autoFocus
            className={`
              w-full bg-surface border rounded-xl px-4 py-3 text-warm
              placeholder-warm/25 outline-none text-base
              transition-colors duration-200
              ${error ? 'border-red-500/50' : 'border-warm/10 focus:border-terracotta/50'}
            `}
          />
          {error && <p className="text-red-400/70 text-xs">Incorrect password</p>}
          <button
            type="submit"
            disabled={checking}
            className="w-full py-3 bg-terracotta text-background rounded-xl text-sm font-medium hover:bg-terracotta/90 transition-colors duration-200 disabled:opacity-60"
          >
            {checking ? 'Checking…' : 'Enter'}
          </button>
        </form>
      </div>
    </div>
  )
}

// ── Dashboard section wrapper ─────────────────────────────────────────────────
// fill: the content takes the height the row already has (set by the box beside it)
// and scrolls inside it, so a long list never stretches the page
function Section({ title, note, fill, children }: { title: string; note?: string; fill?: boolean; children: React.ReactNode }) {
  return (
    <div className={`bg-surface border border-warm/5 rounded-2xl p-5 sm:p-6${fill ? ' flex flex-col' : ''}`}>
      <h2 className="text-cream text-sm font-medium">{title}</h2>
      {note && <p className="text-warm/35 text-xs mt-1">{note}</p>}
      {fill ? (
        <div className="mt-5 relative flex-1 min-h-[20rem]">
          <div className="absolute inset-y-0 left-0 -right-3 pr-3 overflow-y-auto [scrollbar-width:thin] [scrollbar-color:rgba(184,175,165,0.3)_transparent]">
            {children}
          </div>
        </div>
      ) : (
        <div className="mt-5">{children}</div>
      )}
    </div>
  )
}

// ── Dashboard content ─────────────────────────────────────────────────────────
function DashboardContent({ onSignedOut }: { onSignedOut: () => void }) {
  const [data, setData] = useState<DashboardReport | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // The pause switch lives in localStorage; read it without a server/browser mismatch
  const paused = useSyncExternalStore(subscribeTrackingPaused, isTrackingPaused, () => false)

  const toggleTracking = () => setTrackingPaused(!paused)

  // Refresh bumps this; the effect below fetches and sets state only in the reply's callbacks
  const [reloads, setReloads] = useState(0)

  useEffect(() => {
    let live = true
    fetch('/api/analytics')
      .then(async (res) => {
        if (!live) return
        if (res.status === 401) return onSignedOut()
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        const report: DashboardReport = await res.json()
        if (live) { setData(report); setError(null) }
      })
      .catch((err) => { if (live) setError(err instanceof Error ? err.message : 'Failed to load') })
      .finally(() => { if (live) setLoading(false) })
    return () => { live = false }
  }, [reloads, onSignedOut])

  const fetchData = () => { setLoading(true); setReloads((n) => n + 1) }

  const signOut = async () => {
    await fetch('/api/dashboard-login', { method: 'DELETE' }).catch(() => {})
    onSignedOut()
  }

  const lastUpdated = data?.last_updated
    ? new Date(data.last_updated).toLocaleTimeString('en-US', {
        hour: 'numeric', minute: '2-digit',
      })
    : null

  return (
    <div className="min-h-screen px-4 py-8 sm:px-6 sm:py-12 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      {/* On a phone the buttons sit under the title; beside it they ran off the screen and let the page slide sideways */}
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between mb-8">
        <div>
          <p className="text-terracotta text-xs tracking-[0.3em] uppercase mb-2">Internal</p>
          <h1 className="font-serif text-4xl sm:text-5xl text-cream">Analytics</h1>
          {lastUpdated && data && (
            <p className="text-warm/30 text-xs mt-2">
              Last fetched at {lastUpdated} · {count(data.events_read)} events · {count(data.short_sessions)} visits under 5 seconds left out
              {data.capped && ' · too many events: only the oldest were counted'}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 sm:shrink-0">
          <button
            onClick={toggleTracking}
            className={`text-sm whitespace-nowrap px-4 py-1.5 rounded-full border transition-all duration-200 ${
              paused
                ? 'border-terracotta/60 text-terracotta hover:bg-terracotta hover:text-background'
                : 'border-warm/10 text-warm/50 hover:border-warm/30 hover:text-warm'
            }`}
          >
            {paused ? 'Resume Tracking' : 'Pause Tracking'}
          </button>
          <button
            onClick={fetchData}
            className="text-sm whitespace-nowrap px-4 py-1.5 border border-warm/10 text-warm/50 rounded-full hover:border-terracotta/40 hover:text-warm transition-all duration-200"
          >
            Refresh
          </button>
          <button
            onClick={signOut}
            className="text-sm whitespace-nowrap px-4 py-1.5 border border-warm/10 text-warm/50 rounded-full hover:border-terracotta/40 hover:text-warm transition-all duration-200"
          >
            Sign out
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-surface border border-red-500/20 rounded-xl p-4 text-red-400/70 text-sm">
          Error loading data: {error}
        </div>
      )}

      {loading ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className="bg-surface border border-warm/5 rounded-2xl p-5 h-28 animate-pulse" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Array(4).fill(0).map((_, i) => (
              <div key={i} className="bg-surface border border-warm/5 rounded-2xl p-6 h-72 animate-pulse" />
            ))}
          </div>
        </div>
      ) : data ? (
        <div className="space-y-6">
          <KPICards totals={data.totals} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Section title="Visits and checkouts" note="Last 30 days, Pacific time">
                <PageViewsChart data={data.by_day} />
              </Section>
            </div>
            <Section title="How far visits get" note="Share of visits that saw each step">
              <FunnelChart funnel={data.funnel} sessions={data.totals.sessions} />
            </Section>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Section title="What checkouts open" note="Taps only; sheets an old address opened by itself are left out">
              <ConversionDrivers drivers={data.drivers} checkouts={data.totals.checkouts} sessions={data.totals.sessions} />
            </Section>
            <Section title="Each checkout's path" note="Latest 20, what was opened before Get in touch" fill>
              <CheckoutPaths paths={data.checkout_paths} />
            </Section>
          </div>

          <Section title="What people open" note="People, not clicks">
            <Rankings report={data} />
          </Section>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Section title="Conversion by source and layout">
              <ConversionBySegment bySource={data.by_source} byLayout={data.by_layout} />
            </Section>
            <Section title="Easter egg: the promo code">
              <EasterEggCounts eggs={data.easter_eggs} />
            </Section>
          </div>

          <Section title={`Latest visits (${data.sessions.length})`}>
            <SessionTable sessions={data.sessions} />
          </Section>
        </div>
      ) : null}
    </div>
  )
}

// ── Page root ─────────────────────────────────────────────────────────────────
export default function DashboardPage() {
  // Start by asking for the data: the server answers 401 when there is no valid session,
  // and only then is the password form shown.
  const [authed, setAuthed] = useState(true)
  const signedOut = useCallback(() => setAuthed(false), [])

  if (!authed) {
    return <LoginScreen onSuccess={() => setAuthed(true)} />
  }

  return <DashboardContent onSignedOut={signedOut} />
}
