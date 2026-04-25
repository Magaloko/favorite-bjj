import { describe, it, expect } from 'vitest'

function looksLikeInviteCode(code: string): boolean {
  return /^FBJJ-[A-Z2-9]{4}$/.test(code)
}

describe('invite code format', () => {
  it('matches expected pattern', () => {
    expect(looksLikeInviteCode('FBJJ-A2B3')).toBe(true)
  })
  it('rejects invalid format', () => {
    expect(looksLikeInviteCode('INVALID')).toBe(false)
    expect(looksLikeInviteCode('fbjj-a2b3')).toBe(false)
    expect(looksLikeInviteCode('FBJJ-A2B3X')).toBe(false)
  })
})
