// components/admin/CheckInList.tsx
'use client'

import { useState, useTransition } from 'react'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'
import { checkIn } from '@/app/actions/checkin'
import { markMissingGear } from '@/app/actions/gear'
import { recordCashPaymentByStaff } from '@/app/actions/payments'
import type { BookingWithAttendance } from '@/app/actions/admin'
import { translations, type Lang } from '@/lib/i18n'

const GEAR_FLAGS = [
  { key: 'gi',         label: 'Kein Gi' },
  { key: 'belt',       label: 'Kein Gürtel' },
  { key: 'mouthguard', label: 'Kein Mundschutz' },
  { key: 'loan',       label: 'Leihausrüstung' },
] as const

type GearKey = typeof GEAR_FLAGS[number]['key']

interface Props {
  sessionId: string
  initialBookings: BookingWithAttendance[]
  lang: Lang
}

// Per-booking gear state (client-only, initialised from attendance row if available)
type GearState = Record<string, GearKey[]>

export function CheckInList({ sessionId, initialBookings, lang }: Props) {
  const t = translations[lang].admin
  const [bookings, setBookings] = useState(initialBookings)
  const [isPending, startTransition] = useTransition()
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [gearState, setGearState] = useState<GearState>(() => {
    const s: GearState = {}
    for (const b of initialBookings) {
      s[b.profile_id] = ((b as { missing_gear?: GearKey[] }).missing_gear ?? []) as GearKey[]
    }
    return s
  })
  const [cashMsg, setCashMsg] = useState<Record<string, string>>({})

  const checkedInCount = bookings.filter(b => b.checkedInAt).length

  function sortBookings(list: BookingWithAttendance[]) {
    return [...list].sort((a, b) => {
      if (a.checkedInAt && !b.checkedInAt) return 1
      if (!a.checkedInAt && b.checkedInAt) return -1
      return a.memberName.localeCompare(b.memberName)
    })
  }

  function handleQRCheckIn(profileId: string) {
    const now = new Date().toISOString()
    setBookings(prev =>
      sortBookings(prev.map(b => b.profile_id === profileId ? { ...b, checkedInAt: now } : b))
    )
  }

  async function handleManualCheckIn(booking: BookingWithAttendance) {
    if (booking.checkedInAt) return
    setLoadingId(booking.id)
    startTransition(async () => {
      const result = await checkIn(booking.profile_id, sessionId)
      if (result.success) {
        const now = new Date().toISOString()
        setBookings(prev =>
          sortBookings(prev.map(b => b.profile_id === booking.profile_id ? { ...b, checkedInAt: now } : b))
        )
      }
      setLoadingId(null)
    })
  }

  function toggleGear(profileId: string, key: GearKey) {
    const current = gearState[profileId] ?? []
    const next = current.includes(key)
      ? current.filter(k => k !== key)
      : [...current, key]

    setGearState(prev => ({ ...prev, [profileId]: next }))

    startTransition(async () => {
      await markMissingGear(sessionId, profileId, next)
    })
  }

  function handleCashIntake(booking: BookingWithAttendance) {
    const raw = window.prompt(`Barzahlung von ${booking.memberName} (€):`)
    if (!raw) return
    const amount = Number(raw.replace(',', '.'))
    if (!Number.isFinite(amount) || amount <= 0) {
      setCashMsg(prev => ({ ...prev, [booking.profile_id]: 'Ungültiger Betrag' }))
      return
    }
    const now = new Date()
    startTransition(async () => {
      const res = await recordCashPaymentByStaff({
        profile_id: booking.profile_id,
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        amount,
      })
      if (res.error) {
        setCashMsg(prev => ({ ...prev, [booking.profile_id]: res.error! }))
      } else {
        const label = res.status === 'paid' ? `€${amount} Bar bestätigt` : `€${amount} Bar gemeldet`
        setCashMsg(prev => ({ ...prev, [booking.profile_id]: label }))
      }
    })
  }

  const checkedInCountStr = t.checkinExtra.checkedInCount
    .replace('{count}', String(checkedInCount))
    .replace('{total}', String(bookings.length))

  // expose handleQRCheckIn for CheckInScanner (same pattern as before)
  void handleQRCheckIn

  return (
    <div>
      <div className="mb-3">
        <span className="text-sm font-bold text-foreground">{checkedInCountStr}</span>
      </div>

      <div className="space-y-1.5">
        {bookings.map(booking => {
          const gear = gearState[booking.profile_id] ?? []
          const hasGearFlag = gear.length > 0

          return (
            <div
              key={booking.id}
              className={`border transition-colors ${
                booking.checkedInAt
                  ? hasGearFlag
                    ? 'border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/30'
                    : 'border-green-200 bg-green-50 dark:border-green-900 dark:bg-green-950/30'
                  : 'border-border bg-card'
              }`}
            >
              {/* Main row */}
              <div className="flex items-center justify-between px-4 py-3">
                <div>
                  <span className="text-sm font-semibold text-foreground">{booking.memberName}</span>
                  {hasGearFlag && (
                    <div className="mt-0.5 flex flex-wrap gap-1">
                      {gear.map(k => (
                        <span key={k} className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                          {GEAR_FLAGS.find(f => f.key === k)?.label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleCashIntake(booking)}
                    title="Barzahlung entgegennehmen"
                    className="border border-emerald-500/40 bg-emerald-500/10 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300 disabled:opacity-50"
                  >
                    Bar €
                  </button>
                  {booking.checkedInAt ? (
                    <span className="font-mono text-xs text-green-700 dark:text-green-400">
                      ✓ {format(new Date(booking.checkedInAt), 'HH:mm', { locale: de })}
                    </span>
                  ) : (
                    <button
                      onClick={() => handleManualCheckIn(booking)}
                      disabled={isPending && loadingId === booking.id}
                      className="border border-border bg-background px-3 py-1 text-xs font-bold uppercase tracking-wide text-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
                    >
                      {isPending && loadingId === booking.id ? '...' : t.checkin.checkInBtn}
                    </button>
                  )}
                </div>
              </div>
              {cashMsg[booking.profile_id] && (
                <div className="border-t border-border/50 px-4 py-1 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                  {cashMsg[booking.profile_id]}
                </div>
              )}

              {/* Gear flags — only shown after check-in */}
              {booking.checkedInAt && (
                <div className="flex flex-wrap gap-1 border-t border-border/50 px-4 py-2">
                  {GEAR_FLAGS.map(({ key, label }) => (
                    <button
                      key={key}
                      onClick={() => toggleGear(booking.profile_id, key)}
                      className={`rounded px-2 py-1 text-[10px] font-bold uppercase tracking-wide transition-colors ${
                        gear.includes(key)
                          ? 'bg-amber-500 text-white'
                          : 'bg-muted text-muted-foreground hover:bg-muted/80'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )
        })}

        {bookings.length === 0 && (
          <p className="py-4 text-center text-sm text-muted-foreground">
            {t.checkinExtra.noBookings}
          </p>
        )}
      </div>
    </div>
  )
}
