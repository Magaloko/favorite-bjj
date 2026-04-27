'use client'

import { useState } from 'react'
import Link from 'next/link'
import { BJJ_KNOWLEDGE_QUESTIONS } from '@/lib/quiz-data'

const C = {
  crimson: '#dc2626',
  chalk: 'var(--pub-text)',
  muted: 'var(--pub-muted)',
  dim: 'var(--pub-dim2)',
  ink: 'var(--pub-bg)',
  card: 'var(--pub-surface)',
  border: 'var(--pub-border-md)',
  green: '#16a34a',
}

function scoreLabel(score: number, total: number): { title: string; desc: string; emoji: string } {
  const pct = score / total
  if (pct === 1) return { title: 'Meister der Matte', desc: 'Perfektes Ergebnis. Du weißt wirklich was du tust.', emoji: '🏆' }
  if (pct >= 0.8) return { title: 'Fortgeschrittener', desc: 'Starkes Wissen. Noch ein paar Details und du bist bereit für den schwarzen Gürtel.', emoji: '🥋' }
  if (pct >= 0.5) return { title: 'Auf dem Weg', desc: 'Gutes Fundament. Komm auf die Matte, der Rest kommt mit der Zeit.', emoji: '📈' }
  return { title: 'Anfänger', desc: 'Keine Sorge — jeder Meister hat mal als Anfänger begonnen. Komm einfach vorbei.', emoji: '🌱' }
}

export function KnowledgeQuiz() {
  const questions = BJJ_KNOWLEDGE_QUESTIONS
  const [step, setStep] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)

  const current = questions[step]
  const total = questions.length

  function pick(idx: number) {
    if (revealed) return
    setSelected(idx)
  }

  function confirm() {
    if (selected === null) return
    if (!revealed) {
      setRevealed(true)
      if (selected === current.correct) setScore(s => s + 1)
      return
    }
    // go next
    if (step + 1 >= total) {
      setDone(true)
    } else {
      setStep(s => s + 1)
      setSelected(null)
      setRevealed(false)
    }
  }

  function restart() {
    setStep(0)
    setSelected(null)
    setRevealed(false)
    setScore(0)
    setDone(false)
  }

  if (done) {
    const { title, desc, emoji } = scoreLabel(score, total)
    return (
      <div style={{ textAlign: 'center', padding: '32px 0' }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>{emoji}</div>
        <div style={{
          fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.2em',
          textTransform: 'uppercase', color: C.crimson, marginBottom: 12,
        }}>
          Dein Ergebnis
        </div>
        <div style={{
          fontFamily: 'var(--f-display)', fontSize: 'clamp(24px, 4vw, 42px)',
          fontWeight: 900, color: C.chalk, textTransform: 'uppercase',
          letterSpacing: '-0.02em', marginBottom: 8,
        }}>
          {title}
        </div>
        <div style={{
          fontFamily: 'var(--f-mono)', fontSize: 18, fontWeight: 700,
          color: C.crimson, marginBottom: 16,
        }}>
          {score} / {total}
        </div>
        <p style={{
          fontFamily: 'var(--f-serif)', fontSize: 15, color: C.muted,
          lineHeight: 1.65, fontStyle: 'italic', maxWidth: 440, margin: '0 auto 32px',
        }}>
          {desc}
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link href="/trial" style={{
            display: 'inline-block', background: C.crimson, color: C.chalk,
            padding: '14px 28px', fontFamily: 'var(--f-mono)', fontSize: 11,
            fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.18em',
            textDecoration: 'none',
          }}>
            1 Woche gratis testen →
          </Link>
          <button onClick={restart} style={{
            background: 'transparent', color: C.muted, border: `1px solid ${C.border}`,
            padding: '14px 28px', fontFamily: 'var(--f-mono)', fontSize: 11,
            fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.18em',
            cursor: 'pointer',
          }}>
            Nochmal
          </button>
        </div>
      </div>
    )
  }

  return (
    <div>
      {/* Progress */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '0.14em', color: C.dim, textTransform: 'uppercase' }}>
            Frage {step + 1} von {total}
          </span>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '0.14em', color: C.crimson }}>
            Punkte: {score}
          </span>
        </div>
        <div style={{ height: 2, background: C.border }}>
          <div style={{
            height: '100%', width: `${((step) / total) * 100}%`,
            background: C.crimson, transition: 'width 0.4s ease',
          }} />
        </div>
      </div>

      {/* Question */}
      <div style={{
        fontFamily: 'var(--f-display)', fontSize: 'clamp(18px, 3vw, 28px)',
        fontWeight: 900, color: C.chalk, textTransform: 'uppercase',
        letterSpacing: '-0.01em', lineHeight: 1.15, marginBottom: 28,
      }}>
        {current.question}
      </div>

      {/* Options */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 24 }}>
        {current.options.map((opt, idx) => {
          let bg = C.card
          let border = C.border
          let color = C.muted

          if (revealed) {
            if (idx === current.correct) {
              bg = 'rgba(22,163,74,0.12)'; border = C.green; color = C.chalk
            } else if (idx === selected && selected !== current.correct) {
              bg = 'var(--pub-crimson-tint-md)'; border = C.crimson; color = C.chalk
            }
          } else if (selected === idx) {
            bg = 'var(--pub-crimson-tint-md)'; border = C.crimson; color = C.chalk
          }

          return (
            <button
              key={idx}
              onClick={() => pick(idx)}
              style={{
                background: bg, border: `1px solid ${border}`,
                padding: '14px 18px', textAlign: 'left',
                cursor: revealed ? 'default' : 'pointer',
                display: 'flex', alignItems: 'center', gap: 12,
                transition: 'all 0.15s',
              }}
            >
              <span style={{
                width: 22, height: 22, flexShrink: 0,
                border: `1px solid ${border}`, display: 'flex',
                alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--f-mono)', fontSize: 9, color: C.chalk, fontWeight: 700,
                background: (selected === idx || (revealed && idx === current.correct)) ? border : 'transparent',
              }}>
                {revealed && idx === current.correct ? '✓' : revealed && idx === selected && selected !== current.correct ? '✗' : String.fromCharCode(65 + idx)}
              </span>
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 12, color, letterSpacing: '0.04em', lineHeight: 1.4 }}>
                {opt}
              </span>
            </button>
          )
        })}
      </div>

      {/* Explanation (shown after reveal) */}
      {revealed && (
        <div style={{
          background: 'var(--pub-card-hover)',
          border: `1px solid ${C.border}`,
          padding: '14px 18px',
          marginBottom: 24,
        }}>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.crimson, display: 'block', marginBottom: 6 }}>
            Erklärung
          </span>
          <p style={{ fontFamily: 'var(--f-serif)', fontSize: 13, color: C.muted, lineHeight: 1.6, fontStyle: 'italic', margin: 0 }}>
            {current.explanation}
          </p>
        </div>
      )}

      {/* Action button */}
      <button
        onClick={confirm}
        disabled={selected === null}
        style={{
          background: selected !== null ? C.crimson : 'transparent',
          color: selected !== null ? C.chalk : C.dim,
          border: `1px solid ${selected !== null ? C.crimson : C.border}`,
          padding: '14px 32px', fontFamily: 'var(--f-mono)', fontSize: 11,
          fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.18em',
          cursor: selected !== null ? 'pointer' : 'not-allowed',
          transition: 'all 0.2s',
          opacity: selected !== null ? 1 : 0.4,
        }}
      >
        {!revealed ? 'Antwort prüfen' : step + 1 >= total ? 'Ergebnis anzeigen →' : 'Nächste Frage →'}
      </button>
    </div>
  )
}
