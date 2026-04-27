import { getFeaturedInstagramPosts } from '@/app/actions/instagram'
import { InstagramGallery } from './InstagramGallery'

export async function InstagramSection() {
  const posts = await getFeaturedInstagramPosts(6)
  if (posts.length === 0) return null

  return <InstagramGallery posts={posts} />
}
