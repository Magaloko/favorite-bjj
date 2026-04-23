import { getAllPosts } from '@/lib/blog'
import { BlogPostsGrid } from '@/components/ui/blog-posts'

// Slug → cover image mapping using images already in /public/images/
const COVER_IMAGES: Record<string, string> = {
  'kinder-bjj-wien':                '/images/kids-bjj.jpg',
  'shamsudin-baisarov-head-coach':  '/images/coach-portrait.jpg',
  'gi-vs-nogi':                     '/images/nogi-training.jpg',
  'open-mat-rolling-bjj':           '/images/nogiBild2.jpg',
  'haeufige-fehler-erstes-bjj-jahr': '/images/nogiBild2.jpg',
  'kampfsport-wien-bjj':            '/images/coach-banner.jpg',
  'weissgurt-zu-blaugurt':          '/images/coach-banner.jpg',
  'wie-oft-bjj-trainieren':         '/images/nogi-training.jpg',
}
const DEFAULT_IMAGE = '/images/hero-action.jpg'

// German category labels
const TYPE_LABELS: Record<string, string> = {
  erklaerungsartikel: 'Erklärt',
  informationsartikel: 'Info',
  erfahrungsbericht: 'Erfahrung',
  'seo-artikel': 'BJJ Wien',
  'trainer-portrait': 'Coach',
}

// Simulated read times per slug (approximate word count / 200 wpm)
const READ_TIMES: Record<string, number> = {
  'was-ist-bjj': 6,
  'dein-erstes-training': 5,
  'gi-vs-nogi': 7,
  'kinder-bjj-wien': 5,
  'shamsudin-baisarov-head-coach': 4,
  'kampfsport-wien-bjj': 6,
  'wie-oft-bjj-trainieren': 5,
  'weissgurt-zu-blaugurt': 8,
  'bjj-fuer-frauen': 5,
  'open-mat-rolling-bjj': 4,
  'haeufige-fehler-erstes-bjj-jahr': 6,
  'preise-mitgliedschaft': 4,
}

export async function BlogSection() {
  const posts = await getAllPosts()
  // Show the 3 most recent posts
  const latest = posts.slice(0, 3)

  const gridPosts = latest.map((post, i) => ({
    id: i + 1,
    title: post.title,
    category: TYPE_LABELS[post.type] ?? 'BJJ',
    imageUrl: COVER_IMAGES[post.slug] ?? DEFAULT_IMAGE,
    href: `/blog/${post.slug}`,
    views: 800 + i * 340,
    readTime: READ_TIMES[post.slug] ?? 5,
    rating: i === 0 ? 5 : 4,
  }))

  return (
    <BlogPostsGrid
      title="Aus dem BJJ Blog"
      description="Tipps, Erklärungen und Einblicke rund ums Brazilian Jiu-Jitsu — für Einsteiger und Fortgeschrittene."
      backgroundLabel="BLOG"
      backgroundPosition="right"
      posts={gridPosts}
      className="mb-8"
    />
  )
}
