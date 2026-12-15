'use client'
// components/dashboard/Bars.tsx
// The dashboard's bar pieces, in plain HTML (dataviz mark specs: thin bars, a 4px rounded
// data end, square at the baseline, the value in text color at the tip, a hover title on each).

import { ACCENT } from './labels'

/** One thin bar on its own track, its value beside it. `share` is 0 to 1 of the track. */
export function Bar({ share, color = ACCENT, value, title, thickness = 8 }: {
  share: number; color?: string; value: string; title: string; thickness?: number
}) {
  const w = Math.max(0, Math.min(1, share)) * 100
  return (
    <div className="flex items-center gap-3" title={title}>
      <div className="flex-1 min-w-0" style={{ height: thickness }}>
        {w > 0 && <div className="h-full rounded-r-[4px]" style={{ width: `${w}%`, minWidth: 2, background: color }} />}
      </div>
      <span className="w-20 shrink-0 text-right text-warm/70 text-xs tabular-nums">{value}</span>
    </div>
  )
}

/** A named row of one or more bars (a meter list row). */
export function BarRow({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <li className="grid grid-cols-1 sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)] gap-x-4 gap-y-1 items-center py-2">
      <span className="text-warm/80 text-sm truncate" title={name}>{name}</span>
      <div className="flex flex-col gap-[2px]">{children}</div>
    </li>
  )
}

/** The legend for two-series rows: a swatch beside each name, never colored text. */
export function Legend({ items }: { items: { color: string; label: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 mb-3">
      {items.map((it) => (
        <li key={it.label} className="flex items-center gap-2 text-warm/60 text-xs">
          <span className="inline-block w-3 h-2 rounded-[2px]" style={{ background: it.color }} aria-hidden="true" />
          {it.label}
        </li>
      ))}
    </ul>
  )
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="text-warm/30 text-sm py-6">{children}</p>
}
