/* eslint-disable @typescript-eslint/no-explicit-any */
import webpush from 'web-push'
import { createServiceRoleClient } from '@/lib/supabase/service'

let vapidReady = false

// Lazy VAPID setup. Called on first send, not at module load — so the build
// doesn't crash on Vercel's "collect page data" step when env vars are missing
// (e.g. before the user has configured them).
function ensureVapidConfigured(): boolean {
  if (vapidReady) return true
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY
  const privateKey = process.env.VAPID_PRIVATE_KEY
  if (!publicKey || !privateKey) {
    console.warn('[push] VAPID keys not configured — push notifications disabled')
    return false
  }
  webpush.setVapidDetails(
    `mailto:${process.env.VAPID_EMAIL ?? 'info@favorite-jiujitsu.at'}`,
    publicKey,
    privateKey,
  )
  vapidReady = true
  return true
}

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

// Returns true if the subscription is expired and should be deleted.
async function sendOne(sub: Subscription, payload: PushPayload): Promise<boolean> {
  try {
    await webpush.sendNotification(
      { endpoint: sub.endpoint, keys: { p256dh: sub.p256dh, auth: sub.auth } },
      JSON.stringify(payload),
    )
    return false
  } catch (err: unknown) {
    const status = (err as { statusCode?: number }).statusCode
    if (status === 410 || status === 404) return true
    throw err
  }
}

export async function sendPushToRole(role: string, payload: PushPayload): Promise<void> {
  if (!ensureVapidConfigured()) return

  const db = createServiceRoleClient() as any
  const { data: subs } = await db
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth')
    .eq('role', role)

  if (!subs?.length) return

  const expired: string[] = []
  await Promise.allSettled(
    subs.map(async (sub: Subscription) => {
      try {
        const isExpired = await sendOne(sub, payload)
        if (isExpired) expired.push(sub.id)
      } catch {
        // Don't let one failing sub block the others
      }
    }),
  )

  if (expired.length) {
    await db.from('push_subscriptions').delete().in('id', expired)
  }
}

export async function sendPushToUser(profileId: string, payload: PushPayload): Promise<void> {
  if (!ensureVapidConfigured()) return

  const db = createServiceRoleClient() as any
  const { data: subs } = await db
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth')
    .eq('profile_id', profileId)

  if (!subs?.length) return

  const expired: string[] = []
  await Promise.allSettled(
    subs.map(async (sub: Subscription) => {
      try {
        const isExpired = await sendOne(sub, payload)
        if (isExpired) expired.push(sub.id)
      } catch {
        // individual failure doesn't block others
      }
    }),
  )

  if (expired.length) {
    await db.from('push_subscriptions').delete().in('id', expired)
  }
}
