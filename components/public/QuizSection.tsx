'use client'

import { useState } from 'react'
import Link from 'next/link'
import { SportQuiz } from './SportQuiz'
import { KnowledgeQuiz } from './KnowledgeQuiz'

const C = {
  crimson: '#dc2626',
  chalk: 'var(--pub-text)',
  muted: 'var(--pub-muted)',
  dim: 'var(--pub-dim2)',
  ink: 'var(--pub-bg)',
  border: 'var(--pub-border)',
}

type Mode = 'menu' | 'sport' | 'knowledge'

export function QuizSection() {
  const [mode, setMode] = useState<Mode>('menu')

  if (mode === 'sport') {
    return (
      <section style={{ background: C.ink, padding: '80px 0' }}>
        <div style={{ maxWidth: 720, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ width: 18, height: 2, background: C.crimson }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: C.muted, fontWeight: 600 }}>
              Sport-Finder
            </span>
          </div>
          <h2 style={{
            fontFamily: 'var(--f-display)', fontSize: 'clamp(32px, 5vw, 56px)',
            fontWeight: 900, color: C.chalk, textTransform: 'uppercase',
            letterSpacing: '-0.02em', lineHeight: 0.9, marginBottom: 40,
          }}>
            Welcher Sport passt zu dir?
          </h2>
          <SportQuiz onFinished={() => setMode('knowledge')} />
          <div style={{ marginTop: 24 }}>
            <button onClick={() => setMode('menu')} style={{
              background: 'transparent', border: 'none', cursor: 'pointer',
              fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '0.14em',
              textTransform: 'uppercase', color: C.dim,
            }}>
              ← Zurück
            </button>
          </div>
        </div>
      </section>
    )
  }

  if (mode === 'knowledge') {
    return (
      <section style={{ background: C.ink, padding: '80px 0' }}>
        <div style={{ maxWidth: 720, margin: '0 auto', padding: '0 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ width: 18, height: 2, background: C.crimson }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: C.muted, fontWeight: 600 }}>
              BJJ-Wissenstest
            </span>
          </div>
          <h2 style={{
            fontFamily: 'var(--f-display)', fontSize: 'clamp(28px, 4.5vw, 52px)',
            fontWeight: 900, color: C.chalk, textTransform: 'uppercase',
            letterSpacing: '-0.02em', lineHeight: 0.9, marginBottom: 40,
          }}>
            Finde heraus, wie gut dein Wissen ist.
          </h2>
          <KnowledgeQuiz />
          <div style={{ marginTop: 24 }}>
            <button onClick={() => setMode('menu')} style={{
              background: 'transparent', border: 'none', cursor: 'pointer',
              fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '0.14em',
              textTransform: 'uppercase', color: C.dim,
            }}>
              ← Zurück
            </button>
          </div>
        </div>
      </section>
    )
  }

  // Menu
  return (
    <section id="spiele" style={{ background: 'var(--pub-bg)', padding: '80px 0', borderTop: `1px solid ${C.border}` }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <span style={{ width: 18, height: 2, background: C.crimson }} />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: C.muted, fontWeight: 600 }}>
            Interaktiv · Entdecken
          </span>
        </div>
        <h2 style={{
          fontFamily: 'var(--f-display)', fontSize: 'clamp(32px, 5vw, 64px)',
          fontWeight: 900, color: C.chalk, textTransform: 'uppercase',
          letterSpacing: '-0.02em', lineHeight: 0.9, marginBottom: 48,
        }}>
          Finde deinen Weg.
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 2 }}>
          {/* Sport Finder */}
          <button
            onClick={() => setMode('sport')}
            style={{
              background: C.ink, border: `1px solid ${C.border}`,
              padding: '40px 32px', textAlign: 'left', cursor: 'pointer',
              transition: 'border-color 0.2s',
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = C.crimson)}
            onMouseLeave={e => (e.currentTarget.style.borderColor = C.border)}
          >
            <div style={{ fontSize: 40, marginBottom: 20 }}>🎯</div>
            <div style={{
              fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '0.18em',
              textTransform: 'uppercase', color: C.crimson, marginBottom: 12,
            }}>
              5 Fragen · Sport-Finder
            </div>
            <div style={{
              fontFamily: 'var(--f-display)', fontSize: 28, fontWeight: 900,
              color: C.chalk, textTransform: 'uppercase', letterSpacing: '-0.01em',
              lineHeight: 1, marginBottom: 16,
            }}>
              Welche Sportart passt zu dir?
            </div>
            <p style={{
              fontFamily: 'var(--f-serif)', fontSize: 13, color: C.muted,
              lineHeight: 1.5, fontStyle: 'italic', margin: '0 0 24px',
            }}>
              Beantworte 5 kurze Fragen und erhalte deine persönliche Empfehlung — Gi, No-Gi, Wrestling oder Kids.
            </p>
            <span style={{
              fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '0.14em', color: C.crimson,
            }}>
              Quiz starten →
            </span>
          </button>

          {/* BJJ Knowledge */}
          <button
            onClick={() => setMode('knowledge')}
            style={{
              background: C.ink, border: `1px solid ${C.border}`,
              padding: '40px 32px', textAlign: 'left', cursor: 'pointer',
              transition: 'border-color 0.2s',
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = C.crimson)}
            onMouseLeave={e => (e.currentTarget.style.borderColor = C.border)}
          >
            <div style={{ fontSize: 40, marginBottom: 20 }}>🧠</div>
            <div style={{
              fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '0.18em',
              textTransform: 'uppercase', color: C.crimson, marginBottom: 12,
            }}>
              10 Fragen · Wissenstest
            </div>
            <div style={{
              fontFamily: 'var(--f-display)', fontSize: 28, fontWeight: 900,
              color: C.chalk, textTransform: 'uppercase', letterSpacing: '-0.01em',
              lineHeight: 1, marginBottom: 16,
            }}>
              Wie gut ist dein BJJ-Wissen?
            </div>
            <p style={{
              fontFamily: 'var(--f-serif)', fontSize: 13, color: C.muted,
              lineHeight: 1.5, fontStyle: 'italic', margin: '0 0 24px',
            }}>
              Von Anfänger bis Fortgeschrittener — teste dein Wissen über BJJ, Techniken, Geschichte und Kultur.
            </p>
            <span style={{
              fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '0.14em', color: C.crimson,
            }}>
              Quiz starten →
            </span>
          </button>
        </div>

        <div style={{ textAlign: 'center', marginTop: 28 }}>
          <Link href="/quiz" style={{
            fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.18em',
            color: C.crimson, textDecoration: 'none',
          }}>
            Alle Spiele & Module →
          </Link>
        </div>
      </div>
    </section>
  )
}
