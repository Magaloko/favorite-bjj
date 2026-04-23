// app/login/page.tsx
'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { logPasswordLogin } from '@/app/actions/auth-events'

type Mode = 'magic' | 'password'

export default function LoginPage() {
  const [mode, setMode] = useState<Mode>('magic')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    setErrorMsg('')
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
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

  if (status === 'success' && mode === 'magic') {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a' }}>
        <div style={{ textAlign: 'center', padding: '40px' }}>
          <h2 style={{ fontFamily: 'var(--f-display)', fontSize: 32, fontWeight: 900, color: '#f5f5f0', textTransform: 'uppercase', marginBottom: 16 }}>
            Check deine E-Mail
          </h2>
          <p style={{ fontFamily: 'var(--f-mono)', fontSize: 13, color: '#9a9a96', letterSpacing: '0.05em' }}>
            Magic Link gesendet an{' '}
            <strong style={{ color: '#dc2626' }}>{email}</strong>
          </p>
        </div>
      </div>
    )
  }

  const inputStyle: React.CSSProperties = {
    width: '100%',
    border: '2px solid #0a0a0a',
    background: '#e8e4d9',
    padding: '12px 14px',
    fontFamily: 'var(--f-mono)',
    fontSize: 13,
    color: '#0a0a0a',
    outline: 'none',
    display: 'block',
    letterSpacing: '0.02em',
  }

  const labelStyle: React.CSSProperties = {
    display: 'block',
    fontFamily: 'var(--f-mono)',
    fontSize: 10,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.14em',
    color: '#6b6b68',
    marginBottom: 6,
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Left half — dark */}
      <div
        className="tatami-dark"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '48px 40px',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 24 }}>
          <Image
            src="/images/logo.jpg"
            alt="FAVORITE BJJ"
            width={72}
            height={72}
            style={{ objectFit: 'contain' }}
          />
          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                fontFamily: 'var(--f-display)',
                fontSize: 'clamp(28px, 4vw, 48px)',
                fontWeight: 900,
                color: '#f5f5f0',
                textTransform: 'uppercase',
                letterSpacing: '-0.02em',
                lineHeight: 0.9,
                marginBottom: 12,
              }}
            >
              FAVORITE
            </div>
            <div
              style={{
                fontFamily: 'var(--f-mono)',
                fontSize: 11,
                letterSpacing: '0.18em',
                color: '#dc2626',
                textTransform: 'uppercase',
                marginBottom: 20,
              }}
            >
              Brazilian Jiu-Jitsu · Wien
            </div>
            <div style={{ width: '100%', height: 1, background: '#dc2626', opacity: 0.6 }} />
          </div>
        </div>
      </div>

      {/* Right half — light */}
      <div
        style={{
          flex: 1,
          background: '#e8e4d9',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '48px 40px',
        }}
      >
        <div style={{ width: '100%', maxWidth: 380 }}>
          {/* Heading */}
          <h1
            style={{
              fontFamily: 'var(--f-display)',
              fontSize: 'clamp(32px, 4vw, 52px)',
              fontWeight: 900,
              color: '#0a0a0a',
              textTransform: 'uppercase',
              letterSpacing: '-0.02em',
              lineHeight: 0.9,
              marginBottom: 32,
            }}
          >
            Anmelden.
          </h1>

          {/* Mode toggle */}
          <div style={{ display: 'flex', border: '2px solid #0a0a0a', marginBottom: 28 }}>
            <button
              type="button"
              onClick={() => { setMode('magic'); setStatus('idle'); setErrorMsg('') }}
              style={{
                flex: 1,
                padding: '10px 0',
                fontFamily: 'var(--f-mono)',
                fontSize: 10,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.14em',
                cursor: 'pointer',
                border: 'none',
                background: mode === 'magic' ? '#0a0a0a' : 'transparent',
                color: mode === 'magic' ? '#f5f5f0' : '#6b6b68',
                transition: 'all 0.15s',
              }}
            >
              Magic Link
            </button>
            <button
              type="button"
              onClick={() => { setMode('password'); setStatus('idle'); setErrorMsg('') }}
              style={{
                flex: 1,
                padding: '10px 0',
                fontFamily: 'var(--f-mono)',
                fontSize: 10,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.14em',
                cursor: 'pointer',
                border: 'none',
                borderLeft: '2px solid #0a0a0a',
                background: mode === 'password' ? '#0a0a0a' : 'transparent',
                color: mode === 'password' ? '#f5f5f0' : '#6b6b68',
                transition: 'all 0.15s',
              }}
            >
              Passwort
            </button>
          </div>

          <form onSubmit={mode === 'magic' ? handleMagicLink : handlePassword} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div>
              <label htmlFor="email" style={labelStyle}>E-Mail</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                placeholder="deine@email.at"
                style={inputStyle}
                onFocus={e => { e.currentTarget.style.borderColor = '#dc2626' }}
                onBlur={e => { e.currentTarget.style.borderColor = '#0a0a0a' }}
              />
            </div>

            {mode === 'password' && (
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <label htmlFor="password" style={{ ...labelStyle, marginBottom: 0 }}>Passwort</label>
                  <Link
                    href="/reset-password"
                    style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#6b6b68', textDecoration: 'underline' }}
                  >
                    Vergessen?
                  </Link>
                </div>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  style={inputStyle}
                  onFocus={e => { e.currentTarget.style.borderColor = '#dc2626' }}
                  onBlur={e => { e.currentTarget.style.borderColor = '#0a0a0a' }}
                />
              </div>
            )}

            {errorMsg && (
              <p style={{ fontFamily: 'var(--f-mono)', fontSize: 12, color: '#dc2626' }}>{errorMsg}</p>
            )}

            <button
              type="submit"
              disabled={status === 'loading'}
              style={{
                width: '100%',
                background: '#dc2626',
                color: '#f5f5f0',
                border: 'none',
                padding: '16px 24px',
                fontFamily: 'var(--f-mono)',
                fontSize: 12,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.16em',
                cursor: status === 'loading' ? 'not-allowed' : 'pointer',
                opacity: status === 'loading' ? 0.7 : 1,
              }}
            >
              {status === 'loading' ? 'Wird geladen ...' : mode === 'magic' ? 'Link senden →' : 'Einloggen →'}
            </button>
          </form>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '28px 0' }}>
            <div style={{ flex: 1, height: 1, background: 'rgba(10,10,10,0.2)' }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#9a9a96' }}>
              Noch kein Mitglied?
            </span>
            <div style={{ flex: 1, height: 1, background: 'rgba(10,10,10,0.2)' }} />
          </div>

          {/* Registration options */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Link
              href="/trial"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                border: '2px solid rgba(10,10,10,0.2)',
                background: 'transparent',
                padding: '16px',
                textDecoration: 'none',
              }}
            >
              <p style={{ fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#0a0a0a' }}>
                1 Woche gratis
              </p>
              <p style={{ fontFamily: 'var(--f-serif)', fontSize: 12, color: '#6b6b68', lineHeight: 1.5 }}>
                Probetraining buchen
              </p>
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#dc2626', fontWeight: 700 }}>
                Jetzt starten →
              </span>
            </Link>
            <Link
              href="/anmelden"
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                border: '2px solid rgba(10,10,10,0.2)',
                background: 'transparent',
                padding: '16px',
                textDecoration: 'none',
              }}
            >
              <p style={{ fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#0a0a0a' }}>
                Mitglied werden
              </p>
              <p style={{ fontFamily: 'var(--f-serif)', fontSize: 12, color: '#6b6b68', lineHeight: 1.5 }}>
                Abo abschließen
              </p>
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#dc2626', fontWeight: 700 }}>
                Anmelden →
              </span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
