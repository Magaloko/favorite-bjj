import { describe, it, expect } from 'vitest'
import { generateInviteCode } from '@/app/actions/member-invite'

describe('generateInviteCode', () => {
  it('returns code matching FBJJ-XXXX format', () => {
    const code = generateInviteCode()
    expect(/^FBJJ-[A-Z2-9]{4}$/.test(code)).toBe(true)
  })
  it('does not include ambiguous chars 0, 1, I, O', () => {
    const codes = Array.from({ length: 200 }, generateInviteCode).join('')
    expect(codes).not.toMatch(/[01IO]/)
  })
  it('generates unique codes on repeated calls', () => {
    const codes = new Set(Array.from({ length: 50 }, generateInviteCode))
    expect(codes.size).toBeGreaterThan(40)
  })
  it('rejects invalid formats', () => {
    const invalid = ['INVALID', 'fbjj-a2b3', 'FBJJ-A2B3X', 'FBJJ-A0B1', 'FBJJ-12']
    for (const v of invalid) {
      expect(/^FBJJ-[A-Z2-9]{4}$/.test(v)).toBe(false)
    }
  })
})
