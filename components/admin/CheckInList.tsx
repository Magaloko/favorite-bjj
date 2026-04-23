// components/admin/CheckInList.tsx
'use client'

import { useState, useTransition } from 'react'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'
import { checkIn } from '@/app/actions/checkin'
import type { BookingWithAttendance } from '@/app/actions/admin'
import { translations, type Lang } from '@/lib/i18n'

interface Props {
  sessionId: string
  initialBookings: BookingWithAttendance[]
  lang: Lang
}

const BELT_COLORS: Record<string, string> = {
  white: '#e8e4d9',
  weiß: '#e8e4d9',
  blue: '#1e3a5f',
  blau: '#1e3a5f',
  purple: '#4c1d95',
  lila: '#4c1d95',
  brown: '#5a3a22',
  braun: '#5a3a22',
  black: '#0a0a0a',
  schwarz: '#0a0a0a',
}

function getBeltColor(beltName: string | null | undefined): string {
  if (!beltName) return '#e8e4d9'
  const key = beltName.toLowerCase()
  for (const [k, v] of Object.entries(BELT_COLORS)) {
    if (key.includes(k)) return v
  }
  return '#e8e4d9'
}

function getBeltAbbr(beltName: string | null | undefined, stripes: number | null | undefined): string {
  if (!beltName) return 'W 0°'
  const n = beltName.toLowerCase()
  let abbr = 'W'
  if (n.includes('blau') || n.includes('blue')) abbr = 'Blu'
  else if (n.includes('lila') || n.includes('purple')) abbr = 'Pur'
  else if (n.includes('braun') || n.includes('brown')) abbr = 'Bro'
  else if (n.includes('schwarz') || n.includes('black')) abbr = 'Blk'
  return `${abbr} ${stripes ?? 0}°`
}

