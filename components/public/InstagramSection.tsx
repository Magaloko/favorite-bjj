import { getFeaturedInstagramPosts } from '@/app/actions/instagram'
import { InstagramSlider } from './InstagramSlider'

export async function InstagramSection() {
  const posts = await getFeaturedInstagramPosts(6)
  if (posts.length === 0) return null

  return (
    <section style={{ background: 'var(--pub-bg)', padding: '80px 0' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', paddingLeft: 24, paddingRight: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <div style={{ width: 18, height: 2, background: '#dc2626' }} />
          <p style={{
            fontFamily: 'var(--f-mono)',
            fontSize: 10,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: '#dc2626',
            margin: 0,
          }}>
            Instagram
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 32 }}>
          <h2 style={{
            fontFamily: 'var(--f-display)',
            fontWeight: 900,
            fontSize: 'clamp(28px, 4vw, 52px)',
            textTransform: 'uppercase',
            letterSpacing: '-0.02em',
            color: 'var(--pub-text)',
            margin: 0,
            lineHeight: 1,
          }}>
            Aus dem Gym
          </h2>
          <a
            href="/instagram"
            style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: '#dc2626',
              textDecoration: 'none',
              flexShrink: 0,
              marginLeft: 24,
            }}
          >
            Alle Posts →
          </a>
        </div>
      </div>

      {/* Slider bleeds past container padding for edge-to-edge feel */}
      <div style={{ paddingLeft: 24 }}>
        <InstagramSlider posts={posts} />
      </div>
    </section>
  )
}
