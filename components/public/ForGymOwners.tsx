/**
 * ForGymOwners — bottom CTA card on apex landing.
 * Live below the gym FeatureGrid; provides the email-anfrage CTA until
 * self-service signup ships in Phase 2.
 */

export function ForGymOwners() {
  return (
    <section
      id="join"
      style={{
        background: '#0a0a0a',
        padding: '120px 24px',
        borderTop: '1px solid rgba(245,245,240,0.06)',
      }}
    >
      <div style={{ maxWidth: 920, margin: '0 auto' }}>
        <div
          style={{
            background: 'linear-gradient(135deg, rgba(220,38,38,0.10), rgba(220,38,38,0.02))',
            border: '1px solid rgba(220,38,38,0.35)',
            padding: '64px 40px',
            textAlign: 'center',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Subtle radial glow */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(ellipse at top, rgba(220,38,38,0.15), transparent 60%)',
              pointerEvents: 'none',
            }}
          />
          <div style={{ position: 'relative', zIndex: 1 }}>
            <div
              style={{
                fontFamily: 'var(--f-mono)',
                fontSize: 11,
                letterSpacing: '0.32em',
                textTransform: 'uppercase',
                color: '#dc2626',
                fontWeight: 700,
                marginBottom: 20,
              }}
            >
              Bereit?
            </div>
            <h2
              style={{
                fontFamily: 'var(--f-display)',
                fontSize: 'clamp(32px, 4.5vw, 56px)',
                fontWeight: 900,
                color: '#f5f5f0',
                textTransform: 'uppercase',
                letterSpacing: '-0.02em',
                lineHeight: 1.0,
                margin: '0 0 16px',
              }}
            >
              Eröffne dein Gym-Portal.
            </h2>
            <p
              style={{
                fontFamily: 'var(--f-serif)',
                fontStyle: 'italic',
                fontSize: 17,
                color: '#9a9a96',
                lineHeight: 1.5,
                margin: '0 0 36px',
                maxWidth: 540,
                marginInline: 'auto',
              }}
            >
              Self-Service-Setup kommt bald. Bis dahin: kurze Mail, wir richten dir alles ein —
              Subdomain, Branding, Stundenplan, Pricing.
            </p>
            <a
              href="mailto:hello@favbjj.at?subject=Gym-Portal%20anfragen&body=Hi,%20ich%20möchte%20ein%20Portal%20für%20mein%20Gym%20einrichten.%0A%0AGym-Name:%20%0AStadt:%20%0ASportart:%20%0AWebsite/Insta:%20"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                background: '#dc2626',
                color: '#f5f5f0',
                padding: '18px 40px',
                fontFamily: 'var(--f-mono)',
                fontSize: 12,
                fontWeight: 700,
                letterSpacing: '0.2em',
                textTransform: 'uppercase',
                textDecoration: 'none',
                boxShadow: '0 8px 32px rgba(220,38,38,0.3)',
              }}
            >
              → Portal anfragen
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
