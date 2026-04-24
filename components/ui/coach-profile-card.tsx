'use client'

import Image from 'next/image'
import type { CoachPublicProfile } from '@/app/actions/public-coaches'
import { translations, type Lang } from '@/lib/i18n'

const C = {
  crimson: '#dc2626', chalk: '#f5f5f0', muted: '#9a9a96',
  dim: '#8c8c89', ink: '#111110', border: 'rgba(245,245,240,0.15)',
}

const BELT_ORDER = [
  { label: 'White',  color: '#e5e7eb' },
  { label: 'Blue',   color: '#1d4ed8' },
  { label: 'Purple', color: '#7c3aed' },
  { label: 'Brown',  color: '#78350f' },
  { label: 'Black',  color: '#111111', border: C.crimson },
]

function getBeltIndex(beltName: string | null): number {
  if (!beltName) return BELT_ORDER.length - 1
  const lower = beltName.toLowerCase()
  const idx = BELT_ORDER.findIndex(b => lower.includes(b.label.toLowerCase()))
  return idx === -1 ? BELT_ORDER.length - 1 : idx
}

interface Props {
  coach: CoachPublicProfile
  lang: Lang
}

export function CoachProfileCard({ coach, lang }: Props) {
  const activeBeltIdx = getBeltIndex(coach.beltName)
  const photo = coach.avatarUrl ?? '/images/coach-portrait.jpg'
  const role = coach.specialization ?? translations[lang].public.coaches.fallbackRole

  function BeltBar() {
    return (
      <div style={{ display: 'flex', gap: 6 }}>
        {BELT_ORDER.map((belt, i) => (
          <div
            key={belt.label}
            title={`${belt.label} Belt`}
            style={{
              flex: 1, height: 6,
              background: belt.color,
              opacity: i > activeBeltIdx ? 0.15 : 1,
              border: belt.border && i <= activeBeltIdx ? `1px solid ${belt.border}` : undefined,
            }}
          />
        ))}
      </div>
    )
  }

  return (
    <div style={{ width: '100%' }}>
      {/* Desktop: photo left overlapping card */}
      <div className="hidden md:flex" style={{ alignItems: 'center' }}>
        <div style={{
          position: 'relative', zIndex: 10,
          width: 340, height: 440, flexShrink: 0,
          overflow: 'hidden',
        }}>
          <Image
            src={photo}
            alt={`${coach.name} — Favorite Jiu-Jitsu`}
            fill
            style={{ objectFit: 'cover', objectPosition: 'top' }}
            sizes="340px"
            priority
          />
        </div>

        <div style={{
          flex: 1, background: C.ink,
          border: `1px solid ${C.border}`,
          padding: '36px 36px 36px 100px',
          marginLeft: -64,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <span style={{ width: 28, height: 1, background: C.crimson }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.18em', color: C.crimson }}>
              {role}
            </span>
          </div>

          <h2 style={{
            fontFamily: 'var(--f-display)', fontSize: 'clamp(28px, 4vw, 44px)',
            fontWeight: 900, color: C.chalk, textTransform: 'uppercase',
            letterSpacing: '-0.02em', lineHeight: 0.9, margin: '0 0 8px',
          }}>
            {coach.name}
          </h2>

          {coach.achievements && (
            <p style={{ fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em', color: `${C.crimson}bb`, marginBottom: 20 }}>
              {coach.achievements}
            </p>
          )}

          {coach.bio && (
            <p style={{ fontFamily: 'var(--f-serif)', fontSize: 14, color: C.muted, lineHeight: 1.7, fontStyle: 'italic', marginBottom: 24 }}>
              {coach.bio}
            </p>
          )}

          <BeltBar />
        </div>
      </div>

      {/* Mobile: stacked */}
      <div className="md:hidden">
        <div style={{ width: '100%', aspectRatio: '3/4', overflow: 'hidden', marginBottom: 0 }}>
          <Image
            src={photo}
            alt={`${coach.name} — Favorite Jiu-Jitsu`}
            width={400}
            height={533}
            style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top', display: 'block' }}
            priority
          />
        </div>

        <div style={{ background: C.ink, border: `1px solid ${C.border}`, borderTop: 'none', padding: '24px 20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ width: 20, height: 1, background: C.crimson }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.18em', color: C.crimson }}>
              {role}
            </span>
          </div>

          <h2 style={{
            fontFamily: 'var(--f-display)', fontSize: 32, fontWeight: 900,
            color: C.chalk, textTransform: 'uppercase', letterSpacing: '-0.02em',
            lineHeight: 0.9, margin: '0 0 8px',
          }}>
            {coach.name}
          </h2>

          {coach.achievements && (
            <p style={{ fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: `${C.crimson}bb`, marginBottom: 16 }}>
              {coach.achievements}
            </p>
          )}

          {coach.bio && (
            <p style={{ fontFamily: 'var(--f-serif)', fontSize: 14, color: C.muted, lineHeight: 1.7, fontStyle: 'italic', marginBottom: 20 }}>
              {coach.bio}
            </p>
          )}

          <BeltBar />
        </div>
      </div>
    </div>
  )
}
