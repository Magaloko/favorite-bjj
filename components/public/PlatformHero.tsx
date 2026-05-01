/**
 * PlatformHero — the SaaS pitch shown above the gym landing on apex domain.
 * Tells visitors what the platform is, lists supported sports, offers two
 * CTAs (find a gym vs. open your own gym portal).
 */

import { PLATFORM } from '@/lib/platform'

export function PlatformHero() {
  return (
    <section
      style={{
        background: '#0a0a0a',
        borderBottom: '1px solid rgba(245,245,240,0.08)',
        padding: '120px 24px 80px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Subtle background grid */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(245,245,240,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(245,245,240,0.03) 1px, transparent 1px)',
          backgroundSize: '64px 64px',
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 70%)',
        }}
      />

      <div style={{ maxWidth: 1120, margin: '0 auto', position: 'relative', zIndex: 1 }}>
        {/* Brandmark */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
          <div
            style={{
              width: 10,
              height: 10,
              background: '#dc2626',
              borderRadius: '50%',
              boxShadow: '0 0 24px rgba(220,38,38,0.6)',
            }}
          />
          <span
            style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              letterSpacing: '0.32em',
              textTransform: 'uppercase',
              color: '#dc2626',
              fontWeight: 700,
            }}
          >
            {PLATFORM.name} · {PLATFORM.tagline}
          </span>
        </div>

        {/* Headline */}
        <h1
          style={{
            fontFamily: 'var(--f-display)',
            fontSize: 'clamp(48px, 8vw, 120px)',
            fontWeight: 900,
            color: '#f5f5f0',
            textTransform: 'uppercase',
            letterSpacing: '-0.02em',
            lineHeight: 0.92,
            margin: '0 0 24px',
          }}
        >
          {PLATFORM.heroHeadline.main}
          <br />
          <span style={{ color: '#dc2626' }}>{PLATFORM.heroHeadline.accent}</span>
        </h1>

        {/* Subhead */}
        <p
          style={{
            fontFamily: 'var(--f-serif)',
            fontStyle: 'italic',
            fontSize: 'clamp(16px, 1.6vw, 20px)',
            color: '#9a9a96',
            maxWidth: 640,
            lineHeight: 1.55,
            margin: '0 0 40px',
          }}
        >
          {PLATFORM.heroSubhead}
        </p>

        {/* Sport tags */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            marginBottom: 48,
            maxWidth: 720,
          }}
        >
          {PLATFORM.sports.map(sport => (
            <span
              key={sport}
              style={{
                fontFamily: 'var(--f-mono)',
                fontSize: 11,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#f5f5f0',
                padding: '6px 12px',
                border: '1px solid rgba(245,245,240,0.14)',
                borderRadius: 999,
                background: 'rgba(245,245,240,0.02)',
              }}
            >
              {sport}
            </span>
          ))}
        </div>

        {/* Dual CTAs */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <a
            href="#gym-landing"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: '#dc2626',
              color: '#f5f5f0',
              padding: '16px 28px',
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              textDecoration: 'none',
              border: '1px solid #dc2626',
            }}
          >
            ↓ {PLATFORM.cta.findGym}
          </a>
          <a
            href="#for-gyms"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: 'transparent',
              color: '#f5f5f0',
              padding: '16px 28px',
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              textDecoration: 'none',
              border: '1px solid rgba(245,245,240,0.3)',
            }}
          >
            → {PLATFORM.cta.openGym}
          </a>
        </div>
      </div>
    </section>
  )
}
