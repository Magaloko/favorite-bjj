'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { CoachProfileCard } from '@/components/ui/coach-profile-card'
import type { CoachPublicProfile } from '@/app/actions/public-coaches'
import { translations, type Lang } from '@/lib/i18n'

const C = {
  crimson: '#dc2626', chalk: '#f5f5f0', muted: '#9a9a96',
  dim: '#6b6b68', ink: '#0a0a0a', border: 'rgba(245,245,240,0.08)',
}

interface Props {
  coaches: CoachPublicProfile[]
  lang: Lang
}

export function CoachSlider({ coaches, lang }: Props) {
  const [index, setIndex] = useState(0)
  const t = translations[lang].public.coaches

  if (coaches.length === 0) return null
  if (coaches.length === 1) return <CoachProfileCard coach={coaches[0]} lang={lang} />

  const prev = () => setIndex(i => (i - 1 + coaches.length) % coaches.length)
  const next = () => setIndex(i => (i + 1) % coaches.length)

  const navBtn: React.CSSProperties = {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: 44, height: 44, border: `1px solid ${C.border}`,
    background: 'transparent', color: C.muted, cursor: 'pointer',
    flexShrink: 0,
  }

  return (
    <div>
      <CoachProfileCard coach={coaches[index]} lang={lang} />

      {/* Controls */}
      <div style={{ marginTop: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
        <button onClick={prev} aria-label={t.prevCoach} style={navBtn}>
          <ChevronLeft size={18} />
        </button>

        {/* Dot indicators */}
        <div style={{ display: 'flex', gap: 6 }}>
          {coaches.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              aria-label={`Coach ${i + 1}`}
              style={{
                height: 4, border: 'none', cursor: 'pointer',
                background: i === index ? C.crimson : C.border,
                width: i === index ? 28 : 14,
                transition: 'all 0.2s',
                padding: 0,
              }}
            />
          ))}
        </div>

        <button onClick={next} aria-label={t.nextCoach} style={navBtn}>
          <ChevronRight size={18} />
        </button>
      </div>
    </div>
  )
}
