'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  addParticipant,
  updateParticipant,
  removeParticipant,
  confirmPlacement,
  type TournamentParticipantRow,
} from '@/app/actions/tournament-participants'

interface MemberOption {
  id: string
  full_name: string
  beltName?: string
}

interface Props {
  tournamentId: string
  participants: TournamentParticipantRow[]
  allMembers: MemberOption[]
}

export function TournamentRoster({ tournamentId, participants: initial, allMembers }: Props) {
  const [search, setSearch] = useState('')
  const [selectedMember, setSelectedMember] = useState<MemberOption | null>(null)
  const [adding, setAdding] = useState(false)
  const [addError, setAddError] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editFields, setEditFields] = useState({ weight_class: '', division: '', placement: '' })
  const [saveError, setSaveError] = useState('')
  const router = useRouter()

  const availableMembers = allMembers.filter(
    m => !initial.find(p => p.profile_id === m.id)
  )
  const filtered = availableMembers.filter(m =>
    search.length > 0 && m.full_name.toLowerCase().includes(search.toLowerCase())
  )

  async function handleAdd() {
    if (!selectedMember) return
    setAdding(true)
    setAddError('')
    const result = await addParticipant({
      tournament_id: tournamentId,
      profile_id: selectedMember.id,
    })
    if ('error' in result) {
      setAddError(result.error)
    } else {
      setSearch('')
      setSelectedMember(null)
      router.refresh()
    }
    setAdding(false)
  }

  async function handleSaveEdit(participantId: string) {
    setSaveError('')
    const placement = editFields.placement ? parseInt(editFields.placement, 10) : null
    const result = await updateParticipant(participantId, {
      weight_class: editFields.weight_class || null,
      division: editFields.division || null,
      placement: placement as 1 | 2 | 3 | null,
    })
    if ('error' in result) {
      setSaveError(result.error)
    } else {
      setEditingId(null)
      router.refresh()
    }
  }

  async function handleRemove(id: string) {
    const result = await removeParticipant(id)
    if ('success' in result) router.refresh()
  }

  async function handleConfirm(id: string) {
    const result = await confirmPlacement(id)
    if ('success' in result) router.refresh()
  }

  function startEdit(p: TournamentParticipantRow) {
    setEditingId(p.id)
    setSaveError('')
    setEditFields({
      weight_class: p.weight_class ?? '',
      division: p.division ?? '',
      placement: p.placement?.toString() ?? '',
    })
  }

  const labelStyle: React.CSSProperties = {
    fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em',
    textTransform: 'uppercase', color: '#6b6b68',
  }
  const inputStyle: React.CSSProperties = {
    padding: '8px 10px', background: '#1a1a1a',
    border: '1px solid rgba(245,245,240,0.1)', color: '#f5f5f0',
    fontFamily: 'var(--f-mono)', fontSize: 13, boxSizing: 'border-box',
  }
  const btnStyle: React.CSSProperties = {
    fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.1em',
    textTransform: 'uppercase', border: 'none', cursor: 'pointer', padding: '6px 12px',
  }

  return (
    <div>
      {/* Add member section */}
      <div style={{ marginBottom: 24, position: 'relative' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, minWidth: 200 }}>
            <p style={{ ...labelStyle, marginBottom: 6 }}>Mitglied suchen</p>
            <input
              value={selectedMember ? selectedMember.full_name : search}
              onChange={e => { setSearch(e.target.value); setSelectedMember(null) }}
              placeholder="Name eingeben..."
              style={{ ...inputStyle, width: '100%' }}
            />
          </div>
          <button
            onClick={handleAdd}
            disabled={adding || !selectedMember}
            style={{
              ...btnStyle,
              background: adding || !selectedMember ? '#333' : '#dc2626',
              color: '#fff',
              padding: '10px 20px',
            }}
          >
            {adding ? 'Hinzufügen...' : '+ Hinzufügen'}
          </button>
        </div>
        {addError && (
          <p style={{ color: '#dc2626', fontFamily: 'var(--f-mono)', fontSize: 12, marginTop: 6 }}>{addError}</p>
        )}
        {/* Dropdown */}
        {filtered.length > 0 && !selectedMember && (
          <div style={{
            position: 'absolute', top: '100%', left: 0, right: 0, background: '#1a1a1a',
            border: '1px solid rgba(245,245,240,0.1)', zIndex: 10, maxHeight: 200, overflowY: 'auto',
          }}>
            {filtered.slice(0, 8).map(m => (
              <div
                key={m.id}
                onClick={() => { setSelectedMember(m); setSearch(m.full_name) }}
                style={{
                  padding: '10px 14px', cursor: 'pointer',
                  fontFamily: 'var(--f-display)', fontSize: 14, color: '#f5f5f0',
                  borderBottom: '1px solid rgba(245,245,240,0.06)',
                }}
              >
                {m.full_name}
                {m.beltName && (
                  <span style={{ marginLeft: 8, fontSize: 11, color: '#6b6b68' }}>{m.beltName}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Roster table */}
      {initial.length === 0 ? (
        <p style={{ fontFamily: 'var(--f-mono)', fontSize: 12, color: '#6b6b68' }}>
          Noch keine Teilnehmer eingetragen
        </p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Name', 'Gewicht', 'Division', 'Platz', 'Status', ''].map(h => (
                  <th key={h} style={{ ...labelStyle, textAlign: 'left', padding: '8px 12px', borderBottom: '1px solid rgba(245,245,240,0.08)' }}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {initial.map(p => (
                <tr
                  key={p.id}
                  style={{
                    borderBottom: '1px solid rgba(245,245,240,0.06)',
                    background: !p.placement_confirmed && p.placement_source === 'member'
                      ? 'rgba(220,38,38,0.05)' : 'transparent',
                  }}
                >
                  {editingId === p.id ? (
                    <>
                      <td style={{ padding: '8px 12px', color: '#f5f5f0', fontFamily: 'var(--f-display)', fontSize: 14 }}>
                        {p.profiles?.full_name ?? '—'}
                      </td>
                      <td style={{ padding: '8px 12px' }}>
                        <input
                          value={editFields.weight_class}
                          onChange={e => setEditFields(f => ({ ...f, weight_class: e.target.value }))}
                          placeholder="-70kg"
                          style={{ ...inputStyle, width: 80 }}
                        />
                      </td>
                      <td style={{ padding: '8px 12px' }}>
                        <input
                          value={editFields.division}
                          onChange={e => setEditFields(f => ({ ...f, division: e.target.value }))}
                          placeholder="Adult Blue Belt"
                          style={{ ...inputStyle, width: 160 }}
                        />
                      </td>
                      <td style={{ padding: '8px 12px' }}>
                        <select
                          value={editFields.placement}
                          onChange={e => setEditFields(f => ({ ...f, placement: e.target.value }))}
                          style={{ ...inputStyle, width: 100 }}
                        >
                          <option value="">—</option>
                          <option value="1">1. Platz</option>
                          <option value="2">2. Platz</option>
                          <option value="3">3. Platz</option>
                        </select>
                      </td>
                      <td />
                      <td style={{ padding: '8px 12px' }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {saveError && (
                            <span style={{ color: '#dc2626', fontFamily: 'var(--f-mono)', fontSize: 10 }}>{saveError}</span>
                          )}
                          <button onClick={() => handleSaveEdit(p.id)} style={{ ...btnStyle, background: '#dc2626', color: '#fff' }}>
                            Speichern
                          </button>
                          <button onClick={() => setEditingId(null)} style={{ ...btnStyle, background: '#333', color: '#aaa' }}>
                            ✕
                          </button>
                        </div>
                      </td>
                    </>
                  ) : (
                    <>
                      <td style={{ padding: '8px 12px', color: '#f5f5f0', fontFamily: 'var(--f-display)', fontSize: 14 }}>
                        {p.profiles?.full_name ?? '—'}
                      </td>
                      <td style={{ padding: '8px 12px', color: '#aaa', fontFamily: 'var(--f-mono)', fontSize: 12 }}>
                        {p.weight_class ?? '—'}
                      </td>
                      <td style={{ padding: '8px 12px', color: '#aaa', fontFamily: 'var(--f-mono)', fontSize: 12 }}>
                        {p.division ?? '—'}
                      </td>
                      <td style={{ padding: '8px 12px', fontFamily: 'var(--f-mono)', fontSize: 14, color: p.placement ? '#f5f5f0' : '#555' }}>
                        {p.placement ? `${p.placement}. Platz` : '—'}
                      </td>
                      <td style={{ padding: '8px 12px' }}>
                        {p.placement_confirmed ? (
                          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#22c55e', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                            ✓ Bestätigt
                          </span>
                        ) : p.placement_source === 'member' ? (
                          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#f59e0b', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                            ⏳ Ausstehend
                          </span>
                        ) : (
                          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#555', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                            —
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '8px 12px' }}>
                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                          {!p.placement_confirmed && p.placement_source === 'member' && p.placement != null && (
                            <button
                              onClick={() => handleConfirm(p.id)}
                              style={{ ...btnStyle, background: '#166534', color: '#86efac' }}
                            >
                              Bestätigen
                            </button>
                          )}
                          <button
                            onClick={() => startEdit(p)}
                            style={{ ...btnStyle, background: '#1a1a1a', color: '#aaa', border: '1px solid rgba(245,245,240,0.1)' }}
                          >
                            Bearbeiten
                          </button>
                          <button
                            onClick={() => handleRemove(p.id)}
                            style={{ ...btnStyle, background: 'none', color: '#6b6b68' }}
                          >
                            Entfernen
                          </button>
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
