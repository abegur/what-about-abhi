// components/dashboard/labels.ts
// Names and number formats for the dashboard: turns analytics ids ("card:aws") into the
// names the checkout shows, so the dashboard never has its own copy of them.

import { addons, checkoutSteps, shelf, wallet } from '@/lib/data'
import { slug } from '@/lib/slug'

/** The two series colors (checked dataviz palette rules against the dashboard surface #2a2420):
 *  the accent for visitors who got in touch, a warm gray for everyone else. */
export const ACCENT = '#c4703f'
export const CONTEXT = '#b8afa5'

const project = (id: string) => shelf.find((p) => p.id === id)?.name ?? id
const card = (id: string) => wallet.find((c) => c.id === id)?.name ?? id
const addon = (id: string) => addons.find((a) => a.id === id)?.name ?? id

export const labels = { project, card, addon }

export function detailLabel(cardId: string, detail: string): string {
  const row = wallet.find((c) => c.id === cardId)?.activity.find((a) => slug(a.what) === detail)
  return `${card(cardId)}: ${row?.what ?? detail}`
}

/** "project:brewme" -> "BrewMe" (see the item keys in types/analytics.ts). */
export function itemLabel(item: string): string {
  const i = item.indexOf(':')
  const kind = i < 0 ? item : item.slice(0, i), rest = i < 0 ? '' : item.slice(i + 1)
  switch (kind) {
    case 'project': return project(rest)
    case 'card': return card(rest)
    case 'addon': return addon(rest)
    case 'github': return `${project(rest)} on GitHub`
    case 'detail': { const [c, d] = rest.split('/'); return detailLabel(c, d) }
    case 'about': return 'About'
    case 'help': return 'What is this?'
    case 'track': return 'Track your order'
    case 'promo': return 'Promo code'
    default: return item
  }
}

export const stepLabel = (step: string) => checkoutSteps.find((s) => s.step === step)?.label ?? step

const SOURCES: Record<string, string> = { linkedin: 'LinkedIn', github: 'GitHub', google: 'Google', direct: 'Direct', other: 'Other', unknown: 'Unknown' }
const LAYOUTS: Record<string, string> = { frame: 'Laptop (phone frame)', mobile: 'Phone', unknown: 'Unknown' }
export const sourceLabel = (s: string | null) => SOURCES[s ?? 'unknown'] ?? s ?? 'Unknown'
export const layoutLabel = (l: string | null) => LAYOUTS[l ?? 'unknown'] ?? l ?? 'Unknown'

export const pathLabel = (p: string | null) => (!p ? 'Unknown' : p === '/' ? 'Home' : p)
export const pct = (share: number) => `${Math.round(share * 100)}%`
export const count = (n: number) => n.toLocaleString('en-US')

export function duration(seconds: number | null): string {
  if (seconds === null) return 'No data'
  if (seconds < 60) return `${seconds}s`
  const m = Math.floor(seconds / 60), s = seconds % 60
  return m < 60 ? `${m}m ${String(s).padStart(2, '0')}s` : `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`
}

export function when(iso: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(iso))
}
