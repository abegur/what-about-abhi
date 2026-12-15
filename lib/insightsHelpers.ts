// lib/insightsHelpers.ts
// insightLines(): the two Insights sentences in the Track your order sheet, from /api/stats.

import type { PublicStats } from '@/types/analytics'

export type InsightsCopy = { title: string; driver: string; reach: string; counting: string }

/** Each line is its sentence, or null while there is too little data to say it
 *  (the sheet then shows "Still counting" and a loading bar in its place). */
export function insightLines(
  stats: Partial<PublicStats>,
  copy: InsightsCopy,
  names: Record<string, string>,
): [string | null, string | null] {
  const name = stats.contact_driver ? names[stats.contact_driver.id] : undefined
  const driver = name ? copy.driver.replace('{name}', name) : null
  const reach = typeof stats.contact_reach === 'number'
    ? copy.reach.replace('{percent}', String(Math.round(stats.contact_reach * 100)))
    : null
  return [driver, reach]
}
