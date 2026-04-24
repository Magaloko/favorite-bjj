'use client'

import { useState } from 'react'
import { Zap } from 'lucide-react'

export interface TimerConfig {
  rounds: number
  roundDurationS: number
  restDurationS: number
  exerciseName: string
}

interface Preset {
  label: string
  rounds: number
  roundDurationS: number
  restDurationS: number
}

const PRESETS: Preset[] = [
  { label: 'Drilling 5×3', rounds: 5, roundDurationS: 180, restDurationS: 60 },
  { label: 'Sparring 6×5', rounds: 6, roundDurationS: 300, restDurationS: 60 },
  { label: 'No-Gi 3×7', rounds: 3, roundDurationS: 420, restDurationS: 90 },
  { label: 'HIIT 8×30s', rounds: 8, roundDurationS: 30, restDurationS: 30 },
]

function fmtSec(s: number): string {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return m > 0 ? `${m}:${sec.toString().padStart(2, '0')}` : `${sec}s`
}

interface Props {
  onStart: (config: TimerConfig) => void
}

const ctrlBtn: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  width: 36,
  height: 36,
  border: '1px solid rgba(245,245,240,0.2)',
  background: 'transparent',
  color: '#f5f5f0',
  fontFamily: 'var(--f-mono)',
  fontSize: 14,
  fontWeight: 700,
  cursor: 'pointer',
}

