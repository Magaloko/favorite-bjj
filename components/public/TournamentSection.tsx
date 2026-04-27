import { getPublicTournaments } from '@/app/actions/public-tournaments'
import { TournamentCard } from './TournamentCard'
import { translations, type Lang } from '@/lib/i18n'

const C = {
  crimson: '#dc2626', chalk: 'var(--pub-text)', muted: 'var(--pub-muted)',
  ink: 'var(--pub-bg)', border: 'var(--pub-border)',
}

export async function TournamentSection({ lang }: { lang: Lang }) {
  const tournaments = await getPublicTournaments()
  if (tournaments.length === 0) return null

  const tt = translations[lang].public.tournaments

  return (
    <section id="turniere" style={{ background: 'var(--pub-surface)', padding: '80px 0' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <span style={{ width: 18, height: 2, background: C.crimson }} />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', color: C.muted, fontWeight: 600 }}>
            {tt.eyebrow}
          </span>
        </div>

        <h2 style={{
          fontFamily: 'var(--f-display)', fontSize: 'clamp(36px, 5vw, 64px)',
          fontWeight: 900, color: C.chalk, textTransform: 'uppercase',
          letterSpacing: '-0.02em', lineHeight: 0.9, margin: '0 0 40px',
        }}>
          {tt.heading}
        </h2>

        <div style={{ display: 'grid', gap: 1, background: C.border }} className="grid-cols-1 md:grid-cols-2">
          {tournaments.map((t, i) => (
            <TournamentCard key={t.id} tournament={t} index={i} lang={lang} />
          ))}
        </div>
      </div>
    </section>
  )
}
