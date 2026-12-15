'use client'
// components/dashboard/CheckoutPaths.tsx
// Each checkout's path: what the visitor opened, in order, before pressing Get in touch.

import type { DashboardReport } from '@/types/analytics'
import { duration, itemLabel, sourceLabel, when } from './labels'
import { Empty } from './Bars'

export default function CheckoutPaths({ paths }: { paths: DashboardReport['checkout_paths'] }) {
  if (paths.length === 0) return <Empty>No checkouts yet</Empty>
  return (
    // Scrolls inside its box (Section fill on the dashboard) instead of stretching the page
    <ol className="divide-y divide-warm/5">
      {paths.map((p) => (
        <li key={p.session_id} className="py-3">
          <p className="text-warm/50 text-xs mb-2">
            {when(p.at)} · from {sourceLabel(p.source)} · {duration(p.seconds_to_checkout)} to get in touch
            {p.from === 'paybar' ? ' · pay bar' : ''}
          </p>
          {p.path.length ? (
            <ol className="flex flex-wrap items-center gap-1.5">
              {p.path.map((item, i) => (
                <li key={item} className="flex items-center gap-1.5">
                  {i > 0 && <span className="text-warm/25 text-xs" aria-hidden="true">›</span>}
                  <span className="text-warm/80 text-xs bg-background border border-warm/5 rounded-full px-2.5 py-1">{itemLabel(item)}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-warm/40 text-xs">Opened nothing first</p>
          )}
        </li>
      ))}
    </ol>
  )
}
