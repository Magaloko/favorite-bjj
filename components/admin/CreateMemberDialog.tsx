'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createMemberWithInvite } from '@/app/actions/member-invite'

export function CreateMemberDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  function handleOpen() {
    setOpen(true)
    setName('')
    setError('')
  }

  async function handleSubmit() {
    if (!name.trim()) return
    setLoading(true)
    setError('')
    const result = await createMemberWithInvite(name.trim())
    if ('error' in result) {
      setError(result.error)
      setLoading(false)
    } else {
      router.push(`/admin/mitglieder/${result.profileId}`)
    }
  }

  return (
    <>
      <button
        onClick={handleOpen}
        style={{
          fontFamily: 'var(--f-mono)',
          fontSize: 11,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          background: '#dc2626',
          color: '#fff',
          border: 'none',
          padding: '10px 20px',
          cursor: 'pointer',
        }}
      >
        + Neues Mitglied
      </button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={e => e.target === e.currentTarget && setOpen(false)}
        >
          <div style={{ background: '#111', border: '1px solid rgba(245,245,240,0.1)', padding: 36, width: 'min(420px, 90vw)' }}>
            <h2 style={{ fontFamily: 'var(--f-display)', fontSize: 22, fontWeight: 900, color: '#f5f5f0', marginBottom: 28, textTransform: 'uppercase' }}>
              Neues Mitglied
            </h2>
            <label style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b68', display: 'block', marginBottom: 8 }}>
              Name
            </label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              autoFocus
              placeholder="Max Mustermann"
              style={{
                width: '100%',
                padding: '12px 14px',
                background: '#1a1a1a',
                border: '1px solid rgba(245,245,240,0.1)',
                color: '#f5f5f0',
                fontFamily: 'var(--f-display)',
                fontSize: 16,
                boxSizing: 'border-box',
                marginBottom: 16,
                outline: 'none',
              }}
            />
            {error && (
              <p style={{ color: '#dc2626', fontFamily: 'var(--f-mono)', fontSize: 12, marginBottom: 16 }}>
                {error}
              </p>
            )}
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={handleSubmit}
                disabled={loading || !name.trim()}
                style={{
                  flex: 1,
                  fontFamily: 'var(--f-mono)',
                  fontSize: 11,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  background: loading || !name.trim() ? '#4a0a0a' : '#dc2626',
                  color: '#fff',
                  border: 'none',
                  padding: '12px 20px',
                  cursor: loading || !name.trim() ? 'not-allowed' : 'pointer',
                }}
              >
                {loading ? 'Erstelle...' : 'Erstellen →'}
              </button>
              <button
                onClick={() => setOpen(false)}
                style={{
                  fontFamily: 'var(--f-mono)',
                  fontSize: 11,
                  color: '#6b6b68',
                  background: 'none',
                  border: '1px solid rgba(245,245,240,0.12)',
                  padding: '12px 16px',
                  cursor: 'pointer',
                }}
              >
                Abbrechen
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
