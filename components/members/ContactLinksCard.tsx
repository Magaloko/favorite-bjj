'use client'

import { useState } from 'react'
import { updateContactFields, updateEmail } from '@/app/actions/update-contact'

interface Props {
  initialTelegram: string | null
  initialWhatsapp: string | null
  currentEmail: string | null
  isInternalEmail: boolean
}

export function ContactLinksCard({ initialTelegram, initialWhatsapp, currentEmail, isInternalEmail }: Props) {
  const [telegram, setTelegram] = useState(initialTelegram ?? '')
  const [whatsapp, setWhatsapp] = useState(initialWhatsapp ?? '')
  const [email, setEmail] = useState('')
  const [saving, setSaving] = useState(false)
  const [emailSaving, setEmailSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [emailMsg, setEmailMsg] = useState('')
  const [error, setError] = useState('')

  async function handleSaveContact() {
    setSaving(true)
    setError('')
    const result = await updateContactFields({ telegram_handle: telegram || undefined, whatsapp: whatsapp || undefined })
    if ('error' in result) setError(result.error)
    else { setSaved(true); setTimeout(() => setSaved(false), 2000) }
    setSaving(false)
  }

  async function handleEmailUpdate() {
    setEmailSaving(true)
    setEmailMsg('')
    const result = await updateEmail(email)
    if ('error' in result) setEmailMsg(result.error)
    else { setEmailMsg('Bestätigungs-E-Mail gesendet. Bitte prüfe deinen Posteingang.'); setEmail('') }
    setEmailSaving(false)
  }

  const inputStyle: React.CSSProperties = { width: '100%', padding: '10px 12px', background: '#1a1a1a', border: '1px solid rgba(245,245,240,0.1)', color: '#f5f5f0', fontFamily: 'var(--f-mono)', fontSize: 14, boxSizing: 'border-box' as const, outline: 'none' }
  const labelStyle: React.CSSProperties = { fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase' as const, color: '#6b6b68', display: 'block', marginBottom: 6 }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Telegram + WhatsApp */}
      <div>
        <label style={labelStyle}>Telegram</label>
        <input value={telegram} onChange={e => setTelegram(e.target.value)} placeholder="@username" style={{ ...inputStyle, marginBottom: 12 }} />
        <label style={labelStyle}>WhatsApp</label>
        <input value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="+43 660 1234567" style={{ ...inputStyle, marginBottom: 12 }} />
        {error && <p style={{ color: '#dc2626', fontFamily: 'var(--f-mono)', fontSize: 12, marginBottom: 8 }}>{error}</p>}
        <button
          onClick={handleSaveContact}
          disabled={saving}
          style={{ fontFamily: 'var(--f-mono)', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', background: saving ? '#333' : '#dc2626', color: '#fff', border: 'none', padding: '10px 20px', cursor: saving ? 'wait' : 'pointer' }}
        >
          {saved ? '✓ Gespeichert' : saving ? 'Speichere...' : 'Speichern'}
        </button>
      </div>

      {/* Email upgrade (only for internal email users) */}
      {isInternalEmail && (
        <div style={{ paddingTop: 20, borderTop: '1px solid rgba(245,245,240,0.08)' }}>
          <label style={labelStyle}>E-Mail verknüpfen</label>
          <p style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#6b6b68', marginBottom: 12 }}>
            Füge eine E-Mail hinzu um dich zukünftig auch per E-Mail einzuloggen.
          </p>
          <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="deine@email.com" style={{ ...inputStyle, marginBottom: 10 }} />
          {emailMsg && (
            <p style={{ fontFamily: 'var(--f-mono)', fontSize: 12, color: emailMsg.includes('gesendet') ? '#22c55e' : '#dc2626', marginBottom: 10 }}>
              {emailMsg}
            </p>
          )}
          <button
            onClick={handleEmailUpdate}
            disabled={emailSaving || !email}
            style={{ fontFamily: 'var(--f-mono)', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', background: emailSaving || !email ? '#333' : '#dc2626', color: '#fff', border: 'none', padding: '10px 20px', cursor: emailSaving || !email ? 'not-allowed' : 'pointer' }}
          >
            {emailSaving ? 'Sende...' : 'E-Mail hinzufügen →'}
          </button>
        </div>
      )}
    </div>
  )
}
