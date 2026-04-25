'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { claimInviteCode } from '@/app/actions/member-invite'

export function BeitretenForm() {
  const searchParams = useSearchParams()
  const [code, setCode] = useState(searchParams.get('c') ?? '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const c = searchParams.get('c')
    if (c) handleSubmit(c)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleSubmit(submitCode?: string) {
    const target = (submitCode ?? code).toUpperCase().trim()
    if (!target) return
    setLoading(true)
    setError('')
    const result = await claimInviteCode(target)
    if ('error' in result) {
      setError(result.error)
      setLoading(false)
    } else {
      window.location.href = result.url
    }
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a' }}>
      <div style={{ width: 'min(400px, 90vw)', padding: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div style={{ width: 16, height: 2, background: '#dc2626' }} />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#dc2626' }}>
            Mitglieder-Zugang
          </span>
        </div>
        <h1 style={{ fontFamily: 'var(--f-display)', fontSize: 32, fontWeight: 900, color: '#f5f5f0', marginBottom: 8, textTransform: 'uppercase', lineHeight: 1 }}>
          Einloggen
        </h1>
        <p style={{ color: '#6b6b68', marginBottom: 36, fontFamily: 'var(--f-mono)', fontSize: 12 }}>
          Zugangscode eingeben
        </p>
        <input
          value={code}
          onChange={e => setCode(e.target.value.toUpperCase())}
          placeholder="FBJJ-XXXX"
          autoFocus
          style={{
            width: '100%',
            padding: '14px 16px',
            background: '#111',
            border: '1px solid rgba(245,245,240,0.12)',
            color: '#f5f5f0',
            fontFamily: 'var(--f-mono)',
            fontSize: 18,
            letterSpacing: '0.15em',
            marginBottom: 12,
            boxSizing: 'border-box',
            outline: 'none',
          }}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
        />
        {error && (
          <p style={{ color: '#dc2626', fontFamily: 'var(--f-mono)', fontSize: 12, marginBottom: 12 }}>
            {error}
          </p>
        )}
        <button
          onClick={() => handleSubmit()}
          disabled={loading || !code.trim()}
          style={{
            width: '100%',
            padding: '14px 24px',
            background: loading || !code.trim() ? '#4a0a0a' : '#dc2626',
            color: '#fff',
            fontFamily: 'var(--f-mono)',
            fontSize: 12,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            border: 'none',
            cursor: loading || !code.trim() ? 'not-allowed' : 'pointer',
            transition: 'background 0.15s',
          }}
        >
          {loading ? 'Einloggen...' : 'Einloggen →'}
        </button>
      </div>
    </div>
  )
}
