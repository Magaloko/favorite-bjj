'use client'

import { Bell, BellOff, BellRing, Loader2 } from 'lucide-react'
import { usePushNotifications, type PushState } from '@/hooks/usePushNotifications'
import { useState } from 'react'

function BellIcon({ state }: { state: PushState }) {
  if (state === 'idle') return <Loader2 className="h-4 w-4 animate-spin" />
  if (state === 'on') return <BellRing className="h-4 w-4" />
  if (state === 'error') return <BellOff className="h-4 w-4 text-destructive" />
  return <Bell className="h-4 w-4" />
}

const TOOLTIP: Record<PushState, string> = {
  idle: 'Laden…',
  unsupported: 'Push-Benachrichtigungen werden von deinem Browser nicht unterstützt',
  'needs-pwa': 'Push funktioniert nur in der installierten PWA. Installiere die App über "Zum Home-Bildschirm hinzufügen", dann hier aktivieren.',
  prompt: 'Push-Benachrichtigungen aktivieren',
  on: 'Push-Benachrichtigungen deaktivieren',
  error: '', // filled dynamically
}

export function PushBellButton() {
  const { state, errorMsg, subscribe, unsubscribe } = usePushNotifications()
  const [showTooltip, setShowTooltip] = useState(false)

  const isDisabled = state === 'idle' || state === 'unsupported'
  const isNeedsPwa = state === 'needs-pwa'
  const tooltipText = state === 'error' ? errorMsg : TOOLTIP[state]

  function handleClick() {
    if (isDisabled || isNeedsPwa) return
    if (state === 'on') unsubscribe()
    else if (state === 'prompt') subscribe()
    else if (state === 'error') subscribe() // retry
  }

  return (
    <div className="relative inline-flex items-center gap-1">
      <button
        type="button"
        onClick={handleClick}
        disabled={isDisabled}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        onFocus={() => setShowTooltip(true)}
        onBlur={() => setShowTooltip(false)}
        aria-label={tooltipText}
        className={[
          'flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors',
          state === 'on'
            ? 'border-primary/40 bg-primary/10 text-primary hover:bg-primary/20'
            : state === 'error'
            ? 'border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/20'
            : 'border-border bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground',
          isDisabled ? 'cursor-not-allowed opacity-50' : '',
          isNeedsPwa ? 'cursor-help' : '',
        ].join(' ')}
      >
        <BellIcon state={state} />
        <span className="hidden sm:inline">
          {state === 'on' ? 'Push an' : state === 'needs-pwa' ? 'PWA nötig' : 'Push'}
        </span>
      </button>

      {/* Tooltip — shown for needs-pwa, error, unsupported */}
      {showTooltip && tooltipText && (
        <div className="absolute bottom-full left-1/2 z-50 mb-2 w-64 -translate-x-1/2 rounded-md border border-border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
          {tooltipText}
          {/* Arrow */}
          <div className="absolute left-1/2 top-full -mt-px h-0 w-0 -translate-x-1/2 border-x-4 border-t-4 border-x-transparent border-t-border" />
        </div>
      )}
    </div>
  )
}
