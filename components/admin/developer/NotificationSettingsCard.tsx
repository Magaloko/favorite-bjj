'use client'

import { useState, useTransition } from 'react'
import { Mail, Send, Loader2 } from 'lucide-react'
import { updateNotificationSetting } from '@/app/actions/developer'
import type {
  NotificationSettingsMap,
  NotificationEventKey,
} from '@/lib/notification-settings'
import {
  EVENT_LABELS,
  EVENT_GROUPS,
} from '@/lib/notification-settings'

interface NotificationSettingsCardProps {
  settings: NotificationSettingsMap
}

export function NotificationSettingsCard({ settings: initial }: NotificationSettingsCardProps) {
  // Local optimistic state: copy of settings
  const [localSettings, setLocalSettings] = useState<NotificationSettingsMap>({ ...initial })
  const [pending, setPending] = useState<string | null>(null) // "eventKey:channel" while saving
  const [, startTransition] = useTransition()

  function handleToggle(eventKey: NotificationEventKey, channel: 'email' | 'telegram') {
    const current = localSettings[eventKey]?.[channel] ?? true
    const next = !current
    const pendingKey = `${eventKey}:${channel}`

    // Optimistic update
    setLocalSettings(prev => ({
      ...prev,
      [eventKey]: { ...prev[eventKey], [channel]: next },
    }))
    setPending(pendingKey)

    startTransition(async () => {
      await updateNotificationSetting(eventKey, channel, next)
      setPending(null)
    })
  }

  return (
    <div className="border border-border bg-card">
      {/* Column headers */}
      <div className="flex items-center border-b border-border bg-muted/30 px-4 py-2">
        <span className="flex-1 text-xs font-bold uppercase tracking-widest text-muted-foreground">
          Ereignis
        </span>
        <div className="flex gap-6">
          <span className="flex w-16 items-center justify-center gap-1 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            <Mail size={11} /> Email
          </span>
          <span className="flex w-16 items-center justify-center gap-1 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            <Send size={11} /> Telegram
          </span>
        </div>
      </div>

      {/* Groups */}
      {EVENT_GROUPS.map(group => (
        <div key={group.label}>
          {/* Group header */}
          <div className="border-b border-border bg-muted/10 px-4 py-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
              {group.label}
            </span>
          </div>

          {/* Event rows */}
          {group.keys.map((eventKey, idx) => {
            const emailEnabled    = localSettings[eventKey]?.email    ?? true
            const telegramEnabled = localSettings[eventKey]?.telegram ?? true
            const isLast = idx === group.keys.length - 1

            return (
              <div
                key={eventKey}
                className={`flex items-center px-4 py-2.5 ${!isLast ? 'border-b border-border/50' : ''} hover:bg-muted/5 transition-colors`}
              >
                <span className="flex-1 text-sm text-foreground">
                  {EVENT_LABELS[eventKey]}
                  <span className="ml-2 font-mono text-xs text-muted-foreground/60">{eventKey}</span>
                </span>

                <div className="flex gap-6">
                  {/* Email toggle */}
                  <div className="flex w-16 items-center justify-center">
                    <ChannelToggle
                      enabled={emailEnabled}
                      pending={pending === `${eventKey}:email`}
                      onChange={() => handleToggle(eventKey, 'email')}
                      label="Email"
                    />
                  </div>

                  {/* Telegram toggle */}
                  <div className="flex w-16 items-center justify-center">
                    <ChannelToggle
                      enabled={telegramEnabled}
                      pending={pending === `${eventKey}:telegram`}
                      onChange={() => handleToggle(eventKey, 'telegram')}
                      label="Telegram"
                    />
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

// ── Small toggle button ────────────────────────────────────────
interface ChannelToggleProps {
  enabled: boolean
  pending: boolean
  onChange: () => void
  label: string
}

function ChannelToggle({ enabled, pending, onChange, label }: ChannelToggleProps) {
  return (
    <button
      onClick={onChange}
      disabled={pending}
      aria-label={label}
      className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 transition-colors focus:outline-none disabled:opacity-50 ${
        enabled
          ? 'border-primary bg-primary'
          : 'border-muted-foreground/30 bg-muted'
      }`}
    >
      {pending ? (
        <Loader2 size={10} className="absolute left-1/2 -translate-x-1/2 animate-spin text-white" />
      ) : (
        <span
          className={`inline-block h-3 w-3 rounded-full bg-white shadow-sm transition-transform ${
            enabled ? 'translate-x-4' : 'translate-x-0.5'
          }`}
        />
      )}
    </button>
  )
}
