'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import QRCode from 'qrcode'
import { getCheckinTokenUrl } from '@/app/actions/checkin-token'

const WINDOW_MS = 2 * 60 * 1000 // must match lib/checkin-token.ts

interface Props {
  sessionId: string
}

export function SessionQRDisplay({ sessionId }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [error, setError] = useState(false)

  const refresh = useCallback(async () => {
    const url = await getCheckinTokenUrl(sessionId)
    if (!url || !canvasRef.current) { setError(true); return }
    setError(false)
    await QRCode.toCanvas(canvasRef.current, url, {
      width: 280,
      margin: 2,
      color: { dark: '#0a0a0a', light: '#ffffff' },
    })
  }, [sessionId])

  // Tick countdown
  useEffect(() => {
    function tick() {
      const ms = WINDOW_MS - (Date.now() % WINDOW_MS)
      setSecondsLeft(Math.ceil(ms / 1000))
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  // Refresh QR when window rolls over (secondsLeft resets to 120)
  useEffect(() => {
    if (secondsLeft === 120) refresh()
  }, [secondsLeft, refresh])

  // Initial load
  useEffect(() => { refresh() }, [refresh])

  const pct = (secondsLeft / 120) * 100

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="border border-border bg-white p-3 shadow-sm">
        {error ? (
          <div className="flex h-[280px] w-[280px] items-center justify-center text-xs text-destructive">
            Fehler beim Generieren
          </div>
        ) : (
          <canvas ref={canvasRef} />
        )}
      </div>

      {/* Countdown bar */}
      <div className="w-[280px] space-y-1">
        <div className="h-1 w-full bg-muted overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-1000"
            style={{ width: `${pct}%` }}
          />
        </div>
        <p className="text-center text-[10px] font-mono text-muted-foreground">
          Neuer Code in {secondsLeft}s
        </p>
      </div>

      <p className="max-w-[280px] text-center text-xs text-muted-foreground">
        Mitglieder scannen diesen Code mit der Kamera-App. Der Code erneuert sich automatisch.
      </p>
    </div>
  )
}
