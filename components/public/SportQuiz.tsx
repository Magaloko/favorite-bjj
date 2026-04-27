'use client'

import { useState } from 'react'
import Link from 'next/link'
import { SPORT_QUIZ_QUESTIONS, calcSportResult, type SportResult } from '@/lib/quiz-data'

const C = {
  crimson: '#dc2626',
  chalk: 'var(--pub-text)',
  muted: 'var(--pub-muted)',
  dim: 'var(--pub-dim2)',
  ink: 'var(--pub-bg)',
  card: 'var(--pub-surface)',
  border: 'var(--pub-border-md)',
}

interface Props {
  onFinished?: () => void
}

export function SportQuiz({ onFinished }: Props) {
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<string[]>([])
  const [selected, setSelected] = useState<string | null>(null)
  const [result, setResult] = useState<SportResult | null>(null)

  const total = SPORT_QUIZ_QUESTIONS.length
  const current = SPORT_QUIZ_QUESTIONS[step]

  function choose(value: string) {
    setSelected(value)
  }

  function next() {
    if (!selected) return
    const newAnswers = [...answers, selected]

    if (step + 1 >= total) {
      setResult(calcSportResult(newAnswers))
    } else {
      setAnswers(newAnswers)
      setStep(step + 1)
      setSelected(null)
    }
  }

  function restart() {
    setStep(0)
    setAnswers([])
    setSelected(null)
    setResult(null)
  }

  if (result) {
    return (
      <div style={{ textAlign: 'center', padding: '32px 0' }}>
        <div style={{ fontSize: 64, marginBottom: 16 }}>{result.emoji}</div>
        <div style={{
          fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.2em',
          textTransform: 'uppercase', color: result.color, marginBottom: 12,
        }}>
          Deine Empfehlung
        </div>
        <div style={{
          fontFamily: 'var(--f-display)', fontSize: 'clamp(28px, 5vw, 48px)',
          fontWeight: 900, color: C.chalk, textTransform: 'uppercase',
          letterSpacing: '-0.02em', marginBottom: 20,
        }}>
          {result.sport}
        </div>
        <p style={{
          fontFamily: 'var(--f-serif)', fontSize: 16, color: C.muted,
          lineHeight: 1.65, fontStyle: 'italic', maxWidth: 480, margin: '0 auto 32px',
        }}>
          {result.description}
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
          {onFinished && (
            <button onClick={onFinished} style={{
              background: 'transparent', color: result.color, border: `1px solid ${result.color}33`,
              padding: '14px 28px', fontFamily: 'var(--f-mono)', fontSize: 11,
              fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.18em',
              cursor: 'pointer',
            }}>
              BJJ-Wissen testen →
            </button>
          )}
        </div>
      </div>
    )
  }

  return (
    <div>
      {/* Progress bar */}
      <div style={{ marginBottom: 32 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '0.14em', color: C.dim, textTransform: 'uppercase' }}>
            Frage {step + 1} von {total}
          </span>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '0.14em', color: C.crimson }}>
            {Math.round(((step) / total) * 100)}%
          </span>
        </div>
        <div style={{ height: 2, background: C.border }}>
          <div style={{
            height: '100%',
            width: `${(step / total) * 100}%`,
            background: C.crimson,
            transition: 'width 0.4s ease',
          }} />
        </div>
      </div>

      {/* Question */}
      <div style={{
        fontFamily: 'var(--f-display)', fontSize: 'clamp(20px, 3.5vw, 32px)',
        fontWeight: 900, color: C.chalk, textTransform: 'uppercase',
        letterSpacing: '-0.01em', lineHeight: 1.1, marginBottom: 28,
      }}>
        {current.question}
      </div>

      {/* Options */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 28 }}>
        {current.options.map(opt => {
          const isSelected = selected === opt.value
          return (
            <button
              key={opt.id}
              onClick={() => choose(opt.value)}
              style={{
                background: isSelected ? 'var(--pub-crimson-tint-md)' : C.card,
                border: `1px solid ${isSelected ? C.crimson : C.border}`,
                padding: '16px 18px',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.15s',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <span style={{
                width: 20, height: 20, flexShrink: 0,
                border: `1px solid ${isSelected ? C.crimson : C.border}`,
                background: isSelected ? C.crimson : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--f-mono)', fontSize: 8, color: C.chalk,
                fontWeight: 700,
              }}>
                {isSelected ? '✓' : opt.id.toUpperCase()}
              </span>
              <span style={{
                fontFamily: 'var(--f-mono)', fontSize: 12,
                color: isSelected ? C.chalk : C.muted,
                letterSpacing: '0.04em', lineHeight: 1.4,
                fontWeight: isSelected ? 700 : 400,
              }}>
                {opt.label}
              </span>
            </button>
          )
        })}
      </div>

      {/* Next button */}
      <button
        onClick={next}
        disabled={!selected}
        style={{
          background: selected ? C.crimson : 'transparent',
          color: selected ? C.chalk : C.dim,
          border: `1px solid ${selected ? C.crimson : C.border}`,
          padding: '14px 32px',
          fontFamily: 'var(--f-mono)', fontSize: 11,
          fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.18em',
          cursor: selected ? 'pointer' : 'not-allowed',
          transition: 'all 0.2s',
          opacity: selected ? 1 : 0.4,
        }}
      >
        {step + 1 >= total ? 'Ergebnis anzeigen →' : 'Weiter →'}
      </button>
    </div>
  )
}
