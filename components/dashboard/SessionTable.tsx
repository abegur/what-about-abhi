'use client'
// components/dashboard/SessionTable.tsx
// The latest visits: when, how long, where they landed and came from, whether they got in
// touch, and what they opened (in order).

import type { DashboardReport } from '@/types/analytics'
import { duration, itemLabel, layoutLabel, pathLabel, sourceLabel, when } from './labels'
import { Empty } from './Bars'

export default function SessionTable({ sessions }: { sessions: DashboardReport['sessions'] }) {
  if (sessions.length === 0) return <Empty>No visits yet</Empty>

  return (
    // Capped height: the rows scroll inside the box, under a header that stays put
    <div className="overflow-auto max-h-[30rem] [scrollbar-width:thin] [scrollbar-color:rgba(184,175,165,0.3)_transparent]">
      <table className="w-full text-sm min-w-[760px] whitespace-nowrap">
        <thead>
          <tr className="border-b border-warm/5">
            {['Started', 'Time', 'Landed on', 'From', 'Layout', 'Got in touch', 'Opened'].map((h) => (
              <th key={h} className="sticky top-0 z-10 bg-surface text-left text-xs text-warm/40 pb-3 pr-6 font-normal">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sessions.map((s) => {
            const opened = s.opened.map(itemLabel).join(', ')
            return (
              <tr key={s.session_id} className="border-b border-warm/5">
                <td className="py-3 pr-6 text-warm/70 whitespace-nowrap">{when(s.started_at)}</td>
                <td className="py-3 pr-6 text-warm/70 tabular-nums">{duration(s.seconds)}</td>
                <td className="py-3 pr-6 text-warm/70">{pathLabel(s.entry)}</td>
                <td className="py-3 pr-6 text-warm/70">{sourceLabel(s.source)}</td>
                <td className="py-3 pr-6 text-warm/70">{layoutLabel(s.layout)}</td>
                <td className="py-3 pr-6">{s.checked_out ? <span className="text-cream font-semibold">Yes</span> : <span className="text-warm/30">No</span>}</td>
                <td className="py-3 text-warm/60 text-xs max-w-[280px] truncate" title={opened}>{opened || 'Nothing'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
