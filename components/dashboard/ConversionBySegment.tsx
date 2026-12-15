'use client'
// components/dashboard/ConversionBySegment.tsx
// Conversion by where visits came from and by the layout they saw (phone frame or phone).

import type { Segment } from '@/types/analytics'
import { count, layoutLabel, pct, sourceLabel } from './labels'
import { Empty } from './Bars'

function SegmentTable({ title, rows, name }: { title: string; rows: Segment[]; name: (k: string) => string }) {
  return (
    <div>
      <h3 className="text-warm/60 text-xs mb-2">{title}</h3>
      {rows.length ? (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-warm/40 text-xs text-left">
              <th className="font-normal pb-2">{title.replace(/^By (\w)/, (_, c: string) => c.toUpperCase())}</th>
              <th className="font-normal pb-2 text-right">Visits</th>
              <th className="font-normal pb-2 text-right">Checkouts</th>
              <th className="font-normal pb-2 text-right">Rate</th>
            </tr>
          </thead>
          <tbody className="tabular-nums">
            {rows.map((r) => (
              <tr key={r.key} className="border-t border-warm/5">
                <td className="py-2 text-warm/80">{name(r.key)}</td>
                <td className="py-2 text-right text-warm/70">{count(r.sessions)}</td>
                <td className="py-2 text-right text-warm/70">{count(r.checkouts)}</td>
                <td className="py-2 text-right text-warm/70">{pct(r.rate)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <Empty>No visits yet</Empty>}
    </div>
  )
}

export default function ConversionBySegment({ bySource, byLayout }: { bySource: Segment[]; byLayout: Segment[] }) {
  return (
    <div className="space-y-8">
      <SegmentTable title="By source" rows={bySource} name={(k) => sourceLabel(k)} />
      <SegmentTable title="By layout" rows={byLayout} name={(k) => layoutLabel(k)} />
    </div>
  )
}
