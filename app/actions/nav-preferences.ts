'use server'

/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from '@/lib/supabase/server'
import type { NavPrefs } from '@/lib/nav/types'

export async function getNavPreferences(navType: 'member' | 'admin'): Promise<NavPrefs> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data } = await (supabase as any)
    .from('nav_preferences')
    .select('items')
    .eq('profile_id', user.id)
    .eq('nav_type', navType)
    .single()

  return (data?.items as NavPrefs) ?? []
}

export async function saveNavPreferences(
  navType: 'member' | 'admin',
  items: NavPrefs,
): Promise<void> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  await (supabase as any)
    .from('nav_preferences')
    .upsert(
      { profile_id: user.id, nav_type: navType, items },
      { onConflict: 'profile_id,nav_type' },
    )
}
