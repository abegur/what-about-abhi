'use client'
// components/dashboard/EasterEggCounts.tsx
// The promo code easter egg: who opened the box, who tried a code, who typed BREAKCHECKOUT (the
// finders: the code is hidden until typed), and whether finders get in touch more often than everyone else.

import type { DashboardReport } from '@/types/analytics'
import { summary } from '@/lib/data'
import { count, pct } from './labels'

export default function EasterEggCounts({ eggs }: { eggs: DashboardReport['easter_eggs'] }) {
  const tiles = [
    { label: 'Opened the promo box', value: count(eggs.found) },
    { label: 'Tried a code', value: count(eggs.tried) },
    { label: `Typed ${summary.promoCode}`, value: count(eggs.matched) },
  ]
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {tiles.map((t) => (
          <div key={t.label} className="bg-background border border-warm/5 rounded-xl p-4 flex flex-col gap-1">
            <p className="text-cream text-2xl font-semibold">{t.value}</p>
            <p className="text-warm/50 text-xs">{t.label}</p>
          </div>
        ))}
      </div>
      <p className="text-warm/60 text-sm">
        Finders got in touch <span className="text-cream font-semibold">{pct(eggs.finders_conversion)}</span> of the time,
        everyone else <span className="text-cream font-semibold">{pct(eggs.others_conversion)}</span>.
      </p>
    </div>
  )
}
