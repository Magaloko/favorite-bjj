'use client'

import { BeltBar } from '@/components/design/BeltBar'

const PROGRAMS = [
  {
    num: '01',
    name: 'Gi',
    subtitle: 'Traditionelles BJJ mit Kimono',
    sessions: 14,
    belt: 'white' as const,
  },
  {
    num: '02',
    name: 'No-Gi',
    subtitle: 'Grappling ohne Gi — schneller, explosiver',
    sessions: 10,
    belt: 'blue' as const,
  },
  {
    num: '03',
    name: 'Wrestling',
    subtitle: 'Takedowns & Kontrolle auf den Beinen',
    sessions: 6,
    belt: 'purple' as const,
  },
  {
    num: '04',
    name: 'Kids',
    subtitle: 'BJJ für Kinder von 5–14 Jahren',
    sessions: 4,
    belt: 'brown' as const,
  },
]

export function ProgramsGrid() {
  return (
    <section id="programme" style={{ background: 'var(--pub-bg)', padding: '80px 0' }}>
      {/* Section header */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px 48px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <span style={{ width: 18, height: 2, background: '#dc2626' }} />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'var(--pub-text)', fontWeight: 600 }}>
            Programme · Was wir trainieren
          </span>
        </div>
        <h2 style={{
          fontFamily: 'var(--f-display)',
          fontSize: 'clamp(36px, 5vw, 64px)',
          fontWeight: 900,
          color: 'var(--pub-text)',
          textTransform: 'uppercase',
          letterSpacing: '-0.02em',
          lineHeight: 0.9,
        }}>
          Unsere BJJ-Programme: Gi, No-Gi, Wrestling, Kids
        </h2>
      </div>

      {/* Responsive grid: 1 col mobile → 2 col tablet → 4 col desktop */}
      <div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
        style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px', gap: 2 }}
      >
        {PROGRAMS.map(prog => (
          <div
            key={prog.num}
            style={{
              background: 'var(--pub-bg)',
              border: '1px solid var(--pub-border-md)',
              padding: '36px 28px 28px',
              position: 'relative',
            }}
          >
            {/* Triangle corner mark */}
            <div style={{
              position: 'absolute',
              top: 16,
              right: 16,
              color: '#dc2626',
              fontSize: 14,
              lineHeight: 1,
            }}>
              ▷
            </div>

            {/* Number */}
            <div style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 10,
              color: 'var(--pub-dim2)',
              letterSpacing: '0.14em',
              marginBottom: 16,
            }}>
              {prog.num}
            </div>

            {/* Giant class name */}
            <div style={{
              fontFamily: 'var(--f-display)',
              fontSize: 'clamp(48px, 8vw, 72px)',
              fontWeight: 900,
              color: 'var(--pub-text)',
              textTransform: 'uppercase',
              letterSpacing: '-0.02em',
              lineHeight: 0.85,
              marginBottom: 16,
            }}>
              {prog.name}
            </div>

            {/* Belt bar */}
            <div style={{ marginBottom: 16 }}>
              <BeltBar belt={prog.belt} height={12} stripes={0} />
            </div>

            {/* Subtitle */}
            <p style={{
              fontFamily: 'var(--f-serif)',
              fontSize: 13,
              color: 'var(--pub-muted)',
              lineHeight: 1.5,
              fontStyle: 'italic',
              marginBottom: 24,
            }}>
              {prog.subtitle}
            </p>

            {/* Sessions per week */}
            <div style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              color: 'var(--pub-text)',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}>
              <span style={{ color: '#dc2626', fontWeight: 700, fontSize: 16 }}>{prog.sessions}×</span>
              <span style={{ color: 'var(--pub-muted)' }}>Klassen / Woche</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
