/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from '@/lib/supabase/server'
import { createServiceRoleClient } from '@/lib/supabase/service'

export type NavPageKey =
  | 'trainingsplan'
  | 'team'
  | 'programme'
  | 'preise'
  | 'blog'
  | 'kontakt'

export interface NavPage {
  key: NavPageKey
  label: string
  description: string | null
  enabled: boolean
  sort_order: number
}

const ALL_KEYS: NavPageKey[] = [
  'trainingsplan',
  'team',
  'programme',
  'preise',
  'blog',
  'kontakt',
]

/** Returns the set of enabled nav page keys — used during SSR of NavBar. */
export async function getEnabledNavPages(): Promise<Set<NavPageKey>> {
  try {
    const supabase = await createClient()
    const { data } = await (supabase as any)
      .from('nav_pages')
      .select('key, enabled') as { data: { key: string; enabled: boolean }[] | null }

    if (!data) return new Set<NavPageKey>(ALL_KEYS)

    return new Set(
      data.filter(p => p.enabled).map(p => p.key as NavPageKey),
    )
  } catch {
    // Table not yet created — fall back to all enabled
    return new Set<NavPageKey>(ALL_KEYS)
  }
}

/** Returns all nav pages with metadata — for the developer panel. */
export async function getAllNavPages(): Promise<NavPage[]> {
  try {
    const supabase = createServiceRoleClient()
    const { data } = await (supabase as any)
      .from('nav_pages')
      .select('*')
      .order('sort_order', { ascending: true }) as { data: NavPage[] | null }

    return data ?? []
  } catch {
    return []
  }
}

/** Toggle a nav page on/off (role enforcement happens in the server action). */
export async function setNavPageEnabled(key: NavPageKey, enabled: boolean): Promise<void> {
  const supabase = createServiceRoleClient()
  await (supabase as any)
    .from('nav_pages')
    .update({ enabled })
    .eq('key', key)
}
