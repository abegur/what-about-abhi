// lib/analyticsSummary.ts
// Turns the checkout's raw events into the private dashboard's numbers
// (prototypes/checkout/TRACKING.md, "Dashboard" and "Counting rules").
// A pure function with no imports beyond types, so it can be tested on made-up events;
// lib/analyticsReport.ts reads the events from Supabase and calls it.
//
// Counting rules:
// - People are counted (sessions), not clicks.
// - Sessions under 5 seconds are dropped (bots, accidental hits).
// - Sheets an old address opened by itself (metadata.via = "link") are not counted as opens.
// - "What checkouts open" counts only what was opened before the checkout in that visit.

import type { DashboardReport, Segment } from '@/types/analytics'

export interface RawEvent {
  event_name: string
  session_id: string
  page_path: string
  metadata: Record<string, unknown> | null
  created_at: string
}

export const STEPS = ['order', 'addons', 'pay', 'summary', 'track'] as const
const SESSION_MIN_SECONDS = 5
const DAYS = 30
const TIME_ZONE = 'America/Los_Angeles'

interface Session {
  id: string
  visitor: string
  start: number
  end: number
  exitSeconds: number
  exited: boolean // a page_exit arrived, so exitSeconds is the on-screen time
  source: string | null
  layout: string | null
  entry: string | null
  checkoutAt: number | null
  checkoutFrom: string | null
  steps: Set<string>
  /** Everything opened by a tap, in order of first open, with when. */
  opened: { item: string; at: number }[]
  promoFound: boolean
  promoTried: boolean
  promoMatched: boolean
}

const str = (v: unknown): string | null => (typeof v === 'string' && v ? v : null)

/** The item an event opened, or null if it opens nothing (or an address opened it). */
export function itemOf(name: string, m: Record<string, unknown>): string | null {
  if (m.via === 'link') return null
  switch (name) {
    case 'project_open': return str(m.project) && `project:${m.project}`
    case 'experience_open': return str(m.card) && `card:${m.card}`
    case 'addon_open': return str(m.addon) && `addon:${m.addon}`
    case 'about_open': return 'about'
    case 'help_open': return 'help'
    case 'track_order_open': return 'track'
    case 'promo_open': return 'promo'
    case 'project_github_click': return str(m.project) && `github:${m.project}`
    case 'experience_detail_open': return str(m.card) && str(m.detail) && `detail:${m.card}/${m.detail}`
    default: return null
  }
}

/** Items that count as "opened" for What checkouts open (not GitHub clicks or rows inside a card). */
const isDriver = (item: string) => !item.startsWith('github:') && !item.startsWith('detail:')

const dayOf = (t: number) => new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date(t)) // YYYY-MM-DD
const share = (n: number, of: number) => (of > 0 ? n / of : 0)
const byPeople = <T extends { people: number }>(a: T, b: T) => b.people - a.people

function median(xs: number[]): number | null {
  if (!xs.length) return null
  const s = [...xs].sort((a, b) => a - b), mid = s.length >> 1
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2)
}

function segment(sessions: Session[], keyOf: (s: Session) => string | null): Segment[] {
  const map = new Map<string, Segment>()
  for (const s of sessions) {
    const key = keyOf(s) ?? 'unknown'
    const seg = map.get(key) ?? { key, sessions: 0, checkouts: 0, rate: 0 }
    seg.sessions++
    if (s.checkoutAt !== null) seg.checkouts++
    map.set(key, seg)
  }
  return [...map.values()].map((g) => ({ ...g, rate: share(g.checkouts, g.sessions) })).sort((a, b) => b.sessions - a.sessions)
}

/** Counts distinct sessions per key. */
function people<K extends string>(pairs: Iterable<[string, K]>): Map<K, number> {
  const seen = new Map<K, Set<string>>()
  for (const [sid, key] of pairs) {
    const set = seen.get(key) ?? new Set<string>()
    set.add(sid)
    seen.set(key, set)
  }
  return new Map([...seen].map(([k, set]) => [k, set.size]))
}

