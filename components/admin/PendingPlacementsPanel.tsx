'use client'

import { useState } from 'react'
import { confirmPlacement, type TournamentParticipantRow } from '@/app/actions/tournament-participants'
import { useRouter } from 'next/navigation'

interface Props {
  pending: TournamentParticipantRow[]
}

export function PendingPlacementsPanel({ pending }: Props) {
  const [confirming, setConfirming] = useState<string | null>(null)
  const router = useRouter()

  if (pending.length === 0) return null

  async function handleConfirm(id: string) {
    setConfirming(id)
    await confirmPlacement(id)
    router.refresh()
    setConfirming(null)
  }

  return (
    <div style={{ marginTop: 32, padding: 24, border: '1px solid rgba(245,245,240,0.1)', background: '#111' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <div style={{ width: 14, height: 2, background: '#f59e0b' }} />
        <p style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#f59e0b', margin: 0 }}>
          Platzierungen zur Bestätigung ({pending.length})
        </p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {pending.map(p => (
          <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#1a1a1a', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <p style={{ fontFamily: 'var(--f-display)', fontSize: 14, fontWeight: 700, color: '#f5f5f0', margin: 0 }}>
                {p.placement ? `${p.placement}. Platz` : 'Teilnahme'} · {p.division ?? '—'} {p.weight_class ?? ''}
              </p>
              <p style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#6b6b68', margin: '4px 0 0' }}>
                Turnier-ID: {p.tournament_id.slice(0, 8)}...
              </p>
            </div>
            <button
              onClick={() => handleConfirm(p.id)}
              disabled={confirming === p.id}
              style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', background: '#166534', color: '#86efac', border: 'none', padding: '8px 16px', cursor: confirming === p.id ? 'wait' : 'pointer' }}
            >
              {confirming === p.id ? 'Bestätige...' : '✓ Bestätigen'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
