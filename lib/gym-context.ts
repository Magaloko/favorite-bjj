// lib/gym-context.ts
// Per-request gym context resolved from middleware-set headers.
// Use this in Server Components to get the current tenant's id/slug/name.
// For detailed settings (address, opening hours, theme, etc.) call getGymSettings(ctx.id).

import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'

export interface GymContext {
  id: string
  slug: string
  name: string
  sport: string
  plan: 'free' | 'pro'
  status: 'active' | 'suspended' | 'deleted'
}

/**
 * Returns the resolved gym_id for the current request.
 * Throws if middleware did not stamp the x-gym-id header (e.g., bypass routes).
 */
export async function getCurrentGymId(): Promise<string> {
  const h = await headers()
  const id = h.get('x-gym-id')
  if (!id) throw new Error('No gym context — middleware did not resolve a tenant')
  return id
}

/**
 * Returns full gym context. Hits the DB once per request.
 * For per-route caching, wrap in React.cache() if needed.
 */
export async function getGymContext(): Promise<GymContext> {
  const id = await getCurrentGymId()
  const supabase = await createClient()
  const { data } = await supabase
    .from('gyms')
    .select('id, slug, name, sport, plan, status')
    .eq('id', id)
    .maybeSingle()

  if (!data) throw new Error(`Gym not found: ${id}`)

  return {
    id: data.id as string,
    slug: data.slug as string,
    name: data.name as string,
    sport: data.sport as string,
    plan: (data.plan as 'free' | 'pro') ?? 'free',
    status: (data.status as 'active' | 'suspended' | 'deleted') ?? 'active',
  }
}
