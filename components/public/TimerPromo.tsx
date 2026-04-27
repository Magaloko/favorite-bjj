import Link from 'next/link'

const C = {
  crimson: '#dc2626',
  chalk: 'var(--pub-text)',
  muted: 'var(--pub-muted)',
  dim: 'var(--pub-dim)',
  ink: 'var(--pub-bg)',
  border: 'var(--pub-border)',
}

const FEATURES = [
  { label: 'Runden-Timer', desc: 'Frei konfigurierbar — 1 bis 30 Runden' },
  { label: 'Boxing Bell', desc: 'Echter Glockenton zum Rundenstart & -ende' },
  { label: 'Pause / Resume', desc: 'Jederzeit pausieren, ohne Rundenfortschritt zu verlieren' },
  { label: 'Kostenlos', desc: 'Kein Login nötig — einfach öffnen und loslegen' },
]

export function TimerPromo() {
  return (
    <section style={{
      background: 'var(--pub-bg)',
      borderTop: `1px solid ${C.border}`,
      borderBottom: `1px solid ${C.border}`,
      padding: '80px 0',
      overflow: 'hidden',
      position: 'relative',
    }}>
      {/* Red glow accent */}
      <div style={{
        position: 'absolute',
        right: -120,
        top: '50%',
        transform: 'translateY(-50%)',
        width: 480,
        height: 480,
        background: 'radial-gradient(circle, rgba(220,38,38,0.12) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px', position: 'relative' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 60, alignItems: 'center' }}>

          {/* Left: text */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <span style={{ width: 18, height: 2, background: C.crimson, flexShrink: 0 }} />
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', color: C.muted, fontWeight: 600 }}>
                Tool
              </span>
            </div>

            <h2 style={{
              fontFamily: 'var(--f-display)',
              fontSize: 'clamp(40px, 5vw, 72px)',
              fontWeight: 900,
              textTransform: 'uppercase',
              letterSpacing: '-0.02em',
              lineHeight: 0.9,
              color: C.chalk,
              marginBottom: 20,
            }}>
              Dein<br />
              <span style={{ color: C.crimson }}>Sparring-</span><br />
              Timer.
            </h2>

            <p style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 13,
              color: C.muted,
              maxWidth: 380,
              lineHeight: 1.7,
              letterSpacing: '0.03em',
              marginBottom: 32,
            }}>
              Kostenloser Runden-Timer für dein BJJ-Training —
              direkt im Browser, mit Glockensound und konfigurierbaren Intervallen.
            </p>

            <Link
              href="/timer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                background: C.crimson,
                color: C.chalk,
                padding: '14px 28px',
                fontFamily: 'var(--f-mono)',
                fontSize: 11,
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.18em',
                textDecoration: 'none',
              }}
            >
              ⏱ Timer öffnen →
            </Link>
          </div>

          {/* Right: feature list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {FEATURES.map((f, i) => (
              <div key={i} style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 16,
                padding: '16px 20px',
                borderBottom: `1px solid ${C.border}`,
              }}>
                <span style={{
                  fontFamily: 'var(--f-mono)',
                  fontSize: 9,
                  fontWeight: 700,
                  color: C.crimson,
                  letterSpacing: '0.1em',
                  minWidth: 20,
                  marginTop: 2,
                }}>
                  {String(i + 1).padStart(2, '0')}
                </span>
                <div>
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: C.chalk, marginBottom: 3 }}>
                    {f.label}
                  </div>
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: C.dim, lineHeight: 1.5 }}>
                    {f.desc}
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  )
}