export function summarize(events: RawEvent[], now: Date = new Date(), capped = false): DashboardReport {
  // ── Group into sessions, in time order ──────────────────────────────────────
  const sorted = [...events].sort((a, b) => a.created_at.localeCompare(b.created_at))
  const all = new Map<string, Session>()
  for (const e of sorted) {
    const t = new Date(e.created_at).getTime()
    if (!Number.isFinite(t) || !e.session_id) continue
    const m = e.metadata ?? {}
    let s = all.get(e.session_id)
    if (!s) {
      s = {
        id: e.session_id, visitor: str(m.visitor_id) ?? e.session_id, start: t, end: t, exitSeconds: 0, exited: false,
        source: null, layout: null, entry: null, checkoutAt: null, checkoutFrom: null, steps: new Set(),
        opened: [], promoFound: false, promoTried: false, promoMatched: false,
      }
      all.set(e.session_id, s)
    }
    s.end = Math.max(s.end, t)
    switch (e.event_name) {
      case 'page_view':
        s.source ??= str(m.source); s.layout ??= str(m.layout); s.entry ??= str(m.entry) ?? e.page_path
        break
      case 'page_exit':
        if (typeof m.seconds === 'number') { s.exited = true; if (m.seconds > s.exitSeconds) s.exitSeconds = m.seconds }
        break
      case 'section_view':
        if (str(m.step)) s.steps.add(m.step as string)
        break
      case 'checkout':
        if (s.checkoutAt === null) { s.checkoutAt = t; s.checkoutFrom = str(m.from) }
        break
      case 'promo_try':
        s.promoTried = true
        if (m.matched === true) s.promoMatched = true
        break
    }
    if (e.event_name === 'promo_open') s.promoFound = true
    const item = itemOf(e.event_name, m)
    if (item && !s.opened.some((o) => o.item === item)) s.opened.push({ item, at: t })
  }

  // Which visits count matches public_stats() (the longer of page_exit's seconds and the events' span, at least
  // 5 seconds). Time on site is page_exit's seconds, the on-screen time: the span also counts time the tab sat
  // in the background, so it is only the fallback for a visit whose page_exit never arrived.
  const span = (s: Session) => Math.round((s.end - s.start) / 1000)
  const seconds = (s: Session) => (s.exited ? s.exitSeconds : span(s))
  const sessions = [...all.values()].filter((s) => Math.max(s.exitSeconds, span(s)) >= SESSION_MIN_SECONDS)
  const checkedOut = sessions.filter((s) => s.checkoutAt !== null)
  const others = sessions.filter((s) => s.checkoutAt === null)

  // ── Visits and checkouts by day ─────────────────────────────────────────────
  const days = new Map<string, { visits: number; checkouts: number }>()
  for (let i = DAYS - 1; i >= 0; i--) days.set(dayOf(now.getTime() - i * 86_400_000), { visits: 0, checkouts: 0 })
  for (const s of sessions) {
    const d = days.get(dayOf(s.start))
    if (d) { d.visits++; if (s.checkoutAt !== null) d.checkouts++ }
  }

  // ── What checkouts open ─────────────────────────────────────────────────────
  const items = new Set(sessions.flatMap((s) => s.opened.map((o) => o.item)).filter(isDriver))
  const drivers = [...items].map((item) => {
    const co = checkedOut.filter((s) => s.opened.some((o) => o.item === item && o.at <= s.checkoutAt!)).length
    const ot = others.filter((s) => s.opened.some((o) => o.item === item)).length
    return { item, checked_out: co, others: ot, checked_out_share: share(co, checkedOut.length), others_share: share(ot, others.length) }
    // on a tie, the item other visitors open less comes first: it is the one that sets checkouts apart
  }).sort((a, b) => b.checked_out_share - a.checked_out_share || a.others_share - b.others_share || a.item.localeCompare(b.item))

  const checkout_paths = checkedOut
    .sort((a, b) => b.checkoutAt! - a.checkoutAt!)
    .slice(0, 20)
    .map((s) => ({
      session_id: s.id,
      at: new Date(s.checkoutAt!).toISOString(),
      seconds_to_checkout: Math.round((s.checkoutAt! - s.start) / 1000),
      from: s.checkoutFrom,
      source: s.source,
      path: s.opened.filter((o) => o.at <= s.checkoutAt!).map((o) => o.item),
    }))

  // ── Steps, projects, rankings ───────────────────────────────────────────────
  const funnel = STEPS.map((step) => {
    const n = sessions.filter((s) => s.steps.has(step)).length
    return { step, sessions: n, share: share(n, sessions.length) }
  })

  const opens = (prefix: string) =>
    people(sessions.flatMap((s) => s.opened.filter((o) => o.item.startsWith(prefix)).map((o) => [s.id, o.item.slice(prefix.length)] as [string, string])))
  const projectOpens = opens('project:'), githubClicks = opens('github:')
  const projects = [...new Set([...projectOpens.keys(), ...githubClicks.keys()])]
    .map((project) => {
      const opened = projectOpens.get(project) ?? 0, github = githubClicks.get(project) ?? 0
      return { project, opened, github, click_through: share(github, opened) }
    })
    .sort((a, b) => b.opened - a.opened || a.project.localeCompare(b.project))

  const ranked = (prefix: string) => [...opens(prefix)].map(([id, n]) => ({ id, people: n })).sort(byPeople)
  const addons = ranked('addon:').map(({ id, people: n }) => ({ addon: id, people: n }))
  const cards = ranked('card:').map(({ id, people: n }) => ({ card: id, people: n }))
  const details = ranked('detail:').slice(0, 10).map(({ id, people: n }) => {
    const [card, detail] = id.split('/')
    return { card, detail, people: n }
  })

  // ── Easter eggs ─────────────────────────────────────────────────────────────
  // The code is hidden until someone types it, so a finder is a visit that typed BREAKCHECKOUT.
  const finders = sessions.filter((s) => s.promoMatched), nonFinders = sessions.filter((s) => !s.promoMatched)
  const rate = (list: Session[]) => share(list.filter((s) => s.checkoutAt !== null).length, list.length)

  const latest = [...sessions].sort((a, b) => b.start - a.start).slice(0, 50)

  return {
    totals: {
      visitors: new Set(sessions.map((s) => s.visitor)).size,
      sessions: sessions.length,
      checkouts: checkedOut.length,
      conversion_rate: share(checkedOut.length, sessions.length),
      median_seconds: median(sessions.map(seconds)),
    },
    by_day: [...days].map(([day, d]) => ({ day, ...d })),
    drivers,
    checkout_paths,
    funnel,
    projects,
    addons,
    cards,
    details,
    by_source: segment(sessions, (s) => s.source),
    by_layout: segment(sessions, (s) => s.layout),
    easter_eggs: {
      found: sessions.filter((s) => s.promoFound).length,
      tried: sessions.filter((s) => s.promoTried).length,
      matched: finders.length,
      finders_conversion: rate(finders),
      others_conversion: rate(nonFinders),
    },
    sessions: latest.map((s) => ({
      session_id: s.id,
      started_at: new Date(s.start).toISOString(),
      seconds: seconds(s),
      entry: s.entry,
      source: s.source,
      layout: s.layout,
      checked_out: s.checkoutAt !== null,
      opened: s.opened.map((o) => o.item),
    })),
    short_sessions: all.size - sessions.length,
    events_read: events.length,
    capped,
    last_updated: now.toISOString(),
  }
}
