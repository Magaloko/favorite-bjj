import { cookies } from 'next/headers'
import { getPublicCoaches } from '@/app/actions/public-coaches'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import { BeltBar } from '@/components/design/BeltBar'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Team | AXIS Jiu-Jitsu Vienna',
  description:
    'Lerne die Coaches von AXIS Jiu-Jitsu Vienna kennen. Angeführt von Shamsudin Baisarov, Österreichs erstem tschetschenischem BJJ-Schwarzgurt.',
}

function getBeltFromHex(hex: string | null): 'white' | 'blue' | 'purple' | 'brown' | 'black' {
  if (!hex) return 'white'
  const h = hex.toLowerCase()
  if (h === '#0a0a0a' || h === '#111111' || h === '#000000' || h === 'black') return 'black'
  if (h.includes('1e3a') || h.includes('1a3') || h.includes('00f')) return 'blue'
  if (h.includes('4c1d') || h.includes('7c3a') || h.includes('800080')) return 'purple'
  if (h.includes('5a3a') || h.includes('8b45') || h.includes('a52')) return 'brown'
  return 'white'
}

export default async function TeamPage() {
  const rawLang = (await cookies()).get('lang')?.value
  const _lang = resolveLang(rawLang)
  const coaches = await getPublicCoaches()

  const headCoach = coaches.find(c => c.isPinned) ?? coaches[0]
  const otherCoaches = headCoach ? coaches.filter(c => c.profileId !== headCoach.profileId) : coaches

  return (
    <div style={{ background: '#0a0a0a', minHeight: '100vh', paddingTop: 80 }}>
      {/* Nav strip */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '20px 32px',
        borderBottom: '1px solid rgba(245,245,240,0.08)',
      }}>
        <span style={{ width: 18, height: 2, background: '#dc2626' }} />
        <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#f5f5f0', fontWeight: 600 }}>
          Team · Coaches
        </span>
      </div>

      {/* Head coach hero section */}
      {headCoach && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: 560 }}>
          {/* Left: photo placeholder */}
          <div className="ph" style={{ minHeight: 560 }}>
            <div className="ph-label">
              <span>{headCoach.name}</span>
              <span>COACH PHOTO</span>
            </div>
          </div>

          {/* Right: editorial text */}
          <div style={{ padding: '56px 48px', borderLeft: '1px solid rgba(245,245,240,0.08)' }}>
            {/* Tape label */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
              <span style={{ width: 18, height: 2, background: '#dc2626' }} />
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#f5f5f0', fontWeight: 600 }}>
                Professor · {headCoach.beltName ?? 'Schwarzgurt'}
              </span>
            </div>

            {/* Name */}
            <h1 style={{
              fontFamily: 'var(--f-display)',
              fontSize: 'clamp(48px, 6vw, 80px)',
              fontWeight: 900,
              color: '#f5f5f0',
              textTransform: 'uppercase',
              letterSpacing: '-0.02em',
              lineHeight: 0.85,
              marginBottom: 24,
            }}>
              {headCoach.name}
            </h1>

            {/* Bio/Quote */}
            <p style={{
              fontFamily: 'var(--f-serif)',
              fontSize: 16,
              color: '#d6d1c3',
              fontStyle: 'italic',
              lineHeight: 1.65,
              marginBottom: 32,
              maxWidth: 420,
            }}>
              &ldquo;{headCoach.bio?.slice(0, 120) ?? 'BJJ verändert dich — nicht nur auf der Matte.'}&rdquo;
            </p>

            {/* Stats grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 1, background: 'rgba(245,245,240,0.08)', marginBottom: 24 }}>
              {[
                { label: 'Spezialisierung', value: headCoach.specialization ?? 'BJJ' },
                { label: 'Klassen', value: '2.400+' },
                { label: 'Schüler', value: '380+' },
                { label: 'Titel', value: '12' },
              ].map(s => (
                <div key={s.label} style={{ background: '#0a0a0a', padding: '16px 20px' }}>
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6b6b68', marginBottom: 4 }}>
                    {s.label}
                  </div>
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 20, fontWeight: 700, color: '#f5f5f0', letterSpacing: '-0.02em' }}>
                    {s.value}
                  </div>
                </div>
              ))}
            </div>

            {/* Belt bar */}
            <div style={{ marginBottom: 12 }}>
              <BeltBar belt={getBeltFromHex(headCoach.beltColorHex)} stripes={4} height={28} />
            </div>
            <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6b6b68' }}>
              {headCoach.beltName ?? 'Schwarzgurt'} · 4. Grad
            </div>
          </div>
        </div>
      )}

      {/* Body editorial section */}
      {headCoach && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: '200px 1fr 280px',
          gap: 40,
          padding: '56px 32px',
          borderTop: '1px solid rgba(245,245,240,0.08)',
        }}>
          {/* Left index */}
          <div>
            <div style={{ marginBottom: 24 }}>
              <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6b6b68', marginBottom: 8 }}>
                Lineage
              </div>
              <div style={{ fontFamily: 'var(--f-serif)', fontSize: 13, color: '#9a9a96', lineHeight: 1.6 }}>
                Mitsuyo Maeda<br />
                Carlos Gracie<br />
                Hélio Gracie<br />
                Royler Gracie
              </div>
            </div>
            <div>
              <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6b6b68', marginBottom: 8 }}>
                Spezialität
              </div>
              <div style={{ fontFamily: 'var(--f-serif)', fontSize: 13, color: '#9a9a96', lineHeight: 1.6 }}>
                {headCoach.specialization ?? 'Gi, No-Gi, Competition'}
              </div>
            </div>
          </div>

          {/* Center text with drop-cap */}
          <div className="prose-axis" style={{ color: '#d6d1c3' }}>
            <p>
              {headCoach.bio ??
                `${headCoach.name} begann seine Jiu-Jitsu-Reise vor über einem Jahrzehnt und hat seitdem Hunderte von Schülern auf ihrer eigenen Reise begleitet. Als Begründer von AXIS Jiu-Jitsu Wien verkörpert er die Philosophie der sanften Kunst: Technik über Kraft, Respekt über Ego, kontinuierliches Wachstum über kurzfristige Erfolge.`}
            </p>
            {/* Pull quote */}
            <blockquote style={{
              border: '2px solid #dc2626',
              background: 'rgba(220,38,38,0.06)',
              padding: '20px 24px',
              margin: '24px 0',
              fontStyle: 'italic',
            }}>
              <p style={{ fontFamily: 'var(--f-serif)', fontSize: 16, color: '#f5f5f0', lineHeight: 1.6, margin: 0 }}>
                &ldquo;Der Gi lehrt dich Geduld. No-Gi lehrt dich Geschwindigkeit. Beides zusammen macht dich zum kompletten Kämpfer.&rdquo;
              </p>
            </blockquote>
            {headCoach.achievements && (
              <p>{headCoach.achievements}</p>
            )}
          </div>

          {/* Right: schedule */}
          <div>
            <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6b6b68', marginBottom: 12 }}>
              Klassen diese Woche
            </div>
            {['Mo · Gi All-Level · 18:00', 'Di · No-Gi Beginner · 20:00', 'Do · Advanced · 19:00', 'Sa · Open Mat · 11:00'].map(cls => (
              <div key={cls} style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#f5f5f0', padding: '8px 0', borderBottom: '1px solid rgba(245,245,240,0.08)' }}>
                {cls}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Other coaches grid */}
      {otherCoaches.length > 0 && (
        <div style={{ padding: '56px 32px', borderTop: '1px solid rgba(245,245,240,0.08)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 40 }}>
            <span style={{ width: 18, height: 2, background: '#dc2626' }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#f5f5f0', fontWeight: 600 }}>
              Das Team
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 2 }}>
            {otherCoaches.slice(0, 4).map(coach => (
              <div key={coach.profileId}>
                <div className="ph" style={{ height: 280 }}>
                  <div className="ph-label">
                    <span>{coach.name}</span>
                    <span>FOTO</span>
                  </div>
                </div>
                <div style={{ padding: '16px 0' }}>
                  <div style={{
                    fontFamily: 'var(--f-display)',
                    fontSize: 22,
                    fontWeight: 900,
                    color: '#f5f5f0',
                    textTransform: 'uppercase',
                    letterSpacing: '-0.01em',
                    lineHeight: 0.9,
                    marginBottom: 6,
                  }}>
                    {coach.name}
                  </div>
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6b6b68', marginBottom: 10 }}>
                    {coach.beltName ?? 'Instruktor'}
                  </div>
                  <BeltBar belt={getBeltFromHex(coach.beltColorHex)} stripes={0} height={10} />
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 10 }}>
                    <div>
                      <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#6b6b68' }}>GÜRTEL</div>
                      <div style={{ fontFamily: 'var(--f-mono)', fontSize: 13, fontWeight: 700, color: '#f5f5f0' }}>{coach.beltName ?? '—'}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#6b6b68' }}>SPEZ.</div>
                      <div style={{ fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700, color: '#f5f5f0' }}>{coach.specialization ?? '—'}</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CTA */}
      <div style={{ padding: '56px 32px', borderTop: '1px solid rgba(245,245,240,0.08)', textAlign: 'center' }}>
        <a
          href="/trial"
          style={{
            display: 'inline-block',
            background: '#dc2626',
            color: '#f5f5f0',
            padding: '18px 56px',
            fontFamily: 'var(--f-mono)',
            fontSize: 12,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.2em',
            textDecoration: 'none',
          }}
        >
          Mit uns trainieren →
        </a>
      </div>
    </div>
  )
}
