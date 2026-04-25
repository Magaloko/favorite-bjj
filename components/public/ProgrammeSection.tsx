import { AdultBeltBar } from './AdultBeltBar'
import { KidsBeltBar } from './KidsBeltBar'

export interface ProgrammeRow {
  id: string
  name: string
  description: string | null
  value_proposition: string | null
  benefits: string[]
  sessions_per_week: number | null
  discipline: 'bjj' | 'wrestle_jitsu' | 'kids_bjj'
  gi: boolean
  image_url: string | null
  sort_order: number
}

interface Props {
  programme: ProgrammeRow
  index: number
}

export function ProgrammeSection({ programme, index }: Props) {
  const bg = index % 2 === 0 ? '#0a0a0a' : '#111110'

  const disciplineTag =
    programme.discipline === 'kids_bjj'
      ? 'KIDS BJJ · 5–14 JAHRE'
      : programme.discipline === 'wrestle_jitsu'
      ? 'WRESTLE JITSU'
      : programme.gi
      ? 'GI BRAZILIAN JIU-JITSU'
      : 'NO-GI SUBMISSION GRAPPLING'

  return (
    <section style={{ background: bg, padding: '80px 24px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Wrestle Jitsu left-border accent */}
        {programme.discipline === 'wrestle_jitsu' && (
          <div style={{ width: 3, height: 56, background: '#dc2626', marginBottom: 28 }} />
        )}

        {/* Red accent bar (non-wrestle) */}
        {programme.discipline !== 'wrestle_jitsu' && (
          <div style={{ width: 18, height: 2, background: '#dc2626', marginBottom: 16 }} />
        )}

        {/* Discipline tag */}
        <p style={{
          fontFamily: 'var(--f-mono)',
          fontSize: 10,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: '#dc2626',
          margin: '0 0 14px',
        }}>
          {disciplineTag}
        </p>

        {/* Headline */}
        <h2 style={{
          fontFamily: 'var(--f-display)',
          fontWeight: 900,
          fontSize: 'clamp(36px, 6vw, 80px)',
          textTransform: 'uppercase',
          letterSpacing: '-0.02em',
          color: '#f5f5f0',
          margin: '0 0 20px',
          lineHeight: 1,
        }}>
          {programme.name}
        </h2>

        {/* Value proposition */}
        {programme.value_proposition && (
          <p style={{
            fontFamily: 'var(--f-serif)',
            fontStyle: 'italic',
            fontSize: 18,
            color: '#9a9a96',
            maxWidth: 600,
            lineHeight: 1.65,
            margin: '0 0 36px',
          }}>
            {programme.value_proposition}
          </p>
        )}

        {/* Belt progression */}
        {programme.discipline === 'bjj' && (
          <div style={{ marginBottom: 36 }}>
            <AdultBeltBar />
          </div>
        )}
        {programme.discipline === 'kids_bjj' && (
          <div style={{ marginBottom: 36 }}>
            <KidsBeltBar />
          </div>
        )}

        {/* Benefits pills */}
        {programme.benefits.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 28 }}>
            {programme.benefits.map(b => (
              <span key={b} style={{
                fontFamily: 'var(--f-mono)',
                fontSize: 10,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#f5f5f0',
                border: '1px solid rgba(245,245,240,0.12)',
                padding: '6px 14px',
                borderRadius: 2,
              }}>
                {b}
              </span>
            ))}
          </div>
        )}

        {/* Sessions stat */}
        {programme.sessions_per_week != null && (
          <p style={{
            fontFamily: 'var(--f-mono)',
            fontSize: 11,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: '#6b6b68',
            margin: '0 0 32px',
          }}>
            {programme.sessions_per_week} × Woche
          </p>
        )}

        {/* CTA */}
        <a
          href="/trial"
          style={{
            display: 'inline-block',
            background: '#dc2626',
            color: '#f5f5f0',
            fontFamily: 'var(--f-mono)',
            fontSize: 11,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            padding: '14px 28px',
            textDecoration: 'none',
            fontWeight: 700,
          }}
        >
          Probetraining buchen →
        </a>
      </div>
    </section>
  )
}
