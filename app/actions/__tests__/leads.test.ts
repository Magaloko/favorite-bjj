import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockSupabase = {
  from: vi.fn(),
  rpc: vi.fn(),
  auth: { getUser: vi.fn() },
}

vi.mock('@/lib/supabase/server', () => ({
  createClient: () => Promise.resolve(mockSupabase),
}))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('@/lib/notifications', () => ({ notify: vi.fn().mockResolvedValue(undefined) }))
vi.mock('@vercel/functions', () => ({ waitUntil: (p: Promise<unknown>) => p }))
vi.mock('next/headers', () => ({
  headers: vi.fn().mockResolvedValue(new Headers({ 'x-forwarded-for': '1.2.3.4' })),
}))

import { updateLeadStatus, createLead, submitTrialLead } from '../leads'

function callerRoleChain(role: string) {
  return {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({ data: { role }, error: null }),
  }
}

describe('updateLeadStatus', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    mockSupabase.auth.getUser.mockResolvedValue({
      data: { user: { id: 'coach-1' } }, error: null,
    })
  })

  it('rejects unauthenticated', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null }, error: null })
    expect((await updateLeadStatus('l-1', 'contacted')).error).toBeTruthy()
  })

  it('rejects member role', async () => {
    mockSupabase.from.mockReturnValueOnce(callerRoleChain('member'))
    expect((await updateLeadStatus('l-1', 'contacted')).error).toBeTruthy()
  })

  it('rejects invalid status', async () => {
    mockSupabase.from.mockReturnValueOnce(callerRoleChain('owner'))
    expect((await updateLeadStatus('l-1', 'bogus' as any)).error).toBeTruthy()
  })

  it('updates status on success', async () => {
    mockSupabase.from.mockReturnValueOnce(callerRoleChain('owner'))
    const leadFetchChain = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({ data: { full_name: 'Max', email: 'm@x.com', status: 'new' }, error: null }),
    }
    mockSupabase.from.mockReturnValueOnce(leadFetchChain)
    const updateChain = {
      update: vi.fn().mockReturnThis(),
      eq: vi.fn().mockResolvedValue({ error: null }),
    }
    mockSupabase.from.mockReturnValueOnce(updateChain)
    const result = await updateLeadStatus('l-1', 'converted')
    expect(result.success).toBe(true)
    expect(updateChain.update).toHaveBeenCalledWith({ status: 'converted' })
  })
})

describe('createLead', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    mockSupabase.auth.getUser.mockResolvedValue({
      data: { user: { id: 'coach-1' } }, error: null,
    })
  })

  it('requires auth', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null }, error: null })
    expect((await createLead({ full_name: 'X', email: 'x@x.com', source: 'website' })).error).toBeTruthy()
  })

  it('requires coach/owner role', async () => {
    mockSupabase.from.mockReturnValueOnce(callerRoleChain('member'))
    expect((await createLead({ full_name: 'X', email: 'x@x.com', source: 'website' })).error).toBeTruthy()
  })

  it('inserts the lead', async () => {
    mockSupabase.from.mockReturnValueOnce(callerRoleChain('coach'))
    const insertChain = { insert: vi.fn().mockResolvedValue({ error: null }) }
    mockSupabase.from.mockReturnValueOnce(insertChain)
    const result = await createLead({ full_name: 'Max', email: 'max@x.com', source: 'instagram' })
    expect(result.success).toBe(true)
    expect(insertChain.insert).toHaveBeenCalled()
  })
})

describe('submitTrialLead', () => {
  beforeEach(async () => {
    vi.resetAllMocks()
    const { headers: mockHeaders } = await import('next/headers')
    vi.mocked(mockHeaders).mockResolvedValue(new Headers({ 'x-forwarded-for': '1.2.3.4' }))
  })

  it('rejects invalid input without calling rpc', async () => {
    const result = await submitTrialLead({ full_name: '', email: 'not-an-email', source: 'website' })
    expect(result.error).toBeTruthy()
    expect(mockSupabase.rpc).not.toHaveBeenCalled()
  })

  it('inserts lead when under rate limit', async () => {
    mockSupabase.rpc.mockResolvedValue({ data: { success: true, id: 'uuid-1' }, error: null })
    const result = await submitTrialLead({ full_name: 'Max Muster', email: 'max@example.com', source: 'website' })
    expect(result.success).toBe(true)
    expect(mockSupabase.rpc).toHaveBeenCalledWith('insert_lead_with_rate_limit', expect.objectContaining({
      p_full_name: 'Max Muster',
      p_email: 'max@example.com',
      p_ip_address: '1.2.3.4',
    }))
  })

  it('returns rate limit error from rpc', async () => {
    mockSupabase.rpc.mockResolvedValue({ data: { error: 'Zu viele Anfragen. Bitte versuche es später erneut.' }, error: null })
    const result = await submitTrialLead({ full_name: 'Bot', email: 'bot@spam.com', source: 'website' })
    expect(result.error).toContain('Zu viele Anfragen')
  })

  it('falls back to 0.0.0.0 when no IP header', async () => {
    const { headers: mockHeaders } = await import('next/headers')
    vi.mocked(mockHeaders).mockResolvedValueOnce(new Headers({}))
    mockSupabase.rpc.mockResolvedValue({ data: { success: true, id: 'uuid-2' }, error: null })
    await submitTrialLead({ full_name: 'No IP', email: 'noip@ex.com', source: 'website' })
    expect(mockSupabase.rpc).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({ p_ip_address: '0.0.0.0' }))
  })
})
