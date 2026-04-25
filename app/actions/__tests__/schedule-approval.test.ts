import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockSupabase = {
  from: vi.fn(),
  auth: { getUser: vi.fn() },
}

vi.mock('@/lib/supabase/server', () => ({
  createClient: () => Promise.resolve(mockSupabase),
}))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('@/lib/audit', () => ({ logAudit: vi.fn().mockResolvedValue(undefined) }))

import { approveSession, rejectSession } from '../schedule-approval'

const ownerUser = { data: { user: { id: 'owner-1' } }, error: null }
const coachUser = { data: { user: { id: 'coach-1' } }, error: null }

function makeChain(role: string, updateError: null | object = null) {
  const callerChain = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({ data: { role }, error: null }),
  }
  const updateChain = {
    update: vi.fn().mockReturnThis(),
    eq: vi.fn().mockResolvedValue({ error: updateError }),
  }
  mockSupabase.from
    .mockReturnValueOnce(callerChain)
    .mockReturnValueOnce(updateChain)
}

describe('approveSession', () => {
  beforeEach(() => vi.resetAllMocks())

  it('returns error when not authenticated', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null }, error: null })
    expect((await approveSession('id-1')).error).toBeTruthy()
  })

  it('returns error when caller is coach', async () => {
    mockSupabase.auth.getUser.mockResolvedValue(coachUser)
    makeChain('coach')
    expect((await approveSession('id-1')).error).toBeTruthy()
  })

  it('returns success when owner approves', async () => {
    mockSupabase.auth.getUser.mockResolvedValue(ownerUser)
    makeChain('owner')
    expect((await approveSession('id-1')).success).toBe(true)
  })
})

describe('rejectSession', () => {
  beforeEach(() => vi.resetAllMocks())

  it('returns error when caller is coach', async () => {
    mockSupabase.auth.getUser.mockResolvedValue(coachUser)
    makeChain('coach')
    expect((await rejectSession('id-1')).error).toBeTruthy()
  })

  it('returns success when owner rejects', async () => {
    mockSupabase.auth.getUser.mockResolvedValue(ownerUser)
    makeChain('owner')
    expect((await rejectSession('id-1')).success).toBe(true)
  })
})
