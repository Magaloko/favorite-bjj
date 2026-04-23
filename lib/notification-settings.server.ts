// Server-only DB access for notification settings.
// Import from here in Server Components, Server Actions, and API routes.
// Do NOT import this file from Client Components.
import { createClient } from '@/lib/supabase/server'
import {
  ALL_NOTIFICATION_EVENTS,
  NOTIFICATION_DEFAULTS,
  type NotificationEventKey,
  type NotificationSettingsMap,
} from '@/lib/notification-settings'

/**
 * Load notification settings from DB.
 * Falls back to NOTIFICATION_DEFAULTS if the table doesn't exist yet or row is missing.
 */
export async function getNotificationSettings(): Promise<NotificationSettingsMap> {
  try {
    const supabase = await createClient()
    const { data } = await (supabase as any)
      .from('notification_settings')
      .select('settings')
      .eq('id', 1)
      .single()
    if (!data?.settings) return { ...NOTIFICATION_DEFAULTS }
    // Merge with defaults so new event types always have a value
    const merged = { ...NOTIFICATION_DEFAULTS }
    for (const key of ALL_NOTIFICATION_EVENTS) {
      if (data.settings[key]) {
        merged[key] = {
          email:    data.settings[key].email    ?? NOTIFICATION_DEFAULTS[key].email,
          telegram: data.settings[key].telegram ?? NOTIFICATION_DEFAULTS[key].telegram,
        }
      }
    }
    return merged
  } catch {
    return { ...NOTIFICATION_DEFAULTS }
  }
}

/**
 * Update a single channel flag for one event type.
 */
export async function setNotificationChannel(
  eventKey: NotificationEventKey,
  channel: 'email' | 'telegram',
  enabled: boolean,
): Promise<void> {
  const supabase = await createClient()
  await (supabase as any).rpc('update_notification_channel', {
    p_event_key: eventKey,
    p_channel:   channel,
    p_enabled:   enabled,
  })
}
