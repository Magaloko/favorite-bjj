'use client'

import { useEffect, useState } from 'react'

interface Props {
  startsAt: string  // UTC ISO
  endsAt: string    // UTC ISO
  isLive: boolean
}

function formatDuration(ms: number): string {
  if (ms <= 0) return '0:00'
  const totalSeconds = Math.floor(ms / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`
}

export function CountdownClient({ startsAt, endsAt, isLive }: Props) {
  const [remaining, setRemaining] = useState<number>(() => {
    const ref = isLive ? new Date(endsAt) : new Date(startsAt)
    return Math.max(0, ref.getTime() - Date.now())
  })

  useEffect(() => {
    const ref = isLive ? new Date(endsAt) : new Date(startsAt)
    const tick = () => setRemaining(Math.max(0, ref.getTime() - Date.now()))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [startsAt, endsAt, isLive])

  return (
    <span style={{
      fontFamily: 'var(--f-mono)',
      fontSize: 11,
      fontWeight: 700,
      color: '#f5f5f0',
      letterSpacing: '0.06em',
    }}>
      {formatDuration(remaining)}
    </span>
  )
}
