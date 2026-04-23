/* eslint-disable @typescript-eslint/no-explicit-any */
'use server'

import { createClient } from '@/lib/supabase/server'
import { assertStaff } from '@/lib/auth'

const VALID_GEAR = ['gi', 'belt', 'mouthguard', 'loan'] as const
type GearFlag = typeof VALID_GEAR[number]

export async function markMissingGear(
  sessionId: string,
  profileId: string,
  gear: GearFlag[],
): Promise<{ error?: string }> {
  const auth = await assertStaff()
  if ('error' in auth) return { error: auth.error }

  // Validate input
  const sanitized = gear.filter((g): g is GearFlag => (VALID_GEAR as readonly string[]).includes(g))

  const supabase = await createClient()
  const { error } = await (supabase as any)
    .from('attendances')
    .update({ missing_gear: sanitized })
    .eq('session_id', sessionId)
    .eq('profile_id', profileId)

  if (error) return { error: error.message }
  return {}
}