export function TimerConfigPanel({ onStart }: Props) {
  const [rounds, setRounds] = useState(5)
  const [roundMin, setRoundMin] = useState(3)
  const [roundSec, setRoundSec] = useState(0)
  const [restMin, setRestMin] = useState(1)
  const [restSec, setRestSec] = useState(0)
  const [exerciseName, setExerciseName] = useState('')

  function applyPreset(p: Preset) {
    setRounds(p.rounds)
    setRoundMin(Math.floor(p.roundDurationS / 60))
    setRoundSec(p.roundDurationS % 60)
    setRestMin(Math.floor(p.restDurationS / 60))
    setRestSec(p.restDurationS % 60)
  }

  function handleStart() {
    const roundDurationS = roundMin * 60 + roundSec
    const restDurationS = restMin * 60 + restSec
    if (roundDurationS < 5) return
    onStart({ rounds, roundDurationS, restDurationS, exerciseName })
  }

  const totalS = rounds * (roundMin * 60 + roundSec) + Math.max(0, rounds - 1) * (restMin * 60 + restSec)
  const roundDurationS = roundMin * 60 + roundSec

  return (
    <div
      className="tatami-dark"
      style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px' }}
    >
      <div style={{ width: '100%', maxWidth: 520 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ width: 18, height: 2, background: '#dc2626' }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#9a9a96', fontWeight: 600 }}>
              Trainingstimer · Setup
            </span>
          </div>
          <h1 style={{
            fontFamily: 'var(--f-display)',
            fontSize: 56,
            fontWeight: 900,
            color: '#f5f5f0',
            textTransform: 'uppercase',
            letterSpacing: '-0.02em',
            lineHeight: 0.9,
          }}>
            BJJ Timer
          </h1>
        </div>

        {/* Presets */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#6b6b68', marginBottom: 12 }}>
            Voreinstellungen
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
            {PRESETS.map(p => (
              <button
                key={p.label}
                onClick={() => applyPreset(p)}
                style={{
                  border: '1px solid rgba(245,245,240,0.15)',
                  background: 'transparent',
                  color: '#f5f5f0',
                  padding: '10px 14px',
                  fontFamily: 'var(--f-mono)',
                  fontSize: 11,
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.1em',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Rounds */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#6b6b68', marginBottom: 12 }}>
            Runden
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button style={ctrlBtn} onClick={() => setRounds(r => Math.max(1, r - 1))}>−</button>
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 40, fontWeight: 700, color: '#f5f5f0', letterSpacing: '-0.04em', minWidth: 60, textAlign: 'center' }}>{rounds}</span>
            <button style={ctrlBtn} onClick={() => setRounds(r => Math.min(30, r + 1))}>+</button>
          </div>
        </div>

        {/* Round duration + Rest duration — side by side */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1px 1fr', gap: 0, marginBottom: 28 }}>
          {/* Rundendauer */}
          <div style={{ paddingRight: 20 }}>
            <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#6b6b68', marginBottom: 12 }}>
              Rundendauer
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <button style={ctrlBtn} onClick={() => setRoundMin(m => Math.min(59, m + 1))}>▲</button>
                <span style={{ fontFamily: 'var(--f-mono)', fontSize: 32, fontWeight: 700, color: '#f5f5f0', letterSpacing: '-0.04em' }}>{roundMin.toString().padStart(2, '0')}</span>
                <button style={ctrlBtn} onClick={() => setRoundMin(m => Math.max(0, m - 1))}>▼</button>
                <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#6b6b68' }}>MIN</span>
              </div>
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 32, fontWeight: 700, color: '#6b6b68' }}>:</span>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <button style={ctrlBtn} onClick={() => setRoundSec(s => Math.min(59, s + 5))}>▲</button>
                <span style={{ fontFamily: 'var(--f-mono)', fontSize: 32, fontWeight: 700, color: '#f5f5f0', letterSpacing: '-0.04em' }}>{roundSec.toString().padStart(2, '0')}</span>
                <button style={ctrlBtn} onClick={() => setRoundSec(s => Math.max(0, s - 5))}>▼</button>
                <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#6b6b68' }}>SEK</span>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div style={{ background: 'rgba(245,245,240,0.08)' }} />

          {/* Pause */}
          <div style={{ paddingLeft: 20 }}>
            <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#6b6b68', marginBottom: 12 }}>
              Pause
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <button style={ctrlBtn} onClick={() => setRestMin(m => Math.min(10, m + 1))}>▲</button>
                <span style={{ fontFamily: 'var(--f-mono)', fontSize: 32, fontWeight: 700, color: '#f5f5f0', letterSpacing: '-0.04em' }}>{restMin.toString().padStart(2, '0')}</span>
                <button style={ctrlBtn} onClick={() => setRestMin(m => Math.max(0, m - 1))}>▼</button>
                <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#6b6b68' }}>MIN</span>
              </div>
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 32, fontWeight: 700, color: '#6b6b68' }}>:</span>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                <button style={ctrlBtn} onClick={() => setRestSec(s => Math.min(59, s + 5))}>▲</button>
                <span style={{ fontFamily: 'var(--f-mono)', fontSize: 32, fontWeight: 700, color: '#f5f5f0', letterSpacing: '-0.04em' }}>{restSec.toString().padStart(2, '0')}</span>
                <button style={ctrlBtn} onClick={() => setRestSec(s => Math.max(0, s - 5))}>▼</button>
                <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#6b6b68' }}>SEK</span>
              </div>
            </div>
          </div>
        </div>

        {/* Exercise name */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#6b6b68', marginBottom: 12 }}>
            Übung (optional)
          </div>
          <input
            type="text"
            value={exerciseName}
            onChange={e => setExerciseName(e.target.value)}
            placeholder="z. B. Armbar-Drilling, Sparring…"
            style={{
              width: '100%',
              border: '1px solid rgba(245,245,240,0.2)',
              background: 'rgba(245,245,240,0.04)',
              color: '#f5f5f0',
              padding: '12px 14px',
              fontFamily: 'var(--f-mono)',
              fontSize: 13,
              outline: 'none',
            }}
          />
        </div>

        {/* Summary */}
        <div style={{ textAlign: 'center', marginBottom: 20, fontFamily: 'var(--f-mono)', fontSize: 11, color: '#6b6b68' }}>
          {rounds} × {fmtSec(roundDurationS)} Runde
          {restMin * 60 + restSec > 0 ? ` + ${fmtSec(restMin * 60 + restSec)} Pause` : ''}
          {' · '}Gesamt ca.{' '}
          <span style={{ color: '#f5f5f0', fontWeight: 700 }}>{fmtSec(totalS)}</span>
        </div>

        <button
          onClick={handleStart}
          disabled={roundDurationS < 5}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            width: '100%',
            background: '#dc2626',
            color: '#f5f5f0',
            border: 'none',
            padding: '20px 24px',
            fontFamily: 'var(--f-mono)',
            fontSize: 13,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.18em',
            cursor: roundDurationS < 5 ? 'not-allowed' : 'pointer',
            opacity: roundDurationS < 5 ? 0.4 : 1,
          }}
        >
          <Zap size={16} />
          Timer starten
        </button>
      </div>
    </div>
  )
}
