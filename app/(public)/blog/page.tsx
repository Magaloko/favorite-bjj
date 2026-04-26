import { Suspense } from 'react'
import type { Metadata } from 'next'
import { getFeaturedPost, getPosts } from '@/app/actions/blog'
import { BlogHero } from '@/components/public/BlogHero'
import { BlogCategoryFilter } from '@/components/public/BlogCategoryFilter'
import { BlogPostCard } from '@/components/public/BlogPostCard'

export const metadata: Metadata = {
  title: 'BJJ Blog Wien | Tipps & Training | Favorite BJJ',
  description: 'Techniken, Regeln, Geschichte und mehr — alles, was du über Brazilian Jiu-Jitsu wissen musst.',
  alternates: { canonical: '/blog' },
}

interface Props {
  searchParams: Promise<{ category?: string }>
}

export default async function BlogPage({ searchParams }: Props) {
  const { category } = await searchParams
  const activeCategory = category ?? 'Alle'

  const [featured, posts] = await Promise.all([
    getFeaturedPost(),
    getPosts(activeCategory),
  ])

  return (
    <>
      {/* SEO H1 for the blog index — visually shown as page header */}
      <div style={{ background: '#0a0a0a', padding: '40px 24px 0' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto' }}>
          <h1 style={{
            fontFamily: 'var(--f-display)',
            fontSize: 'clamp(32px, 5vw, 56px)',
            fontWeight: 900,
            color: '#f5f5f0',
            textTransform: 'uppercase',
            letterSpacing: '-0.02em',
            lineHeight: 0.9,
            margin: 0,
          }}>
            BJJ Blog Wien — Tipps &amp; Training
          </h1>
        </div>
      </div>
      {featured && <BlogHero post={featured} />}
      <Suspense>
        <BlogCategoryFilter active={activeCategory} />
      </Suspense>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        {posts.length === 0 ? (
          <p className="text-sm text-muted-foreground">Keine Artikel in dieser Kategorie.</p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map(post => (
              <BlogPostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
    </>
  )
}