export function CheckInList({ sessionId, initialBookings, lang }: Props) {
  const t = translations[lang].admin
  const [bookings, setBookings] = useState(initialBookings)
  const [isPending, startTransition] = useTransition()
  const [loadingId, setLoadingId] = useState<string | null>(null)
  const [filter, setFilter] = useState<'all' | 'checked' | 'pending'>('all')

  const checkedInCount = bookings.filter(b => b.checkedInAt).length
  const pendingCount = bookings.filter(b => !b.checkedInAt).length

  function sortBookings(list: BookingWithAttendance[]) {
    return [...list].sort((a, b) => {
      if (a.checkedInAt && !b.checkedInAt) return 1
      if (!a.checkedInAt && b.checkedInAt) return -1
      return a.memberName.localeCompare(b.memberName)
    })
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

  const filteredBookings = bookings.filter(b => {
    if (filter === 'checked') return !!b.checkedInAt
    if (filter === 'pending') return !b.checkedInAt
    return true
  })

  return (
    <div>
      {/* Count display */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 24 }}>
        <span style={{ fontFamily: 'var(--f-mono)', fontSize: 48, fontWeight: 700, color: '#dc2626', letterSpacing: '-0.04em', lineHeight: 1 }}>
          {checkedInCount}
        </span>
        <span style={{ fontFamily: 'var(--f-mono)', fontSize: 20, color: '#6b6b68', letterSpacing: '-0.02em' }}>
          /{bookings.length}
        </span>
        <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#9a9a96', marginLeft: 8 }}>
          anwesend
        </span>
      </div>

      {/* Filter chips */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {[
          { key: 'all', label: 'Alle', count: bookings.length },
          { key: 'checked', label: 'Eingecheckt', count: checkedInCount },
          { key: 'pending', label: 'Ausstehend', count: pendingCount },
        ].map(chip => (
          <button
            key={chip.key}
            onClick={() => setFilter(chip.key as typeof filter)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 12px',
              fontFamily: 'var(--f-mono)',
              fontSize: 10,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              cursor: 'pointer',
              border: filter === chip.key ? '2px solid #dc2626' : '1px solid rgba(245,245,240,0.15)',
              background: filter === chip.key ? 'rgba(220,38,38,0.08)' : 'transparent',
              color: filter === chip.key ? '#dc2626' : '#9a9a96',
            }}
          >
            {chip.label}
            <span style={{
              background: filter === chip.key ? '#dc2626' : 'rgba(245,245,240,0.1)',
              color: filter === chip.key ? '#f5f5f0' : '#9a9a96',
              padding: '1px 6px',
              fontFamily: 'var(--f-mono)',
              fontSize: 9,
            }}>
              {chip.count}
            </span>
          </button>
        ))}
      </div>

      {/* Table header */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '60px 24px 1fr 80px 1fr 100px',
        gap: 8,
        padding: '8px 12px',
        borderBottom: '1px solid rgba(245,245,240,0.08)',
        marginBottom: 4,
      }}>
        {['Zeit', '', 'Name', 'Gürtel', 'Flags', 'Aktion'].map(h => (
          <div key={h} style={{ fontFamily: 'var(--f-mono)', fontSize: 8, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6b6b68' }}>
            {h}
          </div>
        ))}
      </div>

      {/* Rows */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        {filteredBookings.map(booking => {
          const isChecked = !!booking.checkedInAt
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          const bookingAny = booking as any
          const beltColor = getBeltColor(bookingAny.beltName as string | null)
          const beltAbbr = getBeltAbbr(bookingAny.beltName as string | null, bookingAny.stripes as number | null)

          return (
            <div
              key={booking.id}
              style={{
                display: 'grid',
                gridTemplateColumns: '60px 24px 1fr 80px 1fr 100px',
                gap: 8,
                padding: '12px 12px',
                borderBottom: '1px solid rgba(245,245,240,0.04)',
                borderLeft: isChecked ? '3px solid #10b981' : '3px solid transparent',
                background: isChecked ? 'rgba(16,185,129,0.04)' : 'transparent',
                alignItems: 'center',
              }}
            >
              {/* Zeit */}
              <div style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: isChecked ? '#f5f5f0' : '#6b6b68' }}>
                {booking.checkedInAt
                  ? format(new Date(booking.checkedInAt), 'HH:mm', { locale: de })
                  : '—'}
              </div>

              {/* Belt dot */}
              <div style={{
                width: 14,
                height: 14,
                background: beltColor,
                border: beltColor === '#e8e4d9' ? '1px solid rgba(245,245,240,0.3)' : 'none',
              }} />

              {/* Name */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontFamily: 'var(--f-mono)', fontSize: 13, fontWeight: 600, color: '#f5f5f0' }}>
                  {booking.memberName}
                </span>
              </div>

              {/* Belt */}
              <div style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#9a9a96' }}>
                {beltAbbr}
              </div>

              {/* Flags */}
              <div style={{ display: 'flex', gap: 4 }}>
                {!isChecked && (
                  <span style={{
                    fontFamily: 'var(--f-mono)',
                    fontSize: 8,
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    padding: '2px 6px',
                    background: 'rgba(245, 158, 11, 0.15)',
                    color: '#f59e0b',
                    fontWeight: 700,
                  }}>
                    AUSSTEHEND
                  </span>
                )}
              </div>

              {/* Action */}
              {isChecked ? (
                <span style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#10b981', fontWeight: 700 }}>
                  ✓ IN
                </span>
              ) : (
                <button
                  onClick={() => handleManualCheckIn(booking)}
                  disabled={isPending && loadingId === booking.id}
                  style={{
                    border: '1px solid #dc2626',
                    background: 'transparent',
                    color: '#dc2626',
                    padding: '6px 10px',
                    fontFamily: 'var(--f-mono)',
                    fontSize: 9,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    cursor: 'pointer',
                    opacity: isPending && loadingId === booking.id ? 0.5 : 1,
                  }}
                >
                  {isPending && loadingId === booking.id ? '...' : t.checkin.checkInBtn}
                </button>
              )}
            </div>
          )
        })}

        {filteredBookings.length === 0 && (
          <div style={{ padding: '40px 0', textAlign: 'center', fontFamily: 'var(--f-mono)', fontSize: 12, color: '#6b6b68' }}>
            {t.checkinExtra.noBookings}
          </div>
        )}
      </div>
    </div>
  )
}
