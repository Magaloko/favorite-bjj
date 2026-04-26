'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState, useEffect, useCallback } from 'react'
import type { HeroSlide } from '@/app/actions/hero-slides'
import type { Lang } from '@/lib/i18n'
import type { NextClassInfo } from '@/lib/schedule'
import { CountdownClient } from '@/components/public/CountdownClient'

function formatTime(date: Date) {
  return date.toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit', timeZone: 'Europe/Vienna' })
}

interface HeroProps {
  slides: HeroSlide[]
  lang?: Lang
  heroTagline?: string | null
  heroStrip?: string | null
  nextClass: NextClassInfo | null
  upcomingClasses?: NextClassInfo[]
}

export function Hero({ slides, heroTagline, heroStrip, nextClass, upcomingClasses = [] }: HeroProps) {
  const [current, setCurrent] = useState(0)
  const [paused, setPaused] = useState(false)

  const next = useCallback(() => setCurrent(c => (c + 1) % Math.max(slides.length, 1)), [slides.length])

  useEffect(() => {
    if (paused || slides.length <= 1) return
    const t = setInterval(next, 6000)
    return () => clearInterval(t)
  }, [next, paused, slides.length])

  return (
    <section
      className="tatami-dark"
      style={{
        position: 'relative',
        minHeight: '100svh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        overflow: 'hidden',
        padding: '0 0 60px',
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Background image from slide */}
      {slides.length > 0 && slides[current]?.image_url && (
        <Image
          src={slides[current].image_url!}
          alt={slides[current].image_alt ?? ''}
          fill
          priority
          sizes="100vw"
          style={{ objectFit: 'cover', objectPosition: 'center', opacity: 0.5 }}
        />
      )}

      {/* Dark overlay */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(180deg, rgba(10,10,10,0.4) 0%, rgba(10,10,10,0.1) 40%, rgba(10,10,10,0.85) 100%), linear-gradient(90deg, rgba(10,10,10,0.7) 0%, rgba(10,10,10,0.2) 50%, rgba(10,10,10,0.1) 100%)',
        zIndex: 1,
      }} />

      {/* Left vertical meta strip */}
      <div style={{
        position: 'absolute',
        left: 24,
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        writingMode: 'vertical-rl',
        textOrientation: 'mixed',
      }}>
        <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#8c8c89' }}>
          {heroStrip ?? 'EST. 2014 · WIEN · 2. BEZIRK'}
        </span>
        <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#dc2626' }}>
          {heroTagline ?? 'A ARTE SUAVE'}
        </span>
      </div>

      {/* Dynamic class widget top-right */}
      {nextClass && (
        <div style={{
          position: 'absolute',
          top: 90,
          right: 24,
          zIndex: 10,
          background: 'rgba(10,10,10,0.75)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(245,245,240,0.12)',
          padding: '14px 18px',
          minWidth: 180,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            {nextClass.isLive && (
              <div style={{
                width: 6, height: 6,
                background: '#dc2626',
                animation: 'pulse 2s infinite',
              }} />
            )}
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#f5f5f0' }}>
              {nextClass.isLive ? 'Auf der Matte' : 'Nächste Klasse'}
            </span>
          </div>
          <div style={{ fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 900, color: '#f5f5f0', textTransform: 'uppercase', marginBottom: 4 }}>
            {nextClass.name}
          </div>
          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#9a9a96', marginBottom: 10 }}>
            {formatTime(nextClass.startsAt)} – {formatTime(nextClass.endsAt)}
          </div>
          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#6b6b68', marginBottom: 4 }}>
            {nextClass.isLive ? 'endet in' : 'beginnt in'}
          </div>
          <CountdownClient
            startsAt={nextClass.startsAt.toISOString()}
            endsAt={nextClass.endsAt.toISOString()}
            isLive={nextClass.isLive}
          />
        </div>
      )}

      {/* Main content */}
      <div className="relative z-[5] max-w-[900px] px-6 sm:px-12 lg:px-[60px]">
        {/* SEO H1 — keyword-rich, visually hidden */}
        <h1 className="sr-only">Brazilian Jiu-Jitsu Wien – 1 Woche gratis testen</h1>

        {/* Visual display headline — decorative, not the SEO H1 */}
        <p aria-hidden="true" style={{
          fontFamily: 'var(--f-display)',
          fontSize: 'clamp(80px, 12vw, 180px)',
          fontWeight: 900,
          textTransform: 'uppercase',
          letterSpacing: '-0.02em',
          lineHeight: 0.85,
          color: '#f5f5f0',
          marginBottom: 24,
        }}>
          Die sanfte{' '}
          <span style={{ color: '#dc2626' }}>Kunst.</span>
        </p>

        <p style={{
          fontFamily: 'var(--f-serif)',
          fontSize: 18,
          color: '#d6d1c3',
          maxWidth: 520,
          lineHeight: 1.6,
          fontStyle: 'italic',
          marginBottom: 36,
        }}>
          Brazilian Jiu-Jitsu für alle — vom ersten Rollversuch bis zum Schwarzgurt.
          Wien, seit 2014.
        </p>

        <div style={{ display: 'flex', gap: 12 }}>
          <Link
            href="/trial"
            style={{
              display: 'inline-block',
              background: '#dc2626',
              color: '#f5f5f0',
              padding: '16px 32px',
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.18em',
              textDecoration: 'none',
            }}
          >
            1 Woche gratis →
          </Link>
          <Link
            href="/trainingsplan"
            style={{
              display: 'inline-block',
              background: 'transparent',
              color: '#f5f5f0',
              padding: '16px 32px',
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.18em',
              textDecoration: 'none',
              border: '1px solid rgba(245,245,240,0.7)',
            }}
          >
            Stundenplan
          </Link>
        </div>
      </div>

      {/* Slide dots */}
      {slides.length > 1 && (
        <div style={{
          position: 'absolute',
          bottom: 24,
          right: 24,
          zIndex: 10,
          display: 'flex',
          gap: 6,
        }}>
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              style={{
                width: i === current ? 24 : 6,
                height: 3,
                background: i === current ? '#dc2626' : 'rgba(245,245,240,0.3)',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.3s',
                padding: 0,
              }}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  )
}
