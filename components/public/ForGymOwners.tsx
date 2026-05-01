/**
 * ForGymOwners — apex-only section explaining the platform to gym operators.
 * Lives at the bottom of the apex landing, anchor #for-gyms.
 */

import { PLATFORM } from '@/lib/platform'

export function ForGymOwners() {
  return (
    <section
      id="for-gyms"
      style={{
        background: '#0a0a0a',
        padding: '120px 24px',
        borderTop: '1px solid rgba(245,245,240,0.08)',
        scrollMarginTop: 80,
      }}
    >
      <div style={{ maxWidth: 1120, margin: '0 auto' }}>
        {/* Section eyebrow */}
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
            Für Gym-Besitzer
          </p>
        </div>

        {/* Heading */}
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
            maxWidth: 800,
          }}
        >
          Dein Gym verdient eine{' '}
          <span style={{ color: '#dc2626' }}>echte App</span>.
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
          Schluss mit WhatsApp-Gruppen, Excel-Tabellen und Insta-DMs für Bookings.
          Eigenes Member-Portal mit deiner Subdomain, deinem Logo, deinen Preisen.
        </p>

        {/* Value props grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
            gap: 24,
            marginBottom: 64,
          }}
        >
          {PLATFORM.forGymOwners.map((prop, i) => (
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

        {/* Bottom CTA */}
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(220,38,38,0.08), rgba(220,38,38,0.02))',
            border: '1px solid rgba(220,38,38,0.3)',
            padding: '48px 32px',
            textAlign: 'center',
          }}
        >
          <p
            style={{
              fontFamily: 'var(--f-display)',
              fontSize: 'clamp(24px, 3vw, 36px)',
              fontWeight: 900,
              color: '#f5f5f0',
              textTransform: 'uppercase',
              letterSpacing: '-0.01em',
              lineHeight: 1.1,
              margin: '0 0 12px',
            }}
          >
            Bereit dein Portal zu starten?
          </p>
          <p
            style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 13,
              color: '#9a9a96',
              margin: '0 0 28px',
            }}
          >
            Self-Service-Setup kommt bald. Bis dahin: kurze Mail, wir richten dir alles ein.
          </p>
          <a
            href="mailto:hello@favbjj.at?subject=Gym-Portal%20anfragen&body=Hi,%20ich%20möchte%20ein%20Portal%20für%20mein%20Gym%20einrichten.%0A%0AGym-Name:%20%0AStadt:%20%0ASportart:%20%0AWebsite/Insta:%20"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: '#dc2626',
              color: '#f5f5f0',
              padding: '16px 32px',
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              textDecoration: 'none',
            }}
          >
            → Portal anfragen
          </a>
        </div>
      </div>
    </section>
  )
}
