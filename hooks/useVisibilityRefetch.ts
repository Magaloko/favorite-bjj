'use client'

import { useEffect, useRef, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'

// Refreshes the Supabase session and re-fetches data when the PWA comes back
// to the foreground. iOS/Android freeze JS in background: the Realtime WS
// dies and the JWT expires (1h TTL). This hook recovers both.
export function useVisibilityRefetch(refetch: () => void) {
  const busyRef = useRef(false)

  const handleVisibility = useCallback(async () => {
    if (busyRef.current || document.hidden) return
    busyRef.current = true

    try {
      const supabase = createClient()
      await supabase.auth.refreshSession()
      refetch()
    } finally {
      // 500ms cooldown prevents rapid-fire on quick focus/blur cycles
      setTimeout(() => {
        busyRef.current = false
      }, 500)
    }
  }, [refetch])

  useEffect(() => {
    document.addEventListener('visibilitychange', handleVisibility)
    window.addEventListener('focus', handleVisibility)
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility)
      window.removeEventListener('focus', handleVisibility)
    }
  }, [handleVisibility])
}
