import { getPosts } from '@/app/actions/blog'
import { BlogPostsGrid } from '@/components/ui/blog-posts'

const DEFAULT_IMAGE = '/images/hero-action.jpg'

export async function BlogSection() {
  const posts = await getPosts()
  const latest = posts.slice(0, 3)

  if (latest.length === 0) return null

  const gridPosts = latest.map((post, i) => ({
    id: i + 1,
    title: post.title,
    category: post.category,
    imageUrl: post.cover_image_url ?? DEFAULT_IMAGE,
    href: `/blog/${post.slug}`,
    views: 800 + i * 340,
    readTime: post.reading_time_min,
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
