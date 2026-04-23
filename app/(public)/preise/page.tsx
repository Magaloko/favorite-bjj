import { cookies } from 'next/headers'
import Link from 'next/link'
import { getPricingPlans } from '@/lib/pricing'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import type { Metadata } from 'next'
import type { PricingPlan } from '@/lib/pricing'

export const metadata: Metadata = { title: 'Preise | AXIS Jiu-Jitsu' }

const PLAN_CONFIG = [
  { key: 'students', num: '01', name: 'Drop-In', highlight: false, tag: 'Flexibel' },
  { key: 'adults',   num: '02', name: 'Mitglied', highlight: true, tag: 'Empfohlen' },
  { key: 'kids',     num: '03', name: 'Kompetition', highlight: false, tag: 'Wettkampf' },
]

const FEATURES = [
  'Alle Klassen inklusive',
  'Gi & No-Gi',
  'Freies Sparring',
  'Kompetitionstraining',
  'App-Zugang',
  'Vertragsbindung',
]

const FAQ = [
  { q: 'Gibt es eine Anmeldegebühr?', a: 'Nein. Keine Anmeldegebühr, keine versteckten Kosten.' },
  { q: 'Kann ich kündigen?', a: 'Monatsverträge können monatlich gekündigt werden. Jahresverträge laufen 12 Monate.' },
  { q: 'Was brauche ich beim ersten Training?', a: 'Komm einfach in Sportkleidung. Gi kann bei uns ausgeliehen werden.' },
  { q: 'Gibt es Familienrabatt?', a: 'Ja — Geschwisterrabatt 40€/Monat für das zweite Kind.' },
]

