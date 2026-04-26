'use server'

import { revalidatePath } from 'next/cache'
import { waitUntil } from '@vercel/functions'
import { notify } from '@/lib/notifications'
import {
  patchGymSettings,
  getGymSettings,
  parseOpeningHours,
  type OpeningHours,
} from '@/lib/gym-settings'
import { DAY_KEYS } from '@/lib/opening-hours'
import { assertOwner } from '@/lib/auth'

export interface GymInfoUpdate {
  name: string
  address_line1?: string | null
  address_line2?: string | null
  postal_code?: string | null
  city?: string | null
  country?: string | null
  phone?: string | null
  email?: string | null
  website?: string | null
  public_transport?: string | null
  parking_info?: string | null
  map_embed_url?: string | null
  hero_tagline?: string | null
  hero_strip?: string | null
}

export async function updateGymInfo(
  data: GymInfoUpdate,
): Promise<{ success?: true; error?: string }> {
  const ok = await assertOwner()
  if ('error' in ok) return { error: ok.error }
  if (!data.name?.trim()) return { error: 'Name ist Pflicht.' }

  const result = await patchGymSettings({
    name: data.name.trim(),
    address_line1: data.address_line1?.trim() || null,
    address_line2: data.address_line2?.trim() || null,
    postal_code: data.postal_code?.trim() || null,
    city: data.city?.trim() || null,
    country: data.country?.trim() || null,
    phone: data.phone?.trim() || null,
    email: data.email?.trim() || null,
    website: data.website?.trim() || null,
    public_transport: data.public_transport?.trim() || null,
    parking_info: data.parking_info?.trim() || null,
    map_embed_url: data.map_embed_url?.trim() || null,
    hero_tagline: data.hero_tagline?.trim() || null,
    hero_strip: data.hero_strip?.trim() || null,
  })

  if ('error' in result) return result
  revalidatePath('/', 'layout')
  waitUntil(notify({ type: 'gym.info_updated', data: {} }))
  return { success: true }
}

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/

function validateHours(hours: OpeningHours): string | null {
  for (const key of DAY_KEYS) {
    const day = hours[key]
    if (!day) return `Tag fehlt: ${key}`
    if (day.closed) continue
    if (!day.open || !day.close) return `Zeiten fehlen für ${key}`
    if (!TIME_RE.test(day.open) || !TIME_RE.test(day.close)) return `Ungültige Zeit für ${key}`
  }
  return null
}

export async function updateOpeningHours(
  hours: OpeningHours,
): Promise<{ success?: true; error?: string }> {
  const ok = await assertOwner()
  if ('error' in ok) return { error: ok.error }

  const validationError = validateHours(hours)
  if (validationError) return { error: validationError }

  const result = await patchGymSettings({ opening_hours: hours })
  if ('error' in result) return result

  revalidatePath('/', 'layout')
  waitUntil(notify({ type: 'gym.hours_updated', data: {} }))
  return { success: true }
}

export interface PoliciesUpdate {
  house_rules?: string | null
  cancellation_policy?: string | null
  pricing_info?: string | null
}

export async function updatePolicies(
  data: PoliciesUpdate,
): Promise<{ success?: true; error?: string }> {
  const ok = await assertOwner()
  if ('error' in ok) return { error: ok.error }

  const patch: Record<string, string | null> = {}
  if (data.house_rules !== undefined) patch.house_rules = data.house_rules?.trim() || null
  if (data.cancellation_policy !== undefined)
    patch.cancellation_policy = data.cancellation_policy?.trim() || null
  if (data.pricing_info !== undefined) patch.pricing_info = data.pricing_info?.trim() || null

  const result = await patchGymSettings(patch)
  if ('error' in result) return result

  revalidatePath('/', 'layout')
  waitUntil(notify({ type: 'gym.policies_updated', data: {} }))
  return { success: true }
}

export async function updateEnrollmentFee(
  fee: number,
): Promise<{ success?: true; error?: string }> {
  const ok = await assertOwner()
  if ('error' in ok) return { error: ok.error }
  if (fee < 0 || !Number.isInteger(fee)) return { error: 'Ungültiger Betrag.' }
  if (fee > 10000) return { error: 'Betrag zu hoch.' }

  const result = await patchGymSettings({ enrollment_fee: fee })
  if ('error' in result) return result

  revalidatePath('/', 'layout')
  return { success: true }
}

/**
 * Legacy wrapper around getGymSettings for backward compatibility
 * with components that import from this file.
 */
import { getGymSettings as getGymSettingsFromLib } from '@/lib/gym-settings'
export { getGymSettingsFromLib as getGymSettings }
