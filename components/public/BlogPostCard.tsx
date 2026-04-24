import Link from 'next/link'
import Image from 'next/image'
import type { BlogPost } from '@/app/actions/blog'

const C = {
  crimson: '#dc2626', chalk: '#f5f5f0', muted: '#9a9a96',
  dim: '#8c8c89', ink: '#0a0a0a', border: 'rgba(245,245,240,0.15)',
}

export function BlogPostCard({ post }: { post: BlogPost }) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      style={{
        display: 'block', textDecoration: 'none',
        background: C.ink,
        borderTop: `3px solid ${C.crimson}`,
      }}
    >
      <div style={{ width: '100%', height: 160, overflow: 'hidden', position: 'relative', background: '#1a1a18' }}>
        {post.cover_image_url && (
          <Image
            src={post.cover_image_url}
            alt={post.title}
            fill
            style={{ objectFit: 'cover', filter: 'brightness(0.7)' }}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        )}
      </div>
      <div style={{ padding: '16px 16px 20px' }}>
        <p style={{ fontFamily: 'var(--f-mono)', fontSize: 8, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.2em', color: C.crimson, marginBottom: 6 }}>
          {post.category}
        </p>
        <h3 style={{ fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 900, color: C.chalk, textTransform: 'uppercase', letterSpacing: '-0.01em', lineHeight: 1.1, margin: '0 0 8px' }}>
          {post.title}
        </h3>
        <p style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: C.dim, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
          {post.reading_time_min ? `${post.reading_time_min} min` : ''}
        </p>
      </div>
    </Link>
  )
}
