import { describe, it, expect, vi, beforeEach } from 'vitest'

vi.mock('next/headers', () => ({
  headers: vi.fn(),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(),
}))

import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { getGymContext, getCurrentGymId } from '@/lib/gym-context'

const FAVBJJ = {
  id: 'g1',
  slug: 'favbjj',
  name: 'Favorite BJJ',
  sport: 'bjj',
  plan: 'free',
  status: 'active',
}

function mockSupabaseGymLookup(row: unknown) {
  vi.mocked(createClient).mockResolvedValue({
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          maybeSingle: vi.fn(async () => ({ data: row })),
        })),
      })),
    })),
  } as unknown as Awaited<ReturnType<typeof createClient>>)
}

describe('getCurrentGymId', () => {
  beforeEach(() => vi.clearAllMocks())

  it('throws if x-gym-id header is absent', async () => {
    vi.mocked(headers).mockResolvedValue({ get: () => null } as unknown as Awaited<ReturnType<typeof headers>>)
    await expect(getCurrentGymId()).rejects.toThrow('No gym context')
  })

  it('returns the header value', async () => {
    vi.mocked(headers).mockResolvedValue({
      get: (k: string) => (k === 'x-gym-id' ? 'g1' : null),
    } as unknown as Awaited<ReturnType<typeof headers>>)
    expect(await getCurrentGymId()).toBe('g1')
  })
})

describe('getGymContext', () => {
  beforeEach(() => vi.clearAllMocks())

  it('returns context shape for valid gym_id header', async () => {
    vi.mocked(headers).mockResolvedValue({
      get: (k: string) => (k === 'x-gym-id' ? 'g1' : null),
    } as unknown as Awaited<ReturnType<typeof headers>>)
    mockSupabaseGymLookup(FAVBJJ)

    const ctx = await getGymContext()
    expect(ctx).toEqual({
      id: 'g1',
      slug: 'favbjj',
      name: 'Favorite BJJ',
      sport: 'bjj',
      plan: 'free',
      status: 'active',
    })
  })

  it('throws if gym not found in DB', async () => {
    vi.mocked(headers).mockResolvedValue({
      get: (k: string) => (k === 'x-gym-id' ? 'unknown' : null),
    } as unknown as Awaited<ReturnType<typeof headers>>)
    mockSupabaseGymLookup(null)

    await expect(getGymContext()).rejects.toThrow('Gym not found: unknown')
  })

  it('defaults plan to free if missing', async () => {
    vi.mocked(headers).mockResolvedValue({
      get: (k: string) => (k === 'x-gym-id' ? 'g1' : null),
    } as unknown as Awaited<ReturnType<typeof headers>>)
    mockSupabaseGymLookup({ ...FAVBJJ, plan: null })

    const ctx = await getGymContext()
    expect(ctx.plan).toBe('free')
  })
})
