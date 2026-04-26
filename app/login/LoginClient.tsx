'use client'

import { useId, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import gymConfig from '@/gym.config'
import { logPasswordLogin } from '@/app/actions/auth-events'
import { claimInviteCode } from '@/app/actions/member-invite'
import LightRays from '@/components/ui/LightRays'

type Mode = 'password' | 'magic' | 'invite'

const TABS: { mode: Mode; label: string }[] = [
  { mode: 'password', label: 'Passwort' },
  { mode: 'magic', label: 'Magic Link' },
  { mode: 'invite', label: 'Einladung' },
]

const C = {
  bg:      '#0a0a0a',
  card:    '#111111',
  border:  '#1f1f1f',
  red:     '#dc2626',
  text:    '#f5f5f0',
  muted:   '#9a9a96',
}

export function LoginClient({ logoSrc }: { logoSrc: string }) {
  const id = useId()
  const [mode, setMode] = useState<Mode>('password')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [inviteCode, setInviteCode] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const switchMode = (m: Mode) => { setMode(m); setStatus('idle'); setErrorMsg('') }

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    setErrorMsg('')
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) {
      setErrorMsg('Falls diese E-Mail registriert ist, erhältst du einen Magic Link.')
      setStatus('error')
    } else {
      setStatus('success')
    }
  }

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    setErrorMsg('')
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setErrorMsg('Ungültige E-Mail oder Passwort.')
      setStatus('error')
    } else {
      logPasswordLogin().catch(err => console.error('[login] notify failed:', err))
      window.location.assign('/dashboard')
    }
  }

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    setErrorMsg('')
    const result = await claimInviteCode(inviteCode.trim().toUpperCase())
    if ('error' in result) {
      setErrorMsg(result.error)
      setStatus('error')
    } else {
      window.location.href = result.url
    }
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    border: '1px solid #444',
    background: '#ffffff',
    padding: '13px 16px',
    fontSize: 15,
    color: '#000000',
    outline: 'none',
    transition: 'border-color 0.15s',
  }

  const labelStyle: React.CSSProperties = {
    display: 'block',
    marginBottom: 8,
    fontFamily: 'var(--f-mono, monospace)',
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: '0.18em',
    color: '#cccccc',
  }

  if (status === 'success' && mode === 'magic') {
    return (
      <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <div style={{ border: `1px solid ${C.border}`, padding: '40px 32px', maxWidth: 380, width: '100%', textAlign: 'center' }}>
          <p style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.2em', color: C.red, marginBottom: 12 }}>
            Gesendet
          </p>
          <h2 style={{ fontFamily: 'var(--f-display)', fontSize: 24, fontWeight: 900, textTransform: 'uppercase', color: C.text, marginBottom: 12 }}>
            Check deine E-Mail
          </h2>
          <p style={{ fontSize: 13, color: C.muted, lineHeight: 1.6 }}>
            Magic Link wurde an{' '}
            <span style={{ color: C.text, fontWeight: 700 }}>{email}</span> gesendet.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', background: C.bg, display: 'flex', position: 'relative' }}>

      {/* LightRays background */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 0, pointerEvents: 'none' }}>
        <LightRays
          raysOrigin="top-center"
          raysColor="#dc2626"
          raysSpeed={0.6}
          lightSpread={0.5}
          rayLength={1.4}
          followMouse={true}
          mouseInfluence={0.08}
          pulsating={true}
          noiseAmount={0.05}
          distortion={0.02}
          fadeDistance={0.9}
          saturation={0.8}
        />
      </div>

      {/* Left strip */}
      <div style={{ width: 40, borderRight: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, position: 'relative', zIndex: 1 }}>
        <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.3em', color: C.muted, writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>
          {gymConfig.name}
        </span>
      </div>

      {/* Content */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '64px 24px', position: 'relative', zIndex: 1 }}>
        <div style={{ width: '100%', maxWidth: 380 }}>

          {/* Logo + eyebrow */}
          <div style={{ marginBottom: 40, textAlign: 'center' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
              <Link href="/">
                <Image src="/logonew.svg" alt={gymConfig.name} width={220} height={220} style={{ objectFit: 'contain' }} unoptimized />
              </Link>
            </div>
            <div style={{ display: 'inline-block', border: `1px solid ${C.red}`, padding: '3px 10px', fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.18em', color: C.red }}>
              Mitglieder-Bereich
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 4, marginBottom: 12 }}>
            {TABS.map(({ mode: m, label }) => (
              <button
                key={m}
                type="button"
                onClick={() => switchMode(m)}
                style={{
                  flex: 1,
                  padding: '9px 4px',
                  background: mode === m ? C.red : '#1a1a1a',
                  border: `1px solid ${mode === m ? C.red : '#2a2a2a'}`,
                  fontFamily: 'var(--f-mono)',
                  fontSize: 10,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  color: mode === m ? '#fff' : '#aaaaaa',
                  cursor: 'pointer',
                  transition: 'all 0.15s',
                  fontWeight: mode === m ? 700 : 400,
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Tab description */}
          <div style={{ marginBottom: 24, padding: '8px 12px', borderLeft: `2px solid ${C.red}`, background: '#111' }}>
            <p style={{ margin: 0, fontFamily: 'var(--f-mono)', fontSize: 10, color: '#aaa', lineHeight: 1.6 }}>
              {mode === 'password' && 'Melde dich mit deiner E-Mail und deinem Passwort an.'}
              {mode === 'magic' && 'Gib deine E-Mail ein — du bekommst einen Link zum Einloggen, kein Passwort nötig.'}
              {mode === 'invite' && 'Du hast einen persönlichen Code vom Gym erhalten (Format: FBJJ-XXXX). Damit bekommst du sofort Zugang zu deinem Mitgliederkonto.'}
            </p>
          </div>

          {/* Invite form */}
          {mode === 'invite' && (
            <form onSubmit={handleInvite} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <label htmlFor={`${id}-invite`} style={labelStyle}>Einladungscode</label>
                <input
                  id={`${id}-invite`}
                  type="text"
                  value={inviteCode}
                  onChange={e => setInviteCode(e.target.value)}
                  placeholder="FBJJ-XXXX"
                  required
                  style={{ ...inputStyle, textTransform: 'uppercase', letterSpacing: '0.15em' }}
                  onFocus={e => (e.target.style.borderColor = C.red)}
                  onBlur={e => (e.target.style.borderColor = C.border)}
                />
                <p style={{ marginTop: 6, fontFamily: 'var(--f-mono)', fontSize: 10, color: C.muted }}>
                  Du hast einen Code vom Gym erhalten? Gib ihn hier ein.
                </p>
              </div>
              {errorMsg && <p style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#ef4444' }}>{errorMsg}</p>}
              <button
                type="submit"
                disabled={status === 'loading'}
                style={{ width: '100%', background: C.red, border: 'none', padding: '14px 0', fontFamily: 'var(--f-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em', color: '#fff', cursor: 'pointer', opacity: status === 'loading' ? 0.6 : 1, transition: 'opacity 0.15s' }}
              >
                {status === 'loading' ? 'Wird geprüft …' : 'Beitreten →'}
              </button>
            </form>
          )}

          {/* Login form */}
          {mode !== 'invite' && (
            <form onSubmit={mode === 'magic' ? handleMagicLink : handlePassword} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <label htmlFor={`${id}-email`} style={labelStyle}>E-Mail</label>
                <input
                  id={`${id}-email`}
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="deine@email.at"
                  required
                  style={inputStyle}
                  onFocus={e => (e.target.style.borderColor = C.red)}
                  onBlur={e => (e.target.style.borderColor = C.border)}
                />
              </div>

              {mode === 'password' && (
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                    <label htmlFor={`${id}-password`} style={{ ...labelStyle, marginBottom: 0 }}>Passwort</label>
                    <Link href="/reset-password" style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.12em', color: C.muted, textDecoration: 'underline' }}>
                      Vergessen?
                    </Link>
                  </div>
                  <input
                    id={`${id}-password`}
                    type="password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    style={inputStyle}
                    onFocus={e => (e.target.style.borderColor = C.red)}
                    onBlur={e => (e.target.style.borderColor = C.border)}
                  />
                </div>
              )}

              {errorMsg && <p style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#ef4444' }}>{errorMsg}</p>}

              <button
                type="submit"
                disabled={status === 'loading'}
                style={{ width: '100%', background: C.red, border: 'none', padding: '14px 0', fontFamily: 'var(--f-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em', color: '#fff', cursor: 'pointer', opacity: status === 'loading' ? 0.6 : 1, transition: 'opacity 0.15s' }}
              >
                {status === 'loading' ? 'Wird geladen …' : mode === 'magic' ? 'Magic Link senden →' : 'Einloggen →'}
              </button>
            </form>
          )}

          {/* Divider */}
          <div style={{ display: 'flex', justifyContent: 'center', margin: '28px 0 20px' }}>
            <div style={{ display: 'inline-block', border: `1px solid ${C.red}`, padding: '3px 10px', fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.18em', color: C.red }}>
              Noch kein Mitglied?
            </div>
          </div>

          {/* Registration cards */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <Link
              href="/trial"
              style={{ display: 'flex', flexDirection: 'column', gap: 8, border: `1px solid #333`, background: '#161616', padding: '16px 14px', textDecoration: 'none', transition: 'border-color 0.15s' }}
              onMouseEnter={e => ((e.currentTarget as HTMLElement).style.borderColor = '#555')}
              onMouseLeave={e => ((e.currentTarget as HTMLElement).style.borderColor = '#333')}
            >
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.15em', color: '#aaa' }}>Kostenlos testen</span>
              <span style={{ fontFamily: 'var(--f-display)', fontSize: 15, fontWeight: 900, textTransform: 'uppercase', color: '#fff', lineHeight: 1.1 }}>1 Woche<br />gratis</span>
              <span style={{ fontSize: 11, color: '#888', lineHeight: 1.5 }}>Unverbindliches Probetraining</span>
              <span style={{ marginTop: 4, fontFamily: 'var(--f-mono)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#aaa' }}>Starten →</span>
            </Link>
            <Link
              href="/anmelden"
              style={{ display: 'flex', flexDirection: 'column', gap: 8, border: `1px solid ${C.red}`, background: C.red, padding: '16px 14px', textDecoration: 'none', transition: 'opacity 0.15s' }}
              onMouseEnter={e => ((e.currentTarget as HTMLElement).style.opacity = '0.9')}
              onMouseLeave={e => ((e.currentTarget as HTMLElement).style.opacity = '1')}
            >
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.15em', color: 'rgba(255,255,255,0.7)' }}>Mitglied werden</span>
              <span style={{ fontFamily: 'var(--f-display)', fontSize: 15, fontWeight: 900, textTransform: 'uppercase', color: '#fff', lineHeight: 1.1 }}>Jetzt<br />anmelden</span>
              <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.75)', lineHeight: 1.5 }}>Abo & Community beitreten</span>
              <span style={{ marginTop: 4, fontFamily: 'var(--f-mono)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#fff' }}>Anmelden →</span>
            </Link>
          </div>

        </div>
      </div>
    </div>
  )
}