export default async function PreisePage() {
  const rawLang = (await cookies()).get('lang')?.value
  const _lang = resolveLang(rawLang)
  const plans = await getPricingPlans()

  return (
    <div style={{ background: '#e8e4d9', minHeight: '100vh', paddingTop: 80 }}>
      {/* Nav strip */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 32px',
        borderBottom: '2px solid rgba(10,10,10,0.1)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 18, height: 2, background: '#dc2626' }} />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#0a0a0a', fontWeight: 600 }}>
            Mitgliedschaft
          </span>
        </div>
        <div style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#6b6b68', letterSpacing: '0.1em' }}>
          Preise · Stand April 2026
        </div>
      </div>

      {/* Header */}
      <div style={{ padding: '60px 32px 48px' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 24 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
              <span style={{ width: 18, height: 2, background: '#dc2626' }} />
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b68', fontWeight: 600 }}>
                Preisübersicht
              </span>
            </div>
            <h1 style={{
              fontFamily: 'var(--f-display)',
              fontSize: 'clamp(48px, 7vw, 88px)',
              fontWeight: 900,
              color: '#0a0a0a',
              textTransform: 'uppercase',
              letterSpacing: '-0.02em',
              lineHeight: 0.85,
              marginBottom: 0,
            }}>
              Was kostet{' '}
              <span style={{ color: '#dc2626' }}>Obsession?</span>
            </h1>
          </div>
          <p style={{
            fontFamily: 'var(--f-serif)',
            fontSize: 16,
            color: '#6b6b68',
            maxWidth: 320,
            lineHeight: 1.65,
            fontStyle: 'italic',
            textAlign: 'right',
            alignSelf: 'flex-end',
          }}>
            Alle Preise inkl. USt. Keine Anmeldegebühr.
            Komm einfach zum Probetraining.
          </p>
        </div>
      </div>

      {/* 3-column plan grid */}
      <div style={{ padding: '0 32px 64px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, 1fr)',
          border: '2px solid #0a0a0a',
        }}>
          {PLAN_CONFIG.map((cfg, idx) => {
            const plan: PricingPlan | undefined = plans.find(p => p.category === cfg.key)
            const topTier = plan?.tiers.find(t => t.durationMonths === 1) ?? plan?.tiers[0]
            const highlight = cfg.highlight

            return (
              <div
                key={cfg.key}
                style={{
                  borderLeft: idx > 0 ? '2px solid #0a0a0a' : 'none',
                  background: highlight ? '#dc2626' : 'transparent',
                  padding: '40px 32px 32px',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {/* Mono number */}
                <div style={{
                  fontFamily: 'var(--f-mono)',
                  fontSize: 10,
                  color: highlight ? 'rgba(245,245,240,0.5)' : '#9a9a96',
                  letterSpacing: '0.14em',
                  marginBottom: 12,
                }}>
                  {cfg.num}
                </div>

                {/* Giant plan name */}
                <div style={{
                  fontFamily: 'var(--f-display)',
                  fontSize: 'clamp(36px, 4vw, 52px)',
                  fontWeight: 900,
                  color: highlight ? '#f5f5f0' : '#0a0a0a',
                  textTransform: 'uppercase',
                  letterSpacing: '-0.02em',
                  lineHeight: 0.9,
                  marginBottom: 8,
                }}>
                  {cfg.name}
                </div>

                {/* Tag */}
                <div style={{
                  fontFamily: 'var(--f-mono)',
                  fontSize: 9,
                  textTransform: 'uppercase',
                  letterSpacing: '0.14em',
                  color: highlight ? 'rgba(245,245,240,0.6)' : '#9a9a96',
                  marginBottom: 24,
                }}>
                  {cfg.tag}
                </div>

                {/* Price */}
                <div style={{
                  fontFamily: 'var(--f-mono)',
                  fontSize: 'clamp(48px, 5vw, 72px)',
                  fontWeight: 700,
                  color: highlight ? '#f5f5f0' : '#0a0a0a',
                  letterSpacing: '-0.04em',
                  lineHeight: 1,
                  marginBottom: 8,
                }}>
                  {topTier ? `€${topTier.pricePerMonth}` : '—'}
                </div>
                <div style={{
                  fontFamily: 'var(--f-mono)',
                  fontSize: 9,
                  color: highlight ? 'rgba(245,245,240,0.5)' : '#9a9a96',
                  letterSpacing: '0.1em',
                  marginBottom: 32,
                }}>
                  /Monat
                </div>

                {/* Features */}
                <div style={{ flex: 1 }}>
                  {FEATURES.map(feat => (
                    <div
                      key={feat}
                      style={{
                        borderTop: `1px solid ${highlight ? 'rgba(245,245,240,0.15)' : 'rgba(10,10,10,0.12)'}`,
                        padding: '10px 0',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                      }}
                    >
                      <span style={{
                        fontFamily: 'var(--f-mono)',
                        fontSize: 10,
                        color: highlight ? 'rgba(245,245,240,0.8)' : '#0a0a0a',
                        letterSpacing: '0.04em',
                      }}>
                        {feat}
                      </span>
                      <span style={{ color: highlight ? '#f5f5f0' : '#dc2626', fontSize: 12 }}>✓</span>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <Link
                  href="/trial"
                  style={{
                    display: 'block',
                    textAlign: 'center',
                    marginTop: 32,
                    padding: '14px 24px',
                    background: highlight ? '#f5f5f0' : '#dc2626',
                    color: highlight ? '#dc2626' : '#f5f5f0',
                    fontFamily: 'var(--f-mono)',
                    fontSize: 11,
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.16em',
                    textDecoration: 'none',
                    border: 'none',
                  }}
                >
                  {highlight ? 'Jetzt Mitglied werden →' : 'Probetraining →'}
                </Link>
              </div>
            )
          })}
        </div>
      </div>

      {/* FAQ */}
      <div style={{ padding: '0 32px 64px', borderTop: '2px solid rgba(10,10,10,0.12)', paddingTop: 48 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 32 }}>
          <span style={{ width: 18, height: 2, background: '#dc2626' }} />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b68', fontWeight: 600 }}>
            Häufige Fragen
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 32 }}>
          {FAQ.map(item => (
            <div key={item.q}>
              <h3 style={{
                fontFamily: 'var(--f-display)',
                fontSize: 18,
                fontWeight: 900,
                color: '#dc2626',
                textTransform: 'uppercase',
                letterSpacing: '-0.01em',
                lineHeight: 1,
                marginBottom: 10,
              }}>
                {item.q}
              </h3>
              <p style={{
                fontFamily: 'var(--f-serif)',
                fontSize: 14,
                color: '#6b6b68',
                lineHeight: 1.65,
              }}>
                {item.a}
              </p>
            </div>
          ))}
        </div>

        {/* Additional links */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 16, marginTop: 48 }}>
          <div style={{ border: '2px solid rgba(10,10,10,0.15)', padding: 32 }}>
            <p style={{ fontFamily: 'var(--f-display)', fontSize: 20, fontWeight: 900, color: '#0a0a0a', textTransform: 'uppercase', marginBottom: 8 }}>
              Jetzt Mitglied werden
            </p>
            <p style={{ fontFamily: 'var(--f-serif)', fontSize: 13, color: '#6b6b68', marginBottom: 20, lineHeight: 1.5 }}>
              Formular online ausfüllen — wir bereiten alles vor.
            </p>
            <Link href="/anmelden" style={{
              display: 'inline-block',
              background: '#dc2626',
              color: '#f5f5f0',
              padding: '12px 24px',
              fontFamily: 'var(--f-mono)',
              fontSize: 10,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.14em',
              textDecoration: 'none',
            }}>
              Online anmelden →
            </Link>
          </div>
          <div style={{ border: '2px solid rgba(10,10,10,0.15)', padding: 32 }}>
            <p style={{ fontFamily: 'var(--f-display)', fontSize: 20, fontWeight: 900, color: '#0a0a0a', textTransform: 'uppercase', marginBottom: 8 }}>
              Vertrag herunterladen
            </p>
            <p style={{ fontFamily: 'var(--f-serif)', fontSize: 13, color: '#6b6b68', marginBottom: 20, lineHeight: 1.5 }}>
              PDF ausdrucken, ausfüllen und beim Training mitbringen.
            </p>
            <a href="/vertrag.pdf" download="AXIS_Mitgliedsvertrag.pdf" style={{
              display: 'inline-block',
              border: '2px solid rgba(10,10,10,0.4)',
              color: '#0a0a0a',
              padding: '12px 24px',
              fontFamily: 'var(--f-mono)',
              fontSize: 10,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.14em',
              textDecoration: 'none',
            }}>
              PDF herunterladen
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
