'use client'

import { useState } from 'react'
import { submitMemberPlacement, type MyTournamentRow } from '@/app/actions/tournament-participants'
import { useRouter } from 'next/navigation'

interface Props {
  tournaments: MyTournamentRow[]
}

export function TournamentHistory({ tournaments }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ division: '', weight_class: '', placement: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  async function handleSubmit(participantId: string) {
    setLoading(true)
    setError('')
    const result = await submitMemberPlacement(participantId, {
      division: form.division,
      weight_class: form.weight_class,
      placement: form.placement ? parseInt(form.placement) : null,
    })
    if ('error' in result) {
      setError(result.error)
    } else {
      setEditingId(null)
      router.refresh()
    }
    setLoading(false)
  }

  const labelStyle: React.CSSProperties = {
    fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.14em',
    textTransform: 'uppercase' as const, color: '#6b6b68', display: 'block', marginBottom: 4,
  }
  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 12px', background: '#1a1a1a',
    border: '1px solid rgba(245,245,240,0.1)', color: '#f5f5f0',
    fontFamily: 'var(--f-mono)', fontSize: 13, boxSizing: 'border-box' as const,
  }

  if (tournaments.length === 0) {
    return (
      <p style={{ fontFamily: 'var(--f-mono)', fontSize: 12, color: '#6b6b68' }}>
        Noch keine Turniere
      </p>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {tournaments.map(t => {
        const isEditing = editingId === t.id
        const medal = t.placement_confirmed && t.placement
          ? ['🥇', '🥈', '🥉'][t.placement - 1] ?? null
          : null

        return (
          <div key={t.id} style={{ background: '#111', border: '1px solid rgba(245,245,240,0.08)', padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
              <div>
                <p style={{ fontFamily: 'var(--f-display)', fontWeight: 700, fontSize: 16, color: '#f5f5f0', margin: 0 }}>
                  {medal && <span style={{ marginRight: 6 }}>{medal}</span>}
                  {t.tournaments?.name ?? '—'}
                </p>
                {t.tournaments?.date && (
                  <p style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#6b6b68', margin: '4px 0 0' }}>
                    {new Date(t.tournaments.date).toLocaleDateString('de-AT', { day: '2-digit', month: 'long', year: 'numeric' })}
                  </p>
                )}
              </div>
              {t.placement_confirmed ? (
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontFamily: 'var(--f-mono)', fontSize: 13, color: '#f5f5f0', margin: 0 }}>
                    {t.placement ? `${t.placement}. Platz` : 'Teilgenommen'}
                  </p>
                  {t.division && <p style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#6b6b68', margin: '2px 0 0' }}>{t.division} {t.weight_class}</p>}
                </div>
              ) : t.placement_source === 'member' ? (
                <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#f59e0b', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  ⏳ Wartet auf Bestätigung
                </span>
              ) : (
                !isEditing && (
                  <button
                    onClick={() => {
                      setEditingId(t.id)
                      setForm({ division: t.division ?? '', weight_class: t.weight_class ?? '', placement: t.placement?.toString() ?? '' })
                      setError('')
                    }}
                    style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#dc2626', background: 'none', border: '1px solid rgba(220,38,38,0.4)', padding: '6px 12px', cursor: 'pointer' }}
                  >
                    Platzierung eintragen
                  </button>
                )
              )}
            </div>

            {isEditing && (
              <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(245,245,240,0.08)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <div>
                    <label style={labelStyle}>Division</label>
                    <input value={form.division} onChange={e => setForm(f => ({ ...f, division: e.target.value }))} placeholder="Adult Blue Belt" style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Gewichtsklasse</label>
                    <input value={form.weight_class} onChange={e => setForm(f => ({ ...f, weight_class: e.target.value }))} placeholder="-70kg" style={inputStyle} />
                  </div>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={labelStyle}>Platzierung</label>
                  <select value={form.placement} onChange={e => setForm(f => ({ ...f, placement: e.target.value }))} style={{ ...inputStyle, width: 180 }}>
                    <option value="">Kein Podest</option>
                    <option value="1">🥇 1. Platz</option>
                    <option value="2">🥈 2. Platz</option>
                    <option value="3">🥉 3. Platz</option>
                  </select>
                </div>
                {error && <p style={{ color: '#dc2626', fontFamily: 'var(--f-mono)', fontSize: 12, marginBottom: 8 }}>{error}</p>}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => handleSubmit(t.id)} disabled={loading} style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', background: '#dc2626', color: '#fff', border: 'none', padding: '8px 16px', cursor: loading ? 'wait' : 'pointer' }}>
                    {loading ? 'Speichere...' : 'Einreichen'}
                  </button>
                  <button onClick={() => setEditingId(null)} style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#6b6b68', background: 'none', border: '1px solid rgba(245,245,240,0.1)', padding: '8px 12px', cursor: 'pointer' }}>
                    Abbrechen
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
