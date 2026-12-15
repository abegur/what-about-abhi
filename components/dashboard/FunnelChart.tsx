'use client'
// components/dashboard/FunnelChart.tsx
// How far down the checkout visits get: the share of visits that saw each step.

import type { DashboardReport } from '@/types/analytics'
import { count, pct, stepLabel } from './labels'
import { Bar, BarRow, Empty } from './Bars'

export default function FunnelChart({ funnel, sessions }: { funnel: DashboardReport['funnel']; sessions: number }) {
  if (sessions === 0) return <Empty>No visits yet</Empty>
  return (
    <ul>
      {funnel.map((f) => (
        <BarRow key={f.step} name={stepLabel(f.step)}>
          <Bar share={f.share} value={pct(f.share)} thickness={12}
            title={`${stepLabel(f.step)}: ${count(f.sessions)} of ${count(sessions)} visits`} />
        </BarRow>
      ))}
    </ul>
  )
}
