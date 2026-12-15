// app/api/dashboard-login/route.ts
// POST { password } signs in to the private dashboard (sets an httpOnly session cookie).
// DELETE signs out. The password is only ever compared here, on the server.

import { NextRequest, NextResponse } from 'next/server'
import { DASHBOARD_COOKIE, SESSION_SECONDS, createSession, passwordMatches } from '@/lib/dashboardAuth'

const NO_STORE = { 'Cache-Control': 'no-store' }

export async function POST(req: NextRequest) {
  let password: unknown
  try {
    password = (await req.json())?.password
  } catch {
    password = undefined
  }

  if (!passwordMatches(password)) {
    // A short pause slows down anyone guessing passwords
    await new Promise((resolve) => setTimeout(resolve, 600))
    return NextResponse.json({ ok: false }, { status: 401, headers: NO_STORE })
  }

  const res = NextResponse.json({ ok: true }, { headers: NO_STORE })
  res.cookies.set(DASHBOARD_COOKIE, createSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/',
    maxAge: SESSION_SECONDS,
  })
  return res
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true }, { headers: NO_STORE })
  res.cookies.set(DASHBOARD_COOKIE, '', { httpOnly: true, path: '/', maxAge: 0 })
  return res
}
