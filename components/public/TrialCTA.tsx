import Link from 'next/link'
import { translations, type Lang } from '@/lib/i18n'

const C = {
  crimson: '#dc2626', chalk: 'var(--pub-text)', muted: 'var(--pub-muted)',
  dim: 'var(--pub-dim)', border: 'var(--pub-border-lg)',
}

export function TrialCTA({ lang }: { lang: Lang }) {
  const t = translations[lang].public.trialCta
  return (
    <section style={{ background: C.crimson, padding: '80px 0', position: 'relative', overflow: 'hidden' }}>
      {/* Subtle texture grid */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        backgroundImage: 'linear-gradient(var(--pub-card-bg) 1px, transparent 1px), linear-gradient(90deg, var(--pub-card-bg) 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }} />

      <div style={{ position: 'relative', maxWidth: 720, margin: '0 auto', padding: '0 24px', textAlign: 'center' }}>
        <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700, letterSpacing: '0.5em', textTransform: 'uppercase', color: 'rgba(245,245,240,0.5)', marginBottom: 20 }}>
          {t.eyebrow}
        </div>

        <h2 style={{
          fontFamily: 'var(--f-display)', fontSize: 'clamp(48px, 10vw, 96px)',
          fontWeight: 900, color: C.chalk, textTransform: 'uppercase',
          letterSpacing: '-0.03em', lineHeight: 0.88, margin: '0 0 24px',
        }}>
          {t.heading}
        </h2>

        <p style={{ fontFamily: 'var(--f-display)', fontSize: 'clamp(16px, 2.5vw, 22px)', fontWeight: 700, color: C.chalk, textTransform: 'uppercase', marginBottom: 8 }}>
          {t.subtext}
        </p>
        <p style={{ fontFamily: 'var(--f-mono)', fontSize: 12, color: 'rgba(245,245,240,0.65)', lineHeight: 1.6, marginBottom: 36 }}>
          {t.descriptive}
        </p>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, maxWidth: 320, margin: '0 auto 36px' }}>
          <span style={{ flex: 1, height: 1, background: C.border }} />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8, fontWeight: 700, letterSpacing: '0.4em', textTransform: 'uppercase', color: 'rgba(245,245,240,0.4)', whiteSpace: 'nowrap' }}>
            {t.levelsWelcome}
          </span>
          <span style={{ flex: 1, height: 1, background: C.border }} />
        </div>

        <Link
          href="/trial"
          style={{
            display: 'inline-block', background: C.chalk,
            padding: '18px 48px',
            fontFamily: 'var(--f-mono)', fontSize: 11, fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.22em',
            color: C.crimson, textDecoration: 'none',
          }}
        >
          {t.button}
        </Link>

        <p style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: 'rgba(245,245,240,0.35)', marginTop: 24, letterSpacing: '0.08em' }}>
          Johannagasse 29-35/15/R02, 1040 Wien · @favorite.jiujitsu.academy
        </p>
      </div>
    </section>
  )
}
