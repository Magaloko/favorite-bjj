import { createHmac, timingSafeEqual } from 'node:crypto'

// Window = 2-minute slots. Rotate every 2 min, accept current + previous (grace period).
const WINDOW_MS = 2 * 60 * 1000

function secret(): string {
  return process.env.CHECKIN_SECRET ?? 'dev-checkin-secret-set-CHECKIN_SECRET-in-prod'
}

function window(): number {
  return Math.floor(Date.now() / WINDOW_MS)
}

function sign(sessionId: string, win: number): string {
  return createHmac('sha256', secret())
    .update(`${sessionId}:${win}`)
    .digest('base64url')
}

// Returns opaque token: `${sessionId}.${window}.${hmac}`
export function generateCheckinToken(sessionId: string): string {
  const win = window()
  return `${sessionId}.${win}.${sign(sessionId, win)}`
}

// Returns sessionId if valid, null if expired or tampered.
export function verifyCheckinToken(token: string): string | null {
  const parts = token.split('.')
  if (parts.length !== 3) return null

  const [sessionId, winStr, hmac] = parts
  const win = parseInt(winStr, 10)
  if (isNaN(win)) return null

  const current = window()
  // Accept current and previous window (2–4 min validity)
  if (win !== current && win !== current - 1) return null

  const expected = sign(sessionId, win)
  try {
    const a = Buffer.from(hmac, 'base64url')
    const b = Buffer.from(expected, 'base64url')
    if (a.length !== b.length || !timingSafeEqual(a, b)) return null
  } catch {
    return null
  }

  return sessionId
}

// Ms remaining in current window (for countdown)
export function msUntilNextToken(): number {
  return WINDOW_MS - (Date.now() % WINDOW_MS)
}
