'use client'
// components/dashboard/KPICards.tsx
// The top row: visitors, checkouts (Get in touch pressed), conversion rate, median time on site.

import type { DashboardReport } from '@/types/analytics'
import { count, duration, pct } from './labels'

export default function KPICards({ totals }: { totals: DashboardReport['totals'] }) {
  const cards = [
    { label: 'Visitors', value: count(totals.visitors), sub: `${count(totals.sessions)} visits` },
    { label: 'Checkouts', value: count(totals.checkouts), sub: 'pressed Get in touch' },
    { label: 'Conversion rate', value: pct(totals.conversion_rate), sub: 'of visits checked out' },
    { label: 'Median time on site', value: duration(totals.median_seconds), sub: 'per visit' },
  ]

  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div key={card.label} className="bg-surface border border-warm/5 rounded-2xl p-5 flex flex-col gap-2">
          <p className="text-warm/50 text-xs">{card.label}</p>
          <p className="text-cream text-3xl font-semibold leading-none mt-1">{card.value}</p>
          <p className="text-warm/30 text-[11px]">{card.sub}</p>
        </div>
      ))}
    </div>
  )
}
