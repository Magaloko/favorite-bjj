/**
 * FeaturedGyms — apex-only carousel/grid of active gyms on the platform.
 * For now shows all active gyms from DB. Later: editorial selection,
 * featured ordering, regional filtering.
 */

import { createClient } from '@/lib/supabase/server'

interface GymCard {
  id: string
  slug: string
  name: string
  sport: string
  city: string | null
  country: string | null
}

const SPORT_LABEL: Record<string, string> = {
  bjj: 'Brazilian Jiu-Jitsu',
  mma: 'MMA',
  wrestling: 'Wrestling',
  kickboxing: 'Kickboxing',
  grappling: 'Grappling',
  boxing: 'Boxen',
  judo: 'Judo',
  karate: 'Karate',
}

async function loadFeaturedGyms(excludeSlug?: string): Promise<GymCard[]> {
  const supabase = await createClient()
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let query = (supabase as any)
    .from('gyms')
    .select('id, slug, name, sport, status')
    .eq('status', 'active')
    .order('created_at', { ascending: true })
    .limit(12)
  if (excludeSlug) query = query.neq('slug', excludeSlug)
  const { data: gyms } = await query

  if (!gyms || gyms.length === 0) return []

  // Pull city per gym from gym_settings
  const ids = gyms.map((g: { id: string }) => g.id)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data: settings } = await (supabase as any)
    .from('gym_settings')
    .select('gym_id, city, country')
    .in('gym_id', ids)

  const cityByGym = new Map<string, { city: string | null; country: string | null }>()
  for (const s of (settings ?? []) as { gym_id: string; city: string | null; country: string | null }[]) {
    cityByGym.set(s.gym_id, { city: s.city, country: s.country })
  }

  return gyms.map((g: { id: string; slug: string; name: string; sport: string }) => ({
    id: g.id,
    slug: g.slug,
    name: g.name,
    sport: g.sport,
    city: cityByGym.get(g.id)?.city ?? null,
    country: cityByGym.get(g.id)?.country ?? null,
  }))
}

export async function FeaturedGyms({ excludeSlug }: { excludeSlug?: string } = {}) {
  const gyms = await loadFeaturedGyms(excludeSlug)
  if (gyms.length === 0) return null

  return (
    <section
      style={{
        background: '#0a0a0a',
        padding: '120px 24px',
        borderTop: '1px solid rgba(245,245,240,0.06)',
      }}
    >
      <div style={{ maxWidth: 1120, margin: '0 auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{ width: 18, height: 2, background: '#dc2626' }} />
          <p
            style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 10,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              color: '#dc2626',
              fontWeight: 700,
              margin: 0,
            }}
          >
            Gyms auf der Plattform
          </p>
        </div>

        <h2
          style={{
            fontFamily: 'var(--f-display)',
            fontSize: 'clamp(36px, 5vw, 72px)',
            fontWeight: 900,
            color: '#f5f5f0',
            textTransform: 'uppercase',
            letterSpacing: '-0.02em',
            lineHeight: 0.95,
            margin: '0 0 64px',
          }}
        >
          Trainier{' '}
          <span style={{ color: '#dc2626' }}>hier</span>.
        </h2>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: 16,
          }}
        >
          {gyms.map(gym => {
            const sportLabel = SPORT_LABEL[gym.sport] ?? gym.sport.toUpperCase()
            const location = [gym.city, gym.country].filter(Boolean).join(', ')
            return (
              <a
                key={gym.id}
                href={`https://${gym.slug}.favbjj.at`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'block',
                  padding: '28px 24px',
                  background: 'rgba(245,245,240,0.02)',
                  border: '1px solid rgba(245,245,240,0.08)',
                  textDecoration: 'none',
                  transition: 'border-color 0.15s',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--f-mono)',
                    fontSize: 10,
                    letterSpacing: '0.18em',
                    color: '#dc2626',
                    fontWeight: 700,
                    marginBottom: 12,
                  }}
                >
                  {sportLabel}
                </div>
                <h3
                  style={{
                    fontFamily: 'var(--f-display)',
                    fontSize: 24,
                    fontWeight: 900,
                    color: '#f5f5f0',
                    textTransform: 'uppercase',
                    letterSpacing: '-0.01em',
                    margin: '0 0 8px',
                    lineHeight: 1.1,
                  }}
                >
                  {gym.name}
                </h3>
                {location && (
                  <p
                    style={{
                      fontFamily: 'var(--f-mono)',
                      fontSize: 12,
                      color: '#9a9a96',
                      margin: 0,
                    }}
                  >
                    {location}
                  </p>
                )}
                <div
                  style={{
                    marginTop: 20,
                    fontFamily: 'var(--f-mono)',
                    fontSize: 10,
                    letterSpacing: '0.16em',
                    color: '#dc2626',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                  }}
                >
                  Zum Gym →
                </div>
              </a>
            )
          })}
        </div>
      </div>
    </section>
  )
}
