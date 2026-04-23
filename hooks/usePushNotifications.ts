'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { urlBase64ToUint8Array } from '@/lib/push/urlBase64ToUint8Array'

export type PushState = 'idle' | 'unsupported' | 'needs-pwa' | 'prompt' | 'on' | 'error'

// Ensures we have a non-expired access token before requesting permission.
// getSession() can return stale tokens silently — always check expires_at.
async function ensureFreshSession(): Promise<boolean> {
  const supabase = createClient()
  const { data: { session } } = await supabase.auth.getSession()
  if (!session) return false

  const BUFFER_SECS = 30
  const now = Math.floor(Date.now() / 1000)
  if (session.expires_at && session.expires_at - now < BUFFER_SECS) {
    const { error } = await supabase.auth.refreshSession()
    return !error
  }
  return true
}

function detectInitialState(): PushState {
  if (
    typeof window === 'undefined' ||
    !('serviceWorker' in navigator) ||
    !('PushManager' in window) ||
    !('Notification' in window)
  ) {
    return 'unsupported'
  }

  // iOS Push only works inside an installed PWA (iOS 16.4+), not in Safari tab
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  if (isIOS && !isStandalone) return 'needs-pwa'

  return 'idle'
}

export function usePushNotifications() {
  const [state, setState] = useState<PushState>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  useEffect(() => {
    const initial = detectInitialState()
    if (initial !== 'idle') {
      setState(initial)
      return
    }

    // Check if there's already an active subscription
    navigator.serviceWorker.ready.then(async (reg) => {
      const sub = await reg.pushManager.getSubscription()
      setState(sub ? 'on' : 'prompt')
    }).catch(() => setState('unsupported'))
  }, [])

  const subscribe = useCallback(async () => {
    setState('idle') // loading state

    try {
      // 1. Validate session BEFORE requesting permission.
      //    If we ask permission first and the server POST fails with 401,
      //    the browser already granted permission — user gets no second chance.
      const ok = await ensureFreshSession()
      if (!ok) {
        setErrorMsg('Nicht eingeloggt. Bitte neu anmelden.')
        setState('error')
        return
      }

      // 2. Request permission
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') {
        setState('prompt')
        return
      }

      // 3. Subscribe via Push API
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(
          process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!
        ) as unknown as ArrayBuffer,
      })

      // 4. Save to server (cookies carry auth automatically)
      const res = await fetch('/api/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subscription: sub.toJSON() }),
      })

      if (!res.ok) {
        // Critical: undo the browser subscription so server + browser stay in sync
        await sub.unsubscribe()
        const body = await res.json().catch(() => ({}))
        setErrorMsg(body.error ?? 'Fehler beim Speichern der Subscription')
        setState('error')
        return
      }

      setState('on')
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unbekannter Fehler')
      setState('error')
    }
  }, [])

  const unsubscribe = useCallback(async () => {
    setState('idle')
    try {
      const reg = await navigator.serviceWorker.ready
      const sub = await reg.pushManager.getSubscription()
      if (sub) {
        await fetch('/api/push/subscribe', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        })
        await sub.unsubscribe()
      }
      setState('prompt')
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Fehler beim Deaktivieren')
      setState('error')
    }
  }, [])

  return { state, errorMsg, subscribe, unsubscribe }
}
