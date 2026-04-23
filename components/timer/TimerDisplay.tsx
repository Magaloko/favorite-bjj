'use client'

import { Square, SkipForward, Pause, Play } from 'lucide-react'

interface Props {
  phase: 'work' | 'rest'
  timeLeft: number
  currentRound: number
  totalRounds: number
  completedRounds: number
  exerciseName?: string
  paused: boolean
  onTogglePause: () => void
  onSkip: () => void
  onStop: () => void
}

function pad(n: number) {
  return n.toString().padStart(2, '0')
}

function formatTime(s: number) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return { m: pad(m), s: pad(sec) }
}

export function TimerDisplay({
  phase,
  timeLeft,
  currentRound,
  totalRounds,
  completedRounds,
  exerciseName,
  paused,
  onTogglePause,
  onSkip,
  onStop,
}: Props) {
  const isWork = phase === 'work'
  const { m, s } = formatTime(timeLeft)

  return (
    <div
      className="tatami-dark"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
      }}
    >
      {/* Top bar */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 32px',
        borderBottom: '1px solid rgba(245,245,240,0.08)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 900, color: '#f5f5f0', textTransform: 'uppercase' }}>
            AXIS
          </div>
          <div style={{ width: 1, height: 16, background: 'rgba(245,245,240,0.2)' }} />
          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#6b6b68', letterSpacing: '0.12em', textTransform: 'uppercase' }}>
            Mat Display · Tatami A
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            border: '1px solid #dc2626',
            padding: '4px 10px',
          }}>
            <div style={{ width: 6, height: 6, background: '#dc2626' }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#dc2626', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em' }}>
              LIVE
            </span>
          </div>
        </div>
      </div>

      {/* Phase + round info */}
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '24px 32px 0' }}>
        <div>
          <div style={{
            fontFamily: 'var(--f-display)',
            fontSize: 72,
            fontWeight: 900,
            color: '#dc2626',
            textTransform: 'uppercase',
            lineHeight: 0.85,
            letterSpacing: '-0.02em',
          }}>
            {isWork ? 'RUNDE' : 'PAUSE'}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{
            fontFamily: 'var(--f-mono)',
            fontSize: 9,
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            color: '#6b6b68',
            marginBottom: 4,
          }}>
            Gesamt · verstrichen
          </div>
          <div style={{
            fontFamily: 'var(--f-mono)',
            fontSize: 28,
            fontWeight: 700,
            color: '#9a9a96',
            letterSpacing: '-0.04em',
          }}>
            {pad(Math.floor(((totalRounds - 1) * 60) / 60))}:{pad(0)}
          </div>
        </div>
      </div>

      {/* Phase chip */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        marginTop: 16,
      }}>
        <div style={{
          border: '2px solid #dc2626',
          padding: '6px 20px',
          fontFamily: 'var(--f-mono)',
          fontSize: 10,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.18em',
          color: '#dc2626',
        }}>
          {isWork ? 'ROUND · WORK' : 'REST · PAUSE'}
        </div>
      </div>

      {/* Main countdown */}
      <div style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '0 32px',
      }}>
        <div style={{ fontFamily: 'var(--f-mono)', fontWeight: 700, lineHeight: 1 }}>
          <span style={{
            fontSize: 'clamp(140px, 25vw, 360px)',
            color: '#f5f5f0',
            letterSpacing: '-0.06em',
          }}>
            {m}
          </span>
          <span style={{
            fontSize: 'clamp(120px, 22vw, 300px)',
            color: '#dc2626',
            letterSpacing: '-0.06em',
            verticalAlign: '0.05em',
          }}>
            :
          </span>
          <span style={{
            fontSize: 'clamp(140px, 25vw, 360px)',
            color: '#f5f5f0',
            letterSpacing: '-0.06em',
          }}>
            {s}
          </span>
        </div>
      </div>

      {/* Round info + exercise name + round progress */}
      <div style={{ padding: '0 32px 16px' }}>
        {exerciseName && (
          <div style={{ textAlign: 'center', marginBottom: 16 }}>
            <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6b6b68', marginBottom: 4 }}>
              Übung
            </div>
            <div style={{ fontFamily: 'var(--f-display)', fontSize: 24, fontWeight: 900, color: '#f5f5f0', textTransform: 'uppercase' }}>
              {exerciseName}
            </div>
          </div>
        )}

        {/* Round / total score */}
        <div style={{ textAlign: 'center', marginBottom: 20 }}>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 20, fontWeight: 700, color: '#dc2626' }}>{currentRound}</span>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 14, color: '#6b6b68' }}> / {totalRounds}</span>
        </div>

        {/* Round progress bars */}
        <div style={{ display: 'flex', gap: 4, maxWidth: 400, margin: '0 auto' }}>
          {Array.from({ length: Math.min(totalRounds, 8) }).map((_, i) => {
            const isDone = i < completedRounds
            const isCurrent = i === completedRounds && isWork
            return (
              <div key={i} style={{ flex: 1, height: 12, position: 'relative', overflow: 'hidden' }}>
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: isDone
                    ? '#dc2626'
                    : isCurrent
                      ? 'rgba(220,38,38,0.4)'
                      : 'transparent',
                  border: isDone ? 'none' : '2px solid rgba(245,245,240,0.2)',
                  transition: 'all 0.3s',
                }} />
              </div>
            )
          })}
        </div>
      </div>

      {/* Controls */}
      <div style={{
        borderTop: '1px solid rgba(245,245,240,0.08)',
        padding: '20px 32px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
      }}>
        <button
          onClick={onStop}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            border: '1px solid rgba(245,245,240,0.2)',
            background: 'transparent',
            color: '#9a9a96',
            padding: '12px 20px',
            fontFamily: 'var(--f-mono)',
            fontSize: 11,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            cursor: 'pointer',
          }}
        >
          <Square size={12} />
          Stop
        </button>

        <button
          onClick={onTogglePause}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            border: paused ? 'none' : '1px solid rgba(245,245,240,0.2)',
            background: paused ? '#dc2626' : 'transparent',
            color: paused ? '#f5f5f0' : '#f5f5f0',
            padding: '14px 32px',
            fontFamily: 'var(--f-mono)',
            fontSize: 12,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.16em',
            cursor: 'pointer',
          }}
        >
          {paused ? <Play size={14} /> : <Pause size={14} />}
          {paused ? 'Weiter' : 'Pause'}
        </button>

        <button
          onClick={onSkip}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            border: '1px solid rgba(245,245,240,0.2)',
            background: 'transparent',
            color: '#9a9a96',
            padding: '12px 20px',
            fontFamily: 'var(--f-mono)',
            fontSize: 11,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            cursor: 'pointer',
          }}
        >
          <SkipForward size={12} />
          Skip
        </button>

        <button
          onClick={() => {/* +30 sec not implemented */}}
          style={{
            border: '1px solid #dc2626',
            background: 'transparent',
            color: '#dc2626',
            padding: '12px 20px',
            fontFamily: 'var(--f-mono)',
            fontSize: 11,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            cursor: 'pointer',
          }}
        >
          +30 Sek
        </button>
      </div>
    </div>
  )
}
