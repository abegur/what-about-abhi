'use client'
// components/dashboard/PageViewsChart.tsx
// Visits and checkouts per day, last 30 days (Pacific time). Both count visits, so one axis.
// No draw-in animation: it could stall part way, leaving the lines unseen (found in the Phase 5 live test).

import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'
import type { DashboardReport } from '@/types/analytics'
import { ACCENT, CONTEXT } from './labels'
import { Empty, Legend } from './Bars'

const tickStyle = { fill: 'rgba(240,235,227,0.45)', fontSize: 11 }
const shortDay = (v: string) => { const [, m, d] = v.split('-'); return `${Number(m)}/${Number(d)}` }

export default function PageViewsChart({ data }: { data: DashboardReport['by_day'] }) {
  if (!data.some((d) => d.visits > 0)) return <Empty>No visits in the last 30 days yet</Empty>

  return (
    <>
      <Legend items={[{ color: CONTEXT, label: 'Visits' }, { color: ACCENT, label: 'Checkouts' }]} />
      <ResponsiveContainer width="100%" height={240}>
        <LineChart data={data} margin={{ top: 4, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid stroke="rgba(240,235,227,0.06)" vertical={false} />
          <XAxis dataKey="day" tick={tickStyle} tickLine={false} axisLine={false} tickFormatter={shortDay} minTickGap={16} />
          <YAxis tick={tickStyle} tickLine={false} axisLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{ background: '#1a1714', border: '1px solid rgba(240,235,227,0.12)', borderRadius: 8, color: '#f0ebe3', fontSize: 12 }}
            labelStyle={{ color: 'rgba(240,235,227,0.6)', marginBottom: 4 }}
            labelFormatter={(v) => shortDay(String(v))}
            cursor={{ stroke: 'rgba(240,235,227,0.2)' }}
          />
          <Line isAnimationActive={false} type="monotone" dataKey="visits" name="Visits" stroke={CONTEXT} strokeWidth={2} dot={false}
            activeDot={{ r: 4, fill: CONTEXT, stroke: '#2a2420', strokeWidth: 2 }} />
          <Line isAnimationActive={false} type="monotone" dataKey="checkouts" name="Checkouts" stroke={ACCENT} strokeWidth={2} dot={false}
            activeDot={{ r: 4, fill: ACCENT, stroke: '#2a2420', strokeWidth: 2 }} />
        </LineChart>
      </ResponsiveContainer>
    </>
  )
}
