'use client'

import NumberFlow from '@number-flow/react'
import { Baby, CheckCheck, GraduationCap, Sparkles, Swords, type LucideIcon } from 'lucide-react'
import Link from 'next/link'
import { useState } from 'react'
import { type PricingPlan, type PricingTier } from '@/lib/pricing'
import { translations, type Lang } from '@/lib/i18n'

const C = {
  crimson: '#dc2626', chalk: 'var(--pub-text)', muted: 'var(--pub-muted)',
  dim: 'var(--pub-dim2)', ink: 'var(--pub-bg)', border: 'var(--pub-border-lg)',
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  students: GraduationCap, adults: Swords, kids: Baby,
}

type Duration = 12 | 6 | 3 | 1
const DURATIONS: Duration[] = [12, 6, 3, 1]

function tierFor(plan: PricingPlan, duration: Duration): PricingTier {
  return plan.tiers.find(t => t.durationMonths === duration) ?? plan.tiers[0]
}

interface Props { plans: PricingPlan[]; lang: Lang; enrollmentFee: number }

export function LandingPricing({ plans, lang, enrollmentFee }: Props) {
  const [duration, setDuration] = useState<Duration>(12)
  const tp = translations[lang].public.pricing

  const DURATION_LABELS: Record<Duration, string> = {
    12: tp.duration12, 6: tp.duration6, 3: tp.duration3, 1: tp.duration1,
  }

  return (
    <section id="preise" style={{ background: C.ink, padding: '80px 0' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>

        {/* Header */}
        <div style={{ marginBottom: 48 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ width: 18, height: 2, background: C.crimson }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', color: C.muted, fontWeight: 600 }}>
              Mitgliedschaft
            </span>
          </div>
          <h2 style={{
            fontFamily: 'var(--f-display)', fontSize: 'clamp(36px, 5vw, 64px)',
            fontWeight: 900, color: C.chalk, textTransform: 'uppercase',
            letterSpacing: '-0.02em', lineHeight: 0.9, margin: 0,
          }}>
            {tp.heading}
          </h2>
          <p style={{ fontFamily: 'var(--f-serif)', fontSize: 16, color: C.muted, marginTop: 16, maxWidth: 560, lineHeight: 1.6, fontStyle: 'italic' }}>
            {tp.subtitle}
          </p>
        </div>

        {/* Duration toggle */}
        <div style={{ display: 'flex', gap: 0, marginBottom: 40, border: `1px solid ${C.border}`, width: 'fit-content' }}>
          {DURATIONS.map(d => (
            <button
              key={d}
              onClick={() => setDuration(d)}
              style={{
                padding: '10px 20px', fontFamily: 'var(--f-mono)', fontSize: 10,
                fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em',
                background: duration === d ? C.crimson : 'transparent',
                color: duration === d ? C.chalk : C.dim,
                border: 'none', cursor: 'pointer', transition: 'all 0.15s',
                display: 'flex', alignItems: 'center', gap: 8,
              }}
            >
              {DURATION_LABELS[d]}
              {d === 12 && (
                <span style={{
                  fontFamily: 'var(--f-mono)', fontSize: 8, fontWeight: 700, letterSpacing: '0.1em',
                  padding: '1px 6px',
                  background: duration === 12 ? 'var(--pub-border-xl)' : 'var(--pub-crimson-tint-lg)',
                  color: duration === 12 ? C.chalk : C.crimson,
                }}>
                  {tp.save30}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Pricing cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 1, background: C.border }}>
          {plans.map(plan => {
            const tier = tierFor(plan, duration)
            const isPopular = plan.category === 'adults'
            const Icon = CATEGORY_ICONS[plan.category] ?? Swords
            return (
              <div
                key={plan.category}
                style={{
                  background: isPopular ? 'var(--pub-crimson-tint)' : C.ink,
                  padding: '20px 20px',
                  display: 'flex', flexDirection: 'column',
                  borderTop: isPopular ? `2px solid ${C.crimson}` : `2px solid transparent`,
                  position: 'relative',
                }}
              >
                {isPopular && (
                  <div style={{
                    position: 'absolute', top: 16, right: 16,
                    fontFamily: 'var(--f-mono)', fontSize: 8, fontWeight: 700,
                    letterSpacing: '0.14em', textTransform: 'uppercase',
                    background: C.crimson, color: C.chalk, padding: '3px 10px',
                  }}>
                    {tp.popular}
                  </div>
                )}

                <Icon size={24} color={isPopular ? C.crimson : C.muted} strokeWidth={1.5} style={{ marginBottom: 16 }} />

                <div style={{ fontFamily: 'var(--f-display)', fontSize: 28, fontWeight: 900, color: C.chalk, textTransform: 'uppercase', letterSpacing: '-0.01em', marginBottom: 4 }}>
                  {plan.titleDe}
                </div>
                {plan.subtitleDe && (
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: C.dim, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 24 }}>
                    {plan.subtitleDe}
                  </div>
                )}

                {/* Price */}
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontFamily: 'var(--f-mono)', fontSize: 48, fontWeight: 900, color: C.chalk, letterSpacing: '-0.04em', lineHeight: 1 }}>
                    <NumberFlow value={tier.pricePerMonth} format={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }} />
                  </span>
                  <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: C.dim, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    {tp.perMonth}
                  </span>
                </div>
                {tier.totalPrice !== null && (
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: C.dim, marginBottom: 28 }}>
                    {tp.total}{' '}
                    <NumberFlow value={tier.totalPrice} format={{ style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }} />
                    {duration === 12 && (
                      <span style={{ color: C.crimson, fontWeight: 700, marginLeft: 8 }}>· {tp.save30}</span>
                    )}
                  </div>
                )}

                {/* CTA */}
                <Link
                  href="/trial"
                  style={{
                    display: 'block', textAlign: 'center',
                    padding: '14px 0', marginBottom: 28,
                    fontFamily: 'var(--f-mono)', fontSize: 11, fontWeight: 700,
                    textTransform: 'uppercase', letterSpacing: '0.18em',
                    textDecoration: 'none',
                    background: isPopular ? C.crimson : 'transparent',
                    color: isPopular ? C.chalk : C.chalk,
                    border: isPopular ? 'none' : `1px solid rgba(245,245,240,0.25)`,
                    transition: 'opacity 0.15s',
                  }}
                >
                  {tp.bookTrial}
                </Link>

                {/* All durations comparison */}
                <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 20 }}>
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8, textTransform: 'uppercase', letterSpacing: '0.14em', color: C.dim, marginBottom: 12 }}>
                    {tp.allDurations}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {plan.tiers.map(t => (
                      <div
                        key={t.durationMonths}
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          fontFamily: 'var(--f-mono)', fontSize: 11,
                          color: t.durationMonths === duration ? C.chalk : C.dim,
                          fontWeight: t.durationMonths === duration ? 700 : 400,
                        }}
                      >
                        <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          {t.durationMonths === duration && <CheckCheck size={12} color={C.crimson} />}
                          {DURATION_LABELS[t.durationMonths as Duration]}
                        </span>
                        <span>{t.pricePerMonth}{tp.perMonthAbbr}</span>
                      </div>
                    ))}
                  </div>
                  {plan.noteDe && (
                    <div style={{
                      display: 'flex', alignItems: 'flex-start', gap: 8,
                      marginTop: 16, padding: '10px 12px',
                      background: 'var(--pub-card-bg)',
                      border: `1px solid ${C.border}`,
                    }}>
                      <Sparkles size={12} color={C.crimson} strokeWidth={2} style={{ flexShrink: 0, marginTop: 1 }} />
                      <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: C.muted, lineHeight: 1.5 }}>{plan.noteDe}</span>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Enrollment fee note */}
        {enrollmentFee > 0 && (
          <div style={{
            textAlign: 'center',
            marginTop: 20,
            fontFamily: 'var(--f-mono)',
            fontSize: 10,
            color: 'var(--pub-dim2)',
            letterSpacing: '0.06em',
          }}>
            * Einmalige Anmeldegebühr: {enrollmentFee} € · gilt für alle Mitgliedschaften
          </div>
        )}

        {/* Full overview link */}
        <div style={{ textAlign: 'center', marginTop: 28 }}>
          <Link href="/preise" style={{
            fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.18em',
            color: C.crimson, textDecoration: 'none',
          }}>
            {tp.fullOverview} →
          </Link>
        </div>
      </div>
    </section>
  )
}
