import webpush from 'web-push'
import { createServiceRoleClient } from '@/lib/supabase/service'

webpush.setVapidDetails(
  `mailto:${process.env.VAPID_EMAIL ?? 'info@favorite-jiujitsu.at'}`,
  process.env.VAPID_PUBLIC_KEY!,
  process.env.VAPID_PRIVATE_KEY!
)

export interface PushPayload {
  title: string
  body: string
  url?: string
}

interface Subscription {
  id: string
  endpoint: string
  p256dh: string
  auth: string
}

// Sends to a single subscription. Returns true if the subscription is expired
// and should be deleted from the DB.
async function sendOne(sub: Subscription, payload: PushPayload): Promise<boolean> {
  try {
    await webpush.sendNotification(
      { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
      JSON.stringify(payload)
    )
    return false
  } catch (err: unknown) {
    const status = (err as { statusCode?: number }).statusCode
    // 410 Gone / 404 Not Found = subscription no longer valid
    if (status === 410 || status === 404) return true
    throw err
  }
}

// Sends to all subscriptions matching a role (e.g. 'owner', 'member').
// Expired subscriptions are cleaned up automatically.
export async function sendPushToRole(role: string, payload: PushPayload): Promise<void> {
  const db = createServiceRoleClient()
  const { data: subs } = await db
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth')
    .eq('role', role)

  if (!subs?.length) return

  const expired: string[] = []
  await Promise.allSettled(
    subs.map(async (sub) => {
      try {
        const isExpired = await sendOne(sub, payload)
        if (isExpired) expired.push(sub.id)
      } catch {
        // Don't let one failing sub block the others
      }
    })
  )

  if (expired.length) {
    await db.from('push_subscriptions').delete().in('id', expired)
  }
}

// Sends to all subscriptions of a specific user.
export async function sendPushToUser(profileId: string, payload: PushPayload): Promise<void> {
  const db = createServiceRoleClient()
  const { data: subs } = await db
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth')
    .eq('profile_id', profileId)

  if (!subs?.length) return

  const expired: string[] = []
  await Promise.allSettled(
    subs.map(async (sub) => {
      try {
        const isExpired = await sendOne(sub, payload)
        if (isExpired) expired.push(sub.id)
      } catch {
        // individual failure doesn't block others
      }
    })
  )

  if (expired.length) {
    await db.from('push_subscriptions').delete().in('id', expired)
  }
}
