/**
 * ForMembers — value props for athletes/members on the apex platform page.
 */

import { PLATFORM } from '@/lib/platform'

export function ForMembers() {
  return (
    <section
      id="for-members"
      style={{
        background: '#111110',
        padding: '120px 24px',
        borderTop: '1px solid rgba(245,245,240,0.06)',
        scrollMarginTop: 80,
      }}
    >
      <div style={{ maxWidth: 1120, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{ width: 18, height: 2, background: '#dc2626' }} />
          <p
            style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 10,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#dc2626',
              fontWeight: 700,
              margin: 0,
            }}
          >
            Für Sportler
          </p>
        </div>

        <h2
          style={{
            fontFamily: 'var(--f-display)',
            fontSize: 'clamp(36px, 5vw, 72px)',
            fontWeight: 900,
            color: '#f5f5f0',
            textTransform: 'uppercase',
            letterSpacing: '-0.02em',
            lineHeight: 0.95,
            margin: '0 0 24px',
            maxWidth: 760,
          }}
        >
          Eine App für{' '}
          <span style={{ color: '#dc2626' }}>dein Training</span>.
        </h2>
        <p
          style={{
            fontFamily: 'var(--f-serif)',
            fontStyle: 'italic',
            fontSize: 18,
            color: '#9a9a96',
            maxWidth: 640,
            lineHeight: 1.6,
            margin: '0 0 64px',
          }}
        >
          Buche Klassen, tracke Sessions, sieh deinen Gurt-Progress — egal ob du BJJ, Boxen oder Judo machst. Wechselst du das Gym? Daten ziehen mit.
        </p>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 24,
          }}
        >
          {PLATFORM.forMembers.map((prop, i) => (
            <div
              key={prop.title}
              style={{
                padding: '32px 28px',
                background: 'rgba(245,245,240,0.02)',
                border: '1px solid rgba(245,245,240,0.08)',
              }}
            >
              <div
                style={{
                  fontFamily: 'var(--f-mono)',
                  fontSize: 11,
                  letterSpacing: '0.18em',
                  color: '#dc2626',
                  fontWeight: 700,
                  marginBottom: 16,
                }}
              >
                0{i + 1}
              </div>
              <h3
                style={{
                  fontFamily: 'var(--f-display)',
                  fontSize: 22,
                  fontWeight: 900,
                  color: '#f5f5f0',
                  textTransform: 'uppercase',
                  letterSpacing: '-0.01em',
                  margin: '0 0 12px',
                  lineHeight: 1.1,
                }}
              >
                {prop.title}
              </h3>
              <p
                style={{
                  fontFamily: 'var(--f-mono)',
                  fontSize: 13,
                  color: '#9a9a96',
                  lineHeight: 1.65,
                  margin: 0,
                }}
              >
                {prop.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
