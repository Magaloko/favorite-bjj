import Link from 'next/link'
import type { BlogPost } from '@/app/actions/blog'

const C = {
  crimson: '#dc2626', chalk: '#f5f5f0', muted: '#9a9a96',
  border: 'rgba(245,245,240,0.15)',
}

export function BlogHero({ post }: { post: BlogPost }) {
  return (
    <div style={{ background: C.crimson, padding: '48px 24px' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto' }}>
        <p style={{ fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.22em', color: 'rgba(245,245,240,0.6)', marginBottom: 12 }}>
          Featured · {post.category}{post.reading_time_min ? ` · ${post.reading_time_min} min` : ''}
        </p>
        <h1 style={{
          fontFamily: 'var(--f-display)', fontSize: 'clamp(28px, 5vw, 56px)',
          fontWeight: 900, color: C.chalk, textTransform: 'uppercase',
          letterSpacing: '-0.02em', lineHeight: 0.9, margin: '0 0 16px',
          maxWidth: 800,
        }}>
          {post.title}
        </h1>
        {post.excerpt && (
          <p style={{ fontFamily: 'var(--f-mono)', fontSize: 13, color: 'rgba(245,245,240,0.75)', lineHeight: 1.6, maxWidth: 600, marginBottom: 24 }}>
            {post.excerpt}
          </p>
        )}
        <Link
          href={`/blog/${post.slug}`}
          style={{
            display: 'inline-block', background: C.chalk,
            padding: '14px 32px',
            fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.18em',
            color: C.crimson, textDecoration: 'none',
          }}
        >
          Artikel lesen →
        </Link>
      </div>
    </div>
  )
}
