'use client'

import { useState, useTransition, useRef } from 'react'
import { Star, RotateCcw, Camera } from 'lucide-react'
import { saveTimerFeedback, uploadSessionPhoto } from '@/app/actions/timer'
import type { TimerConfig } from './TimerConfig'

interface Props {
  config: TimerConfig
  completedRounds: number
  durationS: number
  sessionId?: string
  onReset: () => void
}

function fmtDuration(s: number) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  if (m === 0) return `${sec}s`
  if (sec === 0) return `${m}min`
  return `${m}:${sec.toString().padStart(2, '0')}min`
}

export function TimerSummary({ config, completedRounds, durationS, sessionId, onReset }: Props) {
  const [rating, setRating] = useState(0)
  const [note, setNote] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [hovered, setHovered] = useState(0)
  const [photoPreview, setPhotoPreview] = useState<string | null>(null)
  const [photoUrl, setPhotoUrl] = useState<string | null>(null)
  const [photoUploading, setPhotoUploading] = useState(false)
  const [photoError, setPhotoError] = useState<string | null>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)

  const completed = completedRounds >= config.rounds
  const workDoneS = completedRounds * config.roundDurationS
  const restDoneS = Math.max(0, completedRounds - 1) * config.restDurationS
  const completionPct = Math.round((completedRounds / config.rounds) * 100)

  async function handlePhotoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file || !sessionId) return
    setPhotoError(null)
    setPhotoPreview(URL.createObjectURL(file))
    setPhotoUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('sessionId', sessionId)
    const result = await uploadSessionPhoto(fd)
    setPhotoUploading(false)
    if (result.error) {
      setPhotoError(result.error)
    } else if (result.url) {
      setPhotoUrl(result.url)
    }
  }

  function handleSubmitFeedback() {
    if (!sessionId || rating === 0) return
    startTransition(async () => {
      await saveTimerFeedback(sessionId, rating, note)
      setSubmitted(true)
    })
  }

  return (
    <div
      className="tatami-dark"
      style={{ minHeight: '100vh', padding: '48px 32px' }}
    >
      <div style={{ maxWidth: 900, margin: '0 auto' }}>
        {/* Header row */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 48 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <span style={{ width: 18, height: 2, background: '#dc2626' }} />
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#9a9a96', fontWeight: 600 }}>
                Session · {completed ? 'Abgeschlossen' : 'Vorzeitig beendet'}
              </span>
            </div>
            <h1 style={{
              fontFamily: 'var(--f-display)',
              fontSize: 'clamp(40px, 6vw, 72px)',
              fontWeight: 900,
              color: '#f5f5f0',
              textTransform: 'uppercase',
              letterSpacing: '-0.02em',
              lineHeight: 0.85,
            }}>
              {config.exerciseName || 'Session'}{' '}
              <span style={{ color: '#dc2626' }}>
                {completed ? 'abgeschlossen.' : 'beendet.'}
              </span>
            </h1>
          </div>
        </div>

        {/* Stats strip */}
        <div className="grid grid-cols-2 sm:grid-cols-5" style={{
          gap: 1,
          background: 'rgba(245,245,240,0.06)',
          marginBottom: 40,
        }}>
          {[
            { label: 'Gesamtzeit', value: fmtDuration(durationS) },
            { label: 'Runden', value: `${completedRounds}/${config.rounds}` },
            { label: 'Work Time', value: fmtDuration(workDoneS) },
            { label: 'Rest Time', value: fmtDuration(restDoneS) },
            { label: 'Completion', value: `${completionPct}%`, accent: true },
          ].map(stat => (
            <div key={stat.label} style={{ background: '#0a0a0a', padding: '20px 16px', textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6b6b68', marginBottom: 6 }}>
                {stat.label}
              </div>
              <div style={{
                fontFamily: 'var(--f-mono)',
                fontSize: 24,
                fontWeight: 700,
                color: (stat as Record<string, unknown>).accent ? '#dc2626' : '#f5f5f0',
                letterSpacing: '-0.03em',
              }}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Round breakdown table */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <span style={{ width: 18, height: 2, background: '#dc2626' }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#9a9a96', fontWeight: 600 }}>
              Rundendetails
            </span>
          </div>
          <div style={{ border: '1px solid rgba(245,245,240,0.08)' }}>
            {/* Header */}
            <div style={{ display: 'grid', gridTemplateColumns: '40px 1fr 100px 100px 120px', padding: '10px 16px', borderBottom: '1px solid rgba(245,245,240,0.08)' }}>
              {['#', 'Drill', 'Work', 'Rest', 'Intensität'].map(h => (
                <div key={h} style={{ fontFamily: 'var(--f-mono)', fontSize: 8, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6b6b68' }}>{h}</div>
              ))}
            </div>
            {Array.from({ length: config.rounds }).map((_, i) => {
              const done = i < completedRounds
              return (
                <div
                  key={i}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '40px 1fr 100px 100px 120px',
                    padding: '12px 16px',
                    borderBottom: '1px solid rgba(245,245,240,0.04)',
                    background: done ? 'rgba(220,38,38,0.03)' : 'transparent',
                    borderLeft: done ? '3px solid #dc2626' : '3px solid transparent',
                    alignItems: 'center',
                  }}
                >
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#6b6b68' }}>{i + 1}</div>
                  <div style={{ fontFamily: 'var(--f-display)', fontSize: 14, fontWeight: 900, color: done ? '#f5f5f0' : '#6b6b68', textTransform: 'uppercase' }}>
                    {config.exerciseName || 'Runde'}
                  </div>
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: done ? '#f5f5f0' : '#6b6b68' }}>
                    {done ? fmtDuration(config.roundDurationS) : '—'}
                  </div>
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: done ? '#9a9a96' : '#6b6b68' }}>
                    {done && config.restDurationS > 0 ? fmtDuration(config.restDurationS) : '—'}
                  </div>
                  {/* Intensity */}
                  <div style={{ display: 'flex', gap: 3 }}>
                    {[1, 2, 3, 4, 5].map(s => (
                      <div key={s} style={{ width: 10, height: 10, background: done && s <= 3 ? '#dc2626' : 'rgba(245,245,240,0.1)' }} />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Feedback */}
        {sessionId && !submitted && (
          <div style={{ border: '1px solid rgba(245,245,240,0.08)', padding: '24px', marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <span style={{ width: 18, height: 2, background: '#dc2626' }} />
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#9a9a96', fontWeight: 600 }}>
                Feedback
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  onClick={() => setRating(n)}
                  onMouseEnter={() => setHovered(n)}
                  onMouseLeave={() => setHovered(0)}
                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 4 }}
                >
                  <Star
                    size={28}
                    style={{
                      color: n <= (hovered || rating) ? '#f59e0b' : 'rgba(245,245,240,0.2)',
                      fill: n <= (hovered || rating) ? '#f59e0b' : 'transparent',
                    }}
                  />
                </button>
              ))}
            </div>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Notizen zur Session… (optional)"
              rows={2}
              style={{
                width: '100%',
                resize: 'none',
                border: '1px solid rgba(245,245,240,0.15)',
                background: 'rgba(245,245,240,0.04)',
                color: '#f5f5f0',
                padding: '10px 12px',
                fontFamily: 'var(--f-mono)',
                fontSize: 12,
                outline: 'none',
              }}
            />
            <button
              onClick={handleSubmitFeedback}
              disabled={rating === 0 || isPending}
              style={{
                marginTop: 8,
                width: '100%',
                border: '1px solid rgba(245,245,240,0.2)',
                background: 'transparent',
                color: '#9a9a96',
                padding: '10px 0',
                fontFamily: 'var(--f-mono)',
                fontSize: 10,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.14em',
                cursor: rating === 0 ? 'not-allowed' : 'pointer',
                opacity: rating === 0 || isPending ? 0.4 : 1,
              }}
            >
              {isPending ? 'Speichern…' : 'Feedback speichern'}
            </button>
          </div>
        )}

        {submitted && (
          <div style={{ textAlign: 'center', marginBottom: 32, fontFamily: 'var(--f-mono)', fontSize: 11, color: '#dc2626', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em' }}>
            Feedback gespeichert ✓
          </div>
        )}

        {/* Photo — Sparring Protocol */}
        {sessionId && (
          <div style={{ border: '1px solid rgba(245,245,240,0.08)', padding: '24px', marginBottom: 32 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <span style={{ width: 18, height: 2, background: '#dc2626' }} />
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#9a9a96', fontWeight: 600 }}>
                Sparring Protokoll — Foto
              </span>
            </div>

            {photoPreview ? (
              <div>
                <div style={{ position: 'relative' }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photoPreview}
                    alt="Sparring Foto"
                    style={{ width: '100%', maxHeight: 320, objectFit: 'cover', display: 'block' }}
                  />
                  {photoUploading && (
                    <div style={{
                      position: 'absolute', inset: 0, background: 'rgba(10,10,10,0.7)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'var(--f-mono)', fontSize: 11, color: '#f5f5f0',
                      textTransform: 'uppercase', letterSpacing: '0.14em',
                    }}>
                      Hochladen…
                    </div>
                  )}
                </div>
                {photoUrl && (
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#dc2626', marginTop: 8, textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 700 }}>
                    Foto gespeichert ✓
                  </div>
                )}
                {photoError && (
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#dc2626', marginTop: 8 }}>{photoError}</div>
                )}
                <button
                  onClick={() => { setPhotoPreview(null); setPhotoUrl(null); setPhotoError(null); if (photoInputRef.current) photoInputRef.current.value = '' }}
                  style={{ marginTop: 10, background: 'transparent', border: '1px solid rgba(245,245,240,0.15)', color: '#9a9a96', padding: '8px 16px', fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.12em', cursor: 'pointer', fontWeight: 700 }}
                >
                  Anderes Foto
                </button>
              </div>
            ) : (
              <label style={{ display: 'block', cursor: 'pointer' }}>
                <input ref={photoInputRef} type="file" accept="image/*" capture="environment" onChange={handlePhotoChange} style={{ display: 'none' }} />
                <div style={{
                  border: '1px dashed rgba(245,245,240,0.2)',
                  padding: '32px 24px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                }}>
                  <Camera size={20} style={{ color: '#6b6b68' }} />
                  <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#6b6b68', textTransform: 'uppercase', letterSpacing: '0.14em' }}>
                    Foto hinzufügen
                  </span>
                </div>
              </label>
            )}
          </div>
        )}

        {/* Reset button */}
        <button
          onClick={onReset}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            width: '100%',
            background: '#dc2626',
            color: '#f5f5f0',
            border: 'none',
            padding: '18px 24px',
            fontFamily: 'var(--f-mono)',
            fontSize: 12,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.18em',
            cursor: 'pointer',
          }}
        >
          <RotateCcw size={16} />
          Neuer Timer
        </button>
      </div>
    </div>
  )
}
