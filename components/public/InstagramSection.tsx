import { getFeaturedInstagramPosts } from '@/app/actions/instagram'
import { InstagramPostGrid } from './InstagramPostGrid'

export async function InstagramSection() {
  const posts = await getFeaturedInstagramPosts(6)
  if (posts.length === 0) return null

  return (
    <section style={{ background: '#0a0a0a', padding: '80px 24px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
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
        <h2 style={{
          fontFamily: 'var(--f-display)',
          fontWeight: 900,
          fontSize: 'clamp(28px, 4vw, 52px)',
          textTransform: 'uppercase',
          letterSpacing: '-0.02em',
          color: '#f5f5f0',
          margin: '0 0 40px',
          lineHeight: 1,
        }}>
          Aus dem Gym
        </h2>

        <InstagramPostGrid posts={posts} />

        <div style={{ marginTop: 40 }}>
          <a
            href="/instagram"
            style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: '#dc2626',
              textDecoration: 'none',
            }}
          >
            Mehr auf Instagram →
          </a>
        </div>
      </div>
    </section>
  )
}
