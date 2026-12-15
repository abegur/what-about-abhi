// lib/dashboardAuth.ts
// Server-only session for the private dashboard.
// The password never reaches the browser: /api/dashboard-login checks it here and sets an
// httpOnly cookie holding an expiry signed with a key derived from DASHBOARD_PASSWORD.
// Changing the password signs everyone out.

import { createHash, createHmac, timingSafeEqual } from 'node:crypto'
import type { NextRequest } from 'next/server'

export const DASHBOARD_COOKIE = 'ab_dash'
export const SESSION_SECONDS = 60 * 60 * 24 * 7 // a week

function secret(): string {
  return process.env.DASHBOARD_PASSWORD ?? ''
}

function sign(value: string): string {
  const key = createHash('sha256').update(`ab-dashboard:${secret()}`).digest()
  return createHmac('sha256', key).update(value).digest('base64url')
}

function sameText(a: string, b: string): boolean {
  // Hash both sides first so the comparison takes the same time whatever their lengths
  const ha = createHash('sha256').update(a).digest()
  const hb = createHash('sha256').update(b).digest()
  return timingSafeEqual(ha, hb)
}

export function passwordMatches(input: unknown): boolean {
  const expected = secret()
  if (!expected || typeof input !== 'string' || !input) return false
  return sameText(input, expected)
}

export function createSession(now = Date.now()): string {
  const expires = String(now + SESSION_SECONDS * 1000)
  return `${expires}.${sign(expires)}`
}

export function sessionIsValid(token: string | undefined, now = Date.now()): boolean {
  if (!token || !secret()) return false
  const dot = token.indexOf('.')
  if (dot < 1) return false
  const expires = token.slice(0, dot)
  const signature = token.slice(dot + 1)
  if (!/^\d+$/.test(expires) || Number(expires) < now) return false
  return sameText(signature, sign(expires))
}

export function isDashboardRequest(req: NextRequest): boolean {
  return sessionIsValid(req.cookies.get(DASHBOARD_COOKIE)?.value)
}
