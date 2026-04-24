import Image from 'next/image'
import type { CoachPublicProfile } from '@/app/actions/public-coaches'

const C = {
  crimson: '#dc2626', chalk: '#f5f5f0', muted: '#9a9a96',
  dim: '#8c8c89', ink: '#0a0a0a', border: 'rgba(245,245,240,0.15)',
}

const BELT_BAR = [
  { name: 'White',  color: '#e5e7eb' },
  { name: 'Blue',   color: '#1d4ed8' },
  { name: 'Purple', color: '#7c3aed' },
  { name: 'Brown',  color: '#78350f' },
  { name: 'Black',  color: '#111111', border: C.crimson },
]

export function HeadCoachSpotlight({ coach }: { coach: CoachPublicProfile }) {
  return (
    <section id="head-coach" style={{ background: C.ink, padding: '80px 0' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>

        {/* Eyebrow */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 40 }}>
          <span style={{ width: 18, height: 2, background: C.crimson }} />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', color: C.muted, fontWeight: 600 }}>
            Team · Coach
          </span>
        </div>

        {/* Two-col: text left, photo right (stacks on mobile) */}
        <div style={{ display: 'grid', gap: '48px 64px', alignItems: 'center' }} className="grid-cols-1 lg:grid-cols-2">

          {/* Text */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <span style={{ width: 40, height: 1, background: C.crimson }} />
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: C.crimson }}>
                Head Coach{coach.beltName ? ` · ${coach.beltName}` : ''}
              </span>
            </div>

            <h2 style={{
              fontFamily: 'var(--f-display)', fontSize: 'clamp(36px, 6vw, 72px)',
              fontWeight: 900, color: C.chalk, textTransform: 'uppercase',
              letterSpacing: '-0.02em', lineHeight: 0.9, margin: '0 0 16px',
            }}>
              {coach.name}
            </h2>

            {coach.specialization && (
              <p style={{ fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.18em', color: `${C.crimson}cc`, marginBottom: 24 }}>
                {coach.specialization}
              </p>
            )}

            {coach.bio && (
              <div style={{ marginBottom: 24 }}>
                {coach.bio.split(/\n\n+/).map((p, i) => (
                  <p key={i} style={{ fontFamily: 'var(--f-serif)', fontSize: 15, color: C.muted, lineHeight: 1.7, fontStyle: 'italic', marginBottom: 12 }}>{p}</p>
                ))}
              </div>
            )}

            {coach.achievements && (
              <div style={{ borderLeft: `2px solid ${C.crimson}`, paddingLeft: 16, marginBottom: 32 }}>
                <p style={{ fontFamily: 'var(--f-mono)', fontSize: 8, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em', color: C.crimson, marginBottom: 8 }}>Erfolge</p>
                <div>
                  {coach.achievements.split(/\n/).filter(Boolean).map((line, i) => (
                    <p key={i} style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: C.muted, lineHeight: 1.7 }}>· {line}</p>
                  ))}
                </div>
              </div>
            )}

            {/* Belt bar */}
            <div style={{ display: 'flex', gap: 6 }}>
              {BELT_BAR.map(b => (
                <div
                  key={b.name}
                  title={b.name + ' Belt'}
                  style={{
                    flex: 1, height: 6,
                    background: b.color,
                    border: b.border ? `1px solid ${b.border}` : undefined,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Photo */}
          <div style={{ position: 'relative' }}>
            <div style={{
              position: 'absolute', top: -16, right: -16,
              width: '75%', height: '100%',
              background: `${C.crimson}10`, filter: 'blur(40px)',
              pointerEvents: 'none',
            }} />
            <div style={{ position: 'relative', overflow: 'hidden' }}>
              <Image
                src={coach.avatarUrl ?? '/images/coach-banner.jpg'}
                alt={`${coach.name} — Head Coach`}
                width={600}
                height={500}
                style={{ width: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' }}
              />
              <div style={{
                position: 'absolute', bottom: 0, left: 0, right: 0, height: 96,
                background: `linear-gradient(to top, ${C.ink}, transparent)`,
              }} />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
