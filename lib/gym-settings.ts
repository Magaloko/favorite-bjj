import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types/supabase'
import type { Json } from '@/types/supabase'

const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

export type DayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun'

export interface OpeningHoursDay {
  open: string | null
  close: string | null
  closed: boolean
}

export type OpeningHours = Record<DayKey, OpeningHoursDay>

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
  updated_at: string
}

export type GymSettingsRow = Database['public']['Tables']['gym_settings']['Row']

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
  updated_at: new Date().toISOString(),
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */

/**
 * Parse the JSON opening_hours field from Supabase into a typed
 * OpeningHours record. Falls back to DEFAULT_OPENING_HOURS if the
 * value is missing or malformed.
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

/**
 * Convert a GymSettingsRow from Supabase into the application's
 * GymSettings shape, safely parsing the opening_hours JSON field.
 */
export function toGymSettings(row: GymSettingsRow): GymSettings {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const r = row as any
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
    hero_tagline: r.hero_tagline ?? null,
    hero_strip: r.hero_strip ?? null,
    enrollment_fee: r.enrollment_fee ?? 0,
    updated_at: row.updated_at,
  }
}

/* ------------------------------------------------------------------ */
/*  Main getter                                                       */
/* ------------------------------------------------------------------ */

/**
 * Load gym settings from the database. Returns a fully typed
 * GymSettings object, falling back to FALLBACK_SETTINGS on error
 * or missing data.
 */
export async function getGymSettings(): Promise<GymSettings> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('gym_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle()

  if (error || !data) {
    console.warn('[gym-settings] getGymSettings: no data, using fallback')
    return FALLBACK_SETTINGS
  }

  return toGymSettings(data)
}
