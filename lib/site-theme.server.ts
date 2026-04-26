import 'server-only'
import { getGymSettings, patchGymSettings } from '@/lib/gym-settings'
import {
  DEFAULT_THEME,
  sanitizeTheme,
  type SiteTheme,
} from '@/lib/site-theme'
import type { Json } from '@/types/supabase'

export async function getSiteTheme(): Promise<SiteTheme> {
  try {
    const settings = await getGymSettings()
    return sanitizeTheme(settings.theme)
  } catch {
    return DEFAULT_THEME
  }
}

export async function updateSiteTheme(theme: SiteTheme): Promise<{ success?: true; error?: string }> {
  const { COLOR_KEYS, VALID_RADII, VALID_FONTS } = await import('@/lib/site-theme')
  const { createClient } = await import('@/lib/supabase/server')

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Nicht eingeloggt.' }
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  const role = (profile as { role?: string } | null)?.role
  const isPrivileged = role === 'developer' || role === 'owner'
  if (!isPrivileged) {
    return { error: 'Nur Developer oder Owner dürfen das Theme ändern.' }
  }

  function validateHex(v: string): boolean {
    return /^#[0-9a-fA-F]{6}$/.test(v)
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

  const result = await patchGymSettings({ theme: theme as unknown as Json })
  if ('error' in result) return result

  return { success: true }
}
