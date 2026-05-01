import Image from 'next/image'
import Link from 'next/link'
import { Phone, Mail, Globe, MapPin } from 'lucide-react'
import { getGymSettings } from '@/lib/gym-settings'
import { DAY_LABELS_DE, groupIntoRanges } from '@/lib/opening-hours'
import { translations, type Lang } from '@/lib/i18n'
import gymConfig from '@/gym.config'
import { PLATFORM } from '@/lib/platform'

const C = {
  crimson: '#dc2626', chalk: 'var(--pub-text)', muted: 'var(--pub-muted)',
  dim: 'var(--pub-dim2)', ink: 'var(--pub-bg)', border: 'var(--pub-border-lg)',
}

interface FooterProps {
  lang: Lang
  mode?: 'platform' | 'gym'
}

function PlatformFooter({ lang }: { lang: Lang }) {
  const year = new Date().getFullYear()
  const t = translations[lang].public.footer
  return (
    <footer style={{ background: C.ink, borderTop: `1px solid ${C.border}` }}>
      <div style={{ maxWidth: 1120, margin: '0 auto', padding: '64px 24px 32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 20 }}>
          <div style={{ width: 10, height: 10, background: C.crimson, borderRadius: '50%' }} />
          <span style={{
            fontFamily: 'var(--f-display)', fontSize: 22, fontWeight: 900,
            letterSpacing: '-0.01em', textTransform: 'uppercase', color: C.chalk,
          }}>
            {PLATFORM.name}
          </span>
        </div>
        <p style={{
          fontFamily: 'var(--f-mono)', fontSize: 12, color: C.muted, letterSpacing: '0.04em',
          maxWidth: 540, margin: '0 0 32px', lineHeight: 1.65,
        }}>
          {PLATFORM.tagline}.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24 }}>
          <a href="#for-members" style={{
            fontFamily: 'var(--f-mono)', fontSize: 11, color: C.muted,
            textDecoration: 'none', letterSpacing: '0.14em', textTransform: 'uppercase',
          }}>Für Sportler</a>
          <a href="#for-gyms" style={{
            fontFamily: 'var(--f-mono)', fontSize: 11, color: C.muted,
            textDecoration: 'none', letterSpacing: '0.14em', textTransform: 'uppercase',
          }}>Für Gyms</a>
          <Link href="/login" style={{
            fontFamily: 'var(--f-mono)', fontSize: 11, color: C.muted,
            textDecoration: 'none', letterSpacing: '0.14em', textTransform: 'uppercase',
          }}>Login</Link>
        </div>
      </div>

      <div style={{ borderTop: `1px solid ${C.border}`, background: 'var(--pub-surface)' }}>
        <div style={{
          maxWidth: 1120, margin: '0 auto', padding: '14px 24px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: 8,
        }}>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: C.dim, letterSpacing: '0.08em' }}>
            © {year} {PLATFORM.name}. {t.allRightsReserved}
          </span>
          <div style={{ display: 'flex', gap: 20 }}>
            <Link href="/impressum" style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: C.dim, textDecoration: 'none', letterSpacing: '0.08em' }}>
              {t.impressum}
            </Link>
            <Link href="/datenschutz" style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: C.dim, textDecoration: 'none', letterSpacing: '0.08em' }}>
              {t.privacy}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}

