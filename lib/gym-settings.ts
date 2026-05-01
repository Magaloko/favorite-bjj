import { createClient } from '@/lib/supabase/server'
import { getCurrentGymId } from '@/lib/gym-context'
import type { Database } from '@/types/supabase'
import type { Json } from '@/types/supabase'

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const

export type DayKey = (typeof DAY_KEYS)[number]

export interface OpeningHoursDay {
  open: string | null
  close: string | null
  closed: boolean
}

export type OpeningHours = Record<DayKey, OpeningHoursDay>

type GymSettingsRow = Database['public']['Tables']['gym_settings']['Row']

export interface GymSettings {
  name: string
  address_line1: string | null
  address_line2: string | null
  postal_code: string | null
  city: string | null
  country: string | null
  phone: string | null
  email: string | null
  website: string | null
  opening_hours: OpeningHours
  house_rules: string | null
  cancellation_policy: string | null
  pricing_info: string | null
  public_transport: string | null
  parking_info: string | null
  map_embed_url: string | null
  hero_tagline: string | null
  hero_strip: string | null
  enrollment_fee: number
  contract_url: string | null
  logo_url: string | null
  theme: Json | null
  updated_at: string
}

/**
 * Partial patch — every field is optional. Only the keys
 * provided will be sent in the UPDATE query.
 */
export type GymSettingsPatch = Partial<Pick<GymSettings, keyof GymSettings>>

/* ------------------------------------------------------------------ */
/*  Defaults                                                          */
/* ------------------------------------------------------------------ */

export const DEFAULT_OPENING_HOURS: OpeningHours = {
  mon: { open: '16:00', close: '22:00', closed: false },
  tue: { open: '16:00', close: '22:00', closed: false },
  wed: { open: '16:00', close: '22:00', closed: false },
  thu: { open: '16:00', close: '22:00', closed: false },
  fri: { open: '16:00', close: '22:00', closed: false },
  sat: { open: '10:00', close: '14:00', closed: false },
  sun: { open: null, close: null, closed: true },
}

export const FALLBACK_SETTINGS: GymSettings = {
  name: 'Favorite Brazilian Jiu-Jitsu Academy',
  address_line1: null,
  address_line2: null,
  postal_code: null,
  city: null,
  country: 'Österreich',
  phone: null,
  email: null,
  website: null,
  opening_hours: DEFAULT_OPENING_HOURS,
  house_rules: null,
  cancellation_policy: null,
  pricing_info: null,
  public_transport: null,
  parking_info: null,
  map_embed_url: null,
  hero_tagline: null,
  hero_strip: null,
  enrollment_fee: 0,
  contract_url: null,
  logo_url: null,
  theme: null,
  updated_at: new Date().toISOString(),
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */

/**
 * Parse the JSON opening_hours field from Supabase into a typed
 * OpeningHours record.
 */
export function parseOpeningHours(raw: Json | null | undefined): OpeningHours {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...DEFAULT_OPENING_HOURS }
  }

  const record = raw as Record<string, unknown>
  const parsed: Partial<OpeningHours> = {}

  for (const key of DAY_KEYS) {
    const day = record[key]
    if (day && typeof day === 'object' && !Array.isArray(day)) {
      const d = day as Record<string, unknown>
      parsed[key] = {
        open: typeof d.open === 'string' ? d.open : null,
        close: typeof d.close === 'string' ? d.close : null,
        closed: d.closed === true,
      }
    } else {
      parsed[key] = { open: null, close: null, closed: true }
    }
  }

  return parsed as OpeningHours
}

function safeNumber(val: unknown): number {
  if (typeof val === 'number') return val
  const parsed = Number(val)
  return Number.isFinite(parsed) ? parsed : 0
}

/**
 * Serialise a GymSettings patch for the database.
 * Maps typed fields back to raw database columns.
 */
type GymSettingsUpdate = Database['public']['Tables']['gym_settings']['Update']

export function serializePatch(patch: GymSettingsPatch): GymSettingsUpdate {
  const db: Record<string, unknown> = {}

  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) continue

    switch (key) {
      case 'opening_hours':
        db[key] = value as OpeningHours
        break
      default:
        db[key] = value
    }
  }

  db.updated_at = new Date().toISOString()

  return db as GymSettingsUpdate
}

/**
 * Convert a GymSettingsRow from Supabase into the application's
 * GymSettings shape.
 */
export function toGymSettings(row: GymSettingsRow): GymSettings {
  return {
    name: row.name,
    address_line1: row.address_line1,
    address_line2: row.address_line2,
    postal_code: row.postal_code,
    city: row.city,
    country: row.country,
    phone: row.phone,
    email: row.email,
    website: row.website,
    opening_hours: parseOpeningHours(row.opening_hours),
    house_rules: row.house_rules,
    cancellation_policy: row.cancellation_policy,
    pricing_info: row.pricing_info,
    public_transport: row.public_transport,
    parking_info: row.parking_info,
    map_embed_url: row.map_embed_url,
    hero_tagline: row.hero_tagline,
    hero_strip: row.hero_strip,
    enrollment_fee: safeNumber(row.enrollment_fee),
    contract_url: row.contract_url,
    logo_url: (row as typeof row & { logo_url?: string | null }).logo_url ?? null,
    theme: row.theme,
    updated_at: row.updated_at,
  }
}

/* ------------------------------------------------------------------ */
/*  API                                                               */
/* ------------------------------------------------------------------ */

/**
 * Load gym settings from the database. Returns a fully typed
 * GymSettings object, falling back to FALLBACK_SETTINGS on error.
 *
 * In multi-tenant mode the row is keyed by gym_id (PK). When called
 * without an explicit gymId, resolves it from the request context.
 */
export async function getGymSettings(gymId?: string): Promise<GymSettings> {
  const id = gymId ?? await getCurrentGymId()
  const supabase = await createClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('gym_settings')
    .select('*')
    .eq('gym_id', id)
    .maybeSingle()

  if (error || !data) {
    console.warn('[gym-settings] getGymSettings: no data, using fallback')
    return FALLBACK_SETTINGS
  }

  return toGymSettings(data as GymSettingsRow)
}

/**
 * Apply a partial patch to gym_settings for the current gym.
 * Only the supplied keys are sent in the UPDATE; the database defaults
 * are preserved for everything else.
 *
 * Returns `{ success: true }` or `{ error: string }`.
 */
export async function patchGymSettings(
  patch: GymSettingsPatch,
  gymId?: string,
): Promise<{ success?: true; error?: string }> {
  const id = gymId ?? await getCurrentGymId()
  const supabase = await createClient()

  const serialised = serializePatch(patch)

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('gym_settings')
    .update(serialised)
    .eq('gym_id', id)

  if (error) {
    console.error('[gym-settings] patchGymSettings error:', error)
    return { error: `Speichern fehlgeschlagen: ${error.message}` }
  }

  return { success: true }
}

/**
 * Shortcut: read only the enrollment_fee.
 */
export async function getEnrollmentFee(): Promise<number> {
  const gs = await getGymSettings()
  return gs.enrollment_fee
}
