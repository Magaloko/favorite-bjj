'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { patchGymSettings } from '@/lib/gym-settings'
import {
  DEFAULT_THEME,
  COLOR_KEYS,
  VALID_RADII,
  VALID_FONTS,
  type SiteTheme,
} from '@/lib/site-theme'

function isDeveloperRole(role: string | null | undefined): boolean {
  return role === 'developer' || role === 'owner'
}

function validateHex(v: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(v)
}

export async function updateSiteTheme(
  theme: SiteTheme,
): Promise<{ success?: true; error?: string }> {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Nicht eingeloggt.' }
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  if (!isDeveloperRole((profile as { role?: string } | null)?.role)) {
    return { error: 'Nur Developer oder Owner dürfen das Theme ändern.' }
  }

  for (const key of COLOR_KEYS) {
    if (!validateHex(theme[key as keyof SiteTheme] as string)) {
      return { error: `Ungültige Farbe für ${key}: ${theme[key as keyof SiteTheme]}` }
    }
  }

  if (!(VALID_RADII as readonly string[]).includes(theme.radius)) {
    return { error: `Ungültiger Radius: ${theme.radius}` }
  }
  if (!(VALID_FONTS as readonly string[]).includes(theme.headingFont)) {
    return { error: `Ungültige Schriftart: ${theme.headingFont}` }
  }

  const result = await patchGymSettings({ theme: theme as unknown as object })
  if ('error' in result) return result

  revalidatePath('/', 'layout')
  return { success: true }
}

export async function resetSiteTheme(): Promise<{ success?: true; error?: string }> {
  return updateSiteTheme(DEFAULT_THEME)
}