export async function Footer({ lang, mode = 'gym' }: FooterProps) {
  if (mode === 'platform') {
    return <PlatformFooter lang={lang} />
  }
  const settings = await getGymSettings()
  const year = new Date().getFullYear()
  const t = translations[lang].public.footer
  const tn = translations[lang].public.navbar

  const { ranges, closedDays } = groupIntoRanges(settings.opening_hours)
  const closedLabel = translations[lang].public.openingHoursLabel.closed

  const mapQuery = settings.address_line1 && settings.city
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        [settings.address_line1, settings.address_line2, settings.postal_code, settings.city].filter(Boolean).join(', ')
      )}`
    : null

  return (
    <footer style={{ background: C.ink, borderTop: `1px solid ${C.border}` }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '64px 24px 0' }}>

        {/* Top grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '48px 40px', paddingBottom: 48 }}>

          {/* Brand + contact */}
          <div>
            <Image
              src={settings.logo_url ?? gymConfig.logo}
              alt={gymConfig.name}
              width={44}
              height={44}
              style={{ objectFit: 'contain', marginBottom: 16 }}
            />
            <div style={{ fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '-0.01em', color: C.chalk, marginBottom: 4 }}>
              {settings.name}
            </div>
            <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: C.dim, marginBottom: 24 }}>
              Discipline · Technique · Progress
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {settings.phone && (
                <a href={`tel:${settings.phone.replace(/\s/g, '')}`} style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
                  <Phone size={11} color={C.dim} />
                  <span style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: C.muted }}>{settings.phone}</span>
                </a>
              )}
              {settings.email && (
                <a href={`mailto:${settings.email}`} style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
                  <Mail size={11} color={C.dim} />
                  <span style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: C.muted }}>{settings.email}</span>
                </a>
              )}
              {settings.website && (
                <a href={settings.website} target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 8, textDecoration: 'none' }}>
                  <Globe size={11} color={C.dim} />
                  <span style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: C.muted }}>{settings.website}</span>
                </a>
              )}
              {(settings.address_line1 ?? gymConfig.address) && (
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, marginTop: 4 }}>
                  <MapPin size={11} color={C.dim} style={{ flexShrink: 0, marginTop: 1 }} />
                  <address style={{ fontStyle: 'normal', fontFamily: 'var(--f-mono)', fontSize: 11, color: C.muted, lineHeight: 1.6 }}>
                    {settings.address_line1 ?? gymConfig.address}
                    {settings.address_line2 && <><br />{settings.address_line2}</>}
                    {(settings.postal_code || settings.city) && (
                      <><br />{[settings.postal_code, settings.city].filter(Boolean).join(' ')}</>
                    )}
                  </address>
                </div>
              )}
              {mapQuery && (
                <a href={mapQuery} target="_blank" rel="noopener noreferrer" style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 4,
                  fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.14em',
                  color: C.crimson, textDecoration: 'none',
                }}>
                  {translations[lang].public.showOnMap} →
                </a>
              )}
            </div>
          </div>

          {/* Opening hours */}
          <div>
            <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: C.dim, marginBottom: 16 }}>
              {t.openingHours}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {ranges.map((r, i) => {
                const daySpan = r.days.length === 1
                  ? DAY_LABELS_DE[r.days[0]]
                  : `${DAY_LABELS_DE[r.days[0]]}–${DAY_LABELS_DE[r.days[r.days.length - 1]]}`
                return (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 24 }}>
                    <span style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: C.muted }}>{daySpan}</span>
                    <span style={{ fontFamily: 'var(--f-mono)', fontSize: 11, fontWeight: 700, color: C.chalk }}>{r.open} – {r.close}</span>
                  </div>
                )
              })}
              {closedDays.length > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 24 }}>
                  <span style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: C.muted }}>{closedDays.map(d => DAY_LABELS_DE[d]).join(', ')}</span>
                  <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, fontStyle: 'italic', color: C.dim }}>{closedLabel}</span>
                </div>
              )}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', color: C.dim, marginBottom: 16 }}>
              {t.navigation}
            </div>
            <nav style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { href: '/preise', label: tn.preise },
                { href: '/kontakt', label: tn.kontakt },
                { href: '#trainingsplan', label: tn.trainingsplan },
                { href: '#team', label: tn.team },
                { href: '#programme', label: tn.programme },
              ].map(({ href, label }) => (
                <Link key={href} href={href} style={{
                  fontFamily: 'var(--f-mono)', fontSize: 11, color: C.muted,
                  textDecoration: 'none', letterSpacing: '0.06em',
                }}>
                  {label}
                </Link>
              ))}
              <Link href="/trial" style={{
                fontFamily: 'var(--f-mono)', fontSize: 11, fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '0.14em',
                color: C.crimson, textDecoration: 'none', marginTop: 4,
              }}>
                {t.trialCta} →
              </Link>
            </nav>
          </div>
        </div>

      </div>

      {/* Bottom bar */}
      <div style={{ borderTop: `1px solid ${C.border}`, background: 'var(--pub-surface)' }}>
        <div style={{
          maxWidth: 1280, margin: '0 auto', padding: '14px 24px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexWrap: 'wrap', gap: 8,
        }}>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: C.dim, letterSpacing: '0.08em' }}>
            © {year} {settings.name}. {t.allRightsReserved}
          </span>
          <div style={{ display: 'flex', gap: 20 }}>
            <Link href="/impressum" style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: C.dim, textDecoration: 'none', letterSpacing: '0.08em' }}>
              {t.impressum}
            </Link>
            <Link href="/datenschutz" style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: C.dim, textDecoration: 'none', letterSpacing: '0.08em' }}>
              {t.privacy}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
