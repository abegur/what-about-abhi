// app/api/insights/route.ts
// GET: return cached AI insights from Supabase
// POST: generate new insights via Claude API from the checkout's numbers, cache, and return
// Requires the dashboard session cookie (see lib/dashboardAuth.ts).

import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { supabaseAdmin } from '@/lib/supabase'
import { isDashboardRequest } from '@/lib/dashboardAuth'
import { buildDashboardReport } from '@/lib/analyticsReport'
import { itemLabel, labels, stepLabel } from '@/components/dashboard/labels'
import type { InsightCard } from '@/types/analytics'

function unauthorized() {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}

function checkAuth(req: NextRequest) {
  return isDashboardRequest(req)
}

export async function GET(req: NextRequest) {
  if (!checkAuth(req)) return unauthorized()

  try {
    const { data } = await supabaseAdmin
      .from('ai_insights_cache')
      .select('content,generated_at')
      .order('generated_at', { ascending: false })
      .limit(1)
      .single()

    if (!data) return NextResponse.json({ insights: null })

    return NextResponse.json({
      insights: JSON.parse(data.content),
      generated_at: data.generated_at,
    }, { headers: { 'Cache-Control': 'no-store' } })
  } catch {
    return NextResponse.json({ insights: null })
  }
}

export async function POST(req: NextRequest) {
  if (!checkAuth(req)) return unauthorized()
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'ANTHROPIC_API_KEY not configured' }, { status: 500 })
  }

  try {
    const r = await buildDashboardReport()
    const pct = (x: number) => Math.round(x * 100)

    // What the model sees: totals and shares only, with the names visitors see (no session ids)
    const summary = {
      visitors: r.totals.visitors,
      visits: r.totals.sessions,
      checkouts: r.totals.checkouts,
      conversion_rate_pct: pct(r.totals.conversion_rate),
      median_seconds_on_site: r.totals.median_seconds,
      how_far_visits_get_pct: r.funnel.map((f) => ({ step: stepLabel(f.step), pct: pct(f.share) })),
      what_checkouts_open: r.drivers.slice(0, 8).map((d) => ({
        item: itemLabel(d.item), checked_out_pct: pct(d.checked_out_share), everyone_else_pct: pct(d.others_share),
      })),
      typical_paths_to_checkout: r.checkout_paths.slice(0, 5).map((p) => ({ opened: p.path.map(itemLabel), seconds: p.seconds_to_checkout })),
      projects: r.projects.map((p) => ({ project: labels.project(p.project), opened: p.opened, github_clicks: p.github })),
      experience_cards: r.cards.map((c) => ({ card: labels.card(c.card), people: c.people })),
      add_ons: r.addons.map((a) => ({ add_on: labels.addon(a.addon), people: a.people })),
      by_source: r.by_source.map((g) => ({ source: g.key, visits: g.sessions, checkouts: g.checkouts })),
      by_layout: r.by_layout.map((g) => ({ layout: g.key, visits: g.sessions, checkouts: g.checkouts })),
      promo_code_easter_egg: { found: r.easter_eggs.found, tried: r.easter_eggs.tried, typed_the_real_code: r.easter_eggs.matched },
    }

    const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

    const message = await client.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 16000,
      output_config: {
        effort: 'medium',
        // The reply must match this schema, so it always parses
        format: {
          type: 'json_schema',
          schema: {
            type: 'object',
            properties: {
              insights: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    body: { type: 'string' },
                    metric: { type: 'string' },
                    icon: { type: 'string' },
                  },
                  required: ['title', 'body', 'metric', 'icon'],
                  additionalProperties: false,
                },
              },
            },
            required: ['insights'],
            additionalProperties: false,
          },
        },
      },
      messages: [
        {
          role: 'user',
          content: `You are a product analyst writing insights for the personal website of Abhi Begur, a software engineer in test who is moving toward product management or solutions engineering.

The site is a phone running a checkout. Visitors open experience cards in a wallet ("Pay with"), project tiles ("Add to your order"), add-ons (hobbies), an About dropdown, a "What is this?" sheet and a "Track your order" sheet; a hidden promo code field is the easter egg. Pressing "Get in touch" is the one conversion: that visitor has checked out.

Here are the site analytics (shares are percentages of visits):
${JSON.stringify(summary, null, 2)}

Write exactly 4 insight cards. Each card has:
- title: short and punchy, 5 words at most
- body: 1 to 2 sentences that tell a story about what visitors do, especially what leads to Get in touch, rather than restating a number
- metric: one specific number or percentage from the data
- icon: one relevant emoji

The tone is human, curious and product-minded, like a PM writing for a recruiter. If there is little data yet, say what the early signal is and what to watch. Do not use em dashes.`,
        },
      ],
    })

    if (message.stop_reason === 'refusal') {
      return NextResponse.json({ error: 'The model declined this request' }, { status: 502 })
    }
    // Opus 5.5 may put a (hidden) thinking block first: read the text block, wherever it is
    const text = message.content.find((b) => b.type === 'text')
    const parsed = text?.type === 'text' ? (JSON.parse(text.text) as { insights?: InsightCard[] }) : null
    const insights = (parsed?.insights ?? []).slice(0, 4)
    if (!insights.length) throw new Error(`No insights in the reply (stop_reason: ${message.stop_reason})`)

    // Cache in Supabase
    await supabaseAdmin.from('ai_insights_cache').insert({
      content: JSON.stringify(insights),
    })

    return NextResponse.json({
      insights,
      generated_at: new Date().toISOString(),
    }, { headers: { 'Cache-Control': 'no-store' } })
  } catch (err) {
    console.error('[insights] Error generating insights:', err)
    return NextResponse.json({ error: 'Failed to generate insights' }, { status: 500 })
  }
}
