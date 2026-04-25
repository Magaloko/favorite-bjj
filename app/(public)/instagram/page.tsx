import { getPublishedInstagramPosts, getInstagramCategories } from '@/app/actions/instagram'
import { InstagramPostGrid } from '@/components/public/InstagramPostGrid'
import { InstagramCategoryFilter } from '@/components/public/InstagramCategoryFilter'
import { Suspense } from 'react'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Instagram | Favorite BJJ',
  description: 'Einblicke aus dem Training — Fotos und Reels der Favorite BJJ Academy Wien.',
}

interface Props {
  searchParams: Promise<{ category?: string }>
}

export default async function InstagramPage({ searchParams }: Props) {
  const { category = 'Alle' } = await searchParams

  const [posts, categoryList] = await Promise.all([
    getPublishedInstagramPosts(category),
    getInstagramCategories(),
  ])

  return (
    <main>
      {/* Hero */}
      <section style={{ background: '#0a0a0a', padding: '80px 24px 64px' }}>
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
          <h1 style={{
            fontFamily: 'var(--f-display)',
            fontWeight: 900,
            fontSize: 'clamp(40px, 7vw, 96px)',
            textTransform: 'uppercase',
            letterSpacing: '-0.02em',
            color: '#f5f5f0',
            margin: '0 0 20px',
            lineHeight: 1,
          }}>
            Aus dem Gym
          </h1>
          <p style={{
            fontFamily: 'var(--f-serif)',
            fontStyle: 'italic',
            fontSize: 18,
            color: '#9a9a96',
            maxWidth: 500,
            lineHeight: 1.65,
            margin: 0,
          }}>
            Training, Wettkämpfe und Momente aus der Favorite BJJ Academy.
          </p>
        </div>
      </section>

      {/* Filter + Grid */}
      <section style={{ background: '#111110', padding: '64px 24px 80px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <Suspense>
            <InstagramCategoryFilter categories={categoryList} current={category} />
          </Suspense>
          <InstagramPostGrid posts={posts} />
        </div>
      </section>
    </main>
  )
}
