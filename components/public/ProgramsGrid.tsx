'use client'

import type { Lang } from '@/lib/i18n'
import { BeltBar } from '@/components/design/BeltBar'

interface ProgramsGridProps {
  lang: Lang
}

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

export function ProgramsGrid({ lang: _lang }: ProgramsGridProps) {
  return (
    <section id="programme" style={{ background: '#0a0a0a', padding: '80px 0' }}>
      {/* Section header */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px 48px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <span style={{ width: 18, height: 2, background: '#dc2626' }} />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#f5f5f0', fontWeight: 600 }}>
            Programme · Was wir trainieren
          </span>
        </div>
        <h2 style={{
          fontFamily: 'var(--f-display)',
          fontSize: 'clamp(36px, 5vw, 64px)',
          fontWeight: 900,
          color: '#f5f5f0',
          textTransform: 'uppercase',
          letterSpacing: '-0.02em',
          lineHeight: 0.9,
        }}>
          Unser Angebot.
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
              background: '#0a0a0a',
              border: '1px solid rgba(245,245,240,0.1)',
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
              color: '#8c8c89',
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
              color: '#f5f5f0',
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
              color: '#9a9a96',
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
              color: '#f5f5f0',
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}>
              <span style={{ color: '#dc2626', fontWeight: 700, fontSize: 16 }}>{prog.sessions}×</span>
              <span style={{ color: '#9a9a96' }}>Klassen / Woche</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
