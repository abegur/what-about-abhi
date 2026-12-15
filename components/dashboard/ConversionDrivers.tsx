'use client'
// components/dashboard/ConversionDrivers.tsx
// What checkouts open: for each item, the share of visitors who got in touch that opened it
// before pressing Get in touch, next to the share of everyone else who opened it.
// The list scrolls inside its box (same height as Latest visits) so the page stays short on a phone.

import type { DashboardReport } from '@/types/analytics'
import { ACCENT, CONTEXT, count, itemLabel, pct } from './labels'
import { Bar, BarRow, Empty, Legend } from './Bars'

export default function ConversionDrivers({ drivers, checkouts, sessions }: {
  drivers: DashboardReport['drivers']; checkouts: number; sessions: number
}) {
  if (checkouts === 0) return <Empty>No checkouts yet: this fills in once someone presses Get in touch</Empty>
  const others = sessions - checkouts

  return (
    <>
      <Legend items={[
        { color: ACCENT, label: `Got in touch (${count(checkouts)}), opened before pressing it` },
        { color: CONTEXT, label: `Everyone else (${count(others)})` },
      ]} />
      <div className="mt-1 -mr-3 pr-3 overflow-y-auto max-h-[30rem] [scrollbar-width:thin] [scrollbar-color:rgba(184,175,165,0.3)_transparent]">
      <ul className="divide-y divide-warm/5">
        {drivers.map((d) => {
          const name = itemLabel(d.item)
          return (
            <BarRow key={d.item} name={name}>
              <Bar share={d.checked_out_share} color={ACCENT} value={pct(d.checked_out_share)}
                title={`${name}: ${count(d.checked_out)} of ${count(checkouts)} who got in touch`} />
              <Bar share={d.others_share} color={CONTEXT} value={pct(d.others_share)}
                title={`${name}: ${count(d.others)} of ${count(others)} others`} />
            </BarRow>
          )
        })}
      </ul>
      </div>
    </>
  )
}
