import { getPosts } from '@/app/actions/blog'
import Image from 'next/image'
import Link from 'next/link'

const C = {
  crimson: '#dc2626', chalk: 'var(--pub-text)', muted: 'var(--pub-muted)',
  dim: 'var(--pub-dim2)', ink: 'var(--pub-bg)', border: 'var(--pub-border-lg)',
}

const DEFAULT_IMAGE = '/images/hero-action.jpg'

export async function BlogSection() {
  const posts = await getPosts()
  const latest = posts.slice(0, 3)
  if (latest.length === 0) return null

  const [featured, ...rest] = latest

  return (
    <section style={{ background: 'var(--pub-surface)', padding: '80px 0' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16, marginBottom: 40 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ width: 18, height: 2, background: C.crimson }} />
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', color: C.muted, fontWeight: 600 }}>
                Journal
              </span>
            </div>
            <h2 style={{
              fontFamily: 'var(--f-display)', fontSize: 'clamp(36px, 5vw, 64px)',
              fontWeight: 900, color: C.chalk, textTransform: 'uppercase',
              letterSpacing: '-0.02em', lineHeight: 0.9, margin: 0,
            }}>
              Aus dem Blog.
            </h2>
          </div>
          <Link href="/blog" style={{
            fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.18em',
            color: C.crimson, textDecoration: 'none',
          }}>
            Alle Artikel →
          </Link>
        </div>

        {/* Grid: featured large + 2 smaller */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gridTemplateRows: 'auto', gap: 1, background: C.border }} className="grid-cols-1 md:grid-cols-2">

          {/* Featured post */}
          {featured && (
            <Link
              href={`/blog/${featured.slug}`}
              style={{ display: 'block', position: 'relative', minHeight: 480, overflow: 'hidden', textDecoration: 'none', gridRow: 'span 2' }}
            >
              <Image
                src={featured.cover_image_url ?? DEFAULT_IMAGE}
                alt={featured.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                style={{ objectFit: 'cover', filter: 'brightness(0.5)' }}
              />
              <div style={{
                position: 'absolute', inset: 0,
                background: 'linear-gradient(to top, rgba(10,10,10,0.95) 0%, rgba(10,10,10,0.3) 60%, transparent 100%)',
                display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
                padding: '32px 28px',
              }}>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: C.crimson, marginBottom: 10 }}>
                  {featured.category}
                </div>
                <h3 style={{ fontFamily: 'var(--f-display)', fontSize: 'clamp(24px, 3vw, 36px)', fontWeight: 900, color: C.chalk, textTransform: 'uppercase', letterSpacing: '-0.01em', lineHeight: 1.1, margin: '0 0 12px' }}>
                  {featured.title}
                </h3>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  {featured.reading_time_min ? `${featured.reading_time_min} min lesen` : ''}
                </div>
              </div>
            </Link>
          )}

          {/* Secondary posts */}
          {rest.map(post => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              style={{ display: 'flex', textDecoration: 'none', background: C.ink, overflow: 'hidden' }}
            >
              <div style={{ position: 'relative', width: 120, flexShrink: 0 }}>
                <Image
                  src={post.cover_image_url ?? DEFAULT_IMAGE}
                  alt={post.title}
                  fill
                  sizes="120px"
                  style={{ objectFit: 'cover', filter: 'brightness(0.6)' }}
                />
              </div>
              <div style={{ padding: '20px 20px', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 8 }}>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.crimson }}>
                  {post.category}
                </div>
                <h3 style={{ fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 900, color: C.chalk, textTransform: 'uppercase', letterSpacing: '-0.01em', lineHeight: 1.2, margin: 0 }}>
                  {post.title}
                </h3>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: C.dim, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  {post.reading_time_min ? `${post.reading_time_min} min` : ''}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
