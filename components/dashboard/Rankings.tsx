'use client'
// components/dashboard/Rankings.tsx
// What people open most: projects (with GitHub click-through), add-ons, experience cards,
// and the rows read inside the cards. People are counted, not clicks.

import type { DashboardReport } from '@/types/analytics'
import { count, detailLabel, labels, pct } from './labels'
import { Bar, BarRow, Empty } from './Bars'

function Ranked({ title, rows }: { title: string; rows: { key: string; name: string; people: number }[] }) {
  const top = Math.max(1, ...rows.map((r) => r.people))
  return (
    <div>
      <h3 className="text-warm/60 text-xs mb-2">{title}</h3>
      {rows.length ? (
        <ul>
          {rows.map((r) => (
            <BarRow key={r.key} name={r.name}>
              <Bar share={r.people / top} value={count(r.people)} title={`${r.name}: ${count(r.people)} people`} />
            </BarRow>
          ))}
        </ul>
      ) : <Empty>Nothing opened yet</Empty>}
    </div>
  )
}

export default function Rankings({ report }: { report: DashboardReport }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-x-10 gap-y-8">
      <div>
        <h3 className="text-warm/60 text-xs mb-2">Projects: opened, then clicked through to GitHub</h3>
        {report.projects.length ? (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-warm/40 text-xs text-left">
                <th className="font-normal pb-2">Project</th>
                <th className="font-normal pb-2 pl-3 text-right whitespace-nowrap">Opened</th>
                <th className="font-normal pb-2 pl-3 text-right whitespace-nowrap">GitHub</th>
                <th className="font-normal pb-2 pl-3 text-right whitespace-nowrap">Click-through</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {report.projects.map((p) => (
                <tr key={p.project} className="border-t border-warm/5">
                  <td className="py-2 text-warm/80">{labels.project(p.project)}</td>
                  <td className="py-2 pl-3 text-right text-warm/70 tabular-nums whitespace-nowrap">{count(p.opened)}</td>
                  <td className="py-2 pl-3 text-right text-warm/70 tabular-nums whitespace-nowrap">{count(p.github)}</td>
                  <td className="py-2 pl-3 text-right text-warm/70 tabular-nums whitespace-nowrap">{p.opened ? pct(p.click_through) : 'n/a'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : <Empty>No projects opened yet</Empty>}
      </div>
      <Ranked title="Experience cards" rows={report.cards.map((c) => ({ key: c.card, name: labels.card(c.card), people: c.people }))} />
      <Ranked title="Add-ons" rows={report.addons.map((a) => ({ key: a.addon, name: labels.addon(a.addon), people: a.people }))} />
      <Ranked title="Rows read inside cards (top 10)"
        rows={report.details.map((d) => ({ key: `${d.card}/${d.detail}`, name: detailLabel(d.card, d.detail), people: d.people }))} />
    </div>
  )
}
