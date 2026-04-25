'use client'

import { useRef, useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { regenerateInviteCode } from '@/app/actions/member-invite'

interface Props {
  profileId: string
  initialCode: string | null
}

export function MemberInvitePanel({ profileId, initialCode }: Props) {
  const [code, setCode] = useState(initialCode)
  const [loading, setLoading] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  const url = code ? `${origin}/beitreten?c=${code}` : ''

  useEffect(() => {
    if (!code || !canvasRef.current) return
    QRCode.toCanvas(canvasRef.current, url, {
      width: 180,
      margin: 2,
      color: { dark: '#000000', light: '#ffffff' },
    })
  }, [code, url])

  async function handleRegenerate() {
    setLoading(true)
    const result = await regenerateInviteCode(profileId)
    if ('inviteCode' in result) setCode(result.inviteCode)
    setLoading(false)
  }

  if (!code) return null

  return (
    <div style={{ marginTop: 32, padding: 24, border: '1px solid rgba(245,245,240,0.1)', background: '#111' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <div style={{ width: 14, height: 2, background: '#dc2626' }} />
        <p style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#dc2626', margin: 0 }}>
          Einladungscode
        </p>
      </div>
      <div style={{ display: 'flex', gap: 28, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <canvas ref={canvasRef} style={{ borderRadius: 4 }} />
        <div style={{ flex: 1, minWidth: 180 }}>
          <p style={{ fontFamily: 'var(--f-mono)', fontSize: 28, fontWeight: 700, color: '#f5f5f0', letterSpacing: '0.18em', margin: '0 0 8px' }}>
            {code}
          </p>
          <p style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#6b6b68', marginBottom: 20, wordBreak: 'break-all' }}>
            {url}
          </p>
          <button
            onClick={handleRegenerate}
            disabled={loading}
            style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 10,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#dc2626',
              background: 'none',
              border: '1px solid rgba(220,38,38,0.4)',
              padding: '8px 16px',
              cursor: loading ? 'wait' : 'pointer',
              opacity: loading ? 0.5 : 1,
            }}
          >
            {loading ? 'Generiere...' : 'Code neu generieren'}
          </button>
        </div>
      </div>
    </div>
  )
}
