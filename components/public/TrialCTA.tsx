import Link from 'next/link'
import type { Lang } from '@/lib/i18n'

interface TrialCTAProps {
  lang: Lang
}

export function TrialCTA({ lang: _lang }: TrialCTAProps) {
  return (
    <section
      style={{
        position: 'relative',
        overflow: 'hidden',
        background: '#0a0a0a',
        padding: '96px 24px',
        textAlign: 'center',
      }}
    >
      {/* Crimson tatami diagonal overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'repeating-linear-gradient(135deg, rgba(220,38,38,0.06) 0 1px, transparent 1px 14px)',
          opacity: 0.3,
          pointerEvents: 'none',
        }}
      />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 720, margin: '0 auto' }}>
        {/* Tape label */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 32 }}>
          <span style={{ width: 18, height: 2, background: '#dc2626' }} />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#f5f5f0', fontWeight: 600 }}>
            Probetraining · Kostenlos
          </span>
        </div>

        {/* Heading */}
        <h2 style={{
          fontFamily: 'var(--f-display)',
          fontSize: 'clamp(48px, 8vw, 96px)',
          fontWeight: 900,
          color: '#f5f5f0',
          textTransform: 'uppercase',
          letterSpacing: '-0.02em',
          lineHeight: 0.9,
          marginBottom: 8,
        }}>
          Komm vorbei.
        </h2>
        <h2 style={{
          fontFamily: 'var(--f-display)',
          fontSize: 'clamp(48px, 8vw, 96px)',
          fontWeight: 900,
          color: '#dc2626',
          textTransform: 'uppercase',
          letterSpacing: '-0.02em',
          lineHeight: 0.9,
          marginBottom: 32,
        }}>
          Zieh den Gi an.
        </h2>

        {/* Subtitle */}
        <p style={{
          fontFamily: 'var(--f-serif)',
          fontSize: 18,
          color: '#d6d1c3',
          marginBottom: 40,
          fontStyle: 'italic',
          lineHeight: 1.6,
          maxWidth: 480,
          margin: '0 auto 40px',
        }}>
          Eine Woche kostenlos. Keine Vorkenntnisse, keine Verpflichtung.
          Einfach kommen und trainieren.
        </p>

        {/* CTA */}
        <Link
          href="/trial"
          style={{
            display: 'inline-block',
            background: '#dc2626',
            color: '#f5f5f0',
            padding: '18px 56px',
            fontFamily: 'var(--f-mono)',
            fontSize: 12,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.2em',
            textDecoration: 'none',
          }}
        >
          1 Woche gratis starten →
        </Link>

        <p style={{ marginTop: 24, fontFamily: 'var(--f-mono)', fontSize: 10, color: '#6b6b68', letterSpacing: '0.1em' }}>
          Alle Levels willkommen · Mo–Fr ab 6:00 Uhr
        </p>
      </div>
    </section>
  )
}
