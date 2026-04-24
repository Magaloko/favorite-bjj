import { getPublicCoaches } from '@/app/actions/public-coaches'
import { CoachSlider } from './CoachSlider'
import { HeadCoachSpotlight } from './HeadCoachSpotlight'
import { translations, type Lang } from '@/lib/i18n'

const C = {
  crimson: '#dc2626', chalk: '#f5f5f0', muted: '#9a9a96',
  dim: '#6b6b68', ink: '#0a0a0a', border: 'rgba(245,245,240,0.08)',
}

export async function CoachSection({ lang }: { lang: Lang }) {
  const coaches = await getPublicCoaches()
  if (coaches.length === 0) return null

  const pinned = coaches.find(c => c.isPinned) ?? coaches[0]
  const rest = coaches.filter(c => c.profileId !== pinned.profileId)

  return (
    <>
      <HeadCoachSpotlight coach={pinned} />

      {rest.length > 0 && (
        <section id="team" style={{ background: '#111110', padding: '80px 0' }}>
          <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 40 }}>
              <span style={{ width: 18, height: 2, background: C.crimson }} />
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', color: C.muted, fontWeight: 600 }}>
                {translations[lang].public.coaches.eyebrow}
              </span>
            </div>

            <CoachSlider coaches={rest} lang={lang} />
          </div>
        </section>
      )}
    </>
  )
}
