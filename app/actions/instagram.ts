'use server'

import { createClient } from '@/lib/supabase/server'

export interface InstagramPostPublic {
  id: string
  embed_html: string
  title: string
  permalink: string
  content_type: 'post' | 'reel'
  category: string | null
}

export async function getPublishedInstagramPosts(category?: string): Promise<InstagramPostPublic[]> {
  const supabase = await createClient()
  const query = (supabase as any)
    .from('instagram_posts')
    .select('id, embed_html, title, permalink, content_type, category')
    .eq('published', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false })

  if (category && category !== 'Alle') {
    query.eq('category', category)
  }

  const { data } = await query
  return data ?? []
}

export async function getInstagramCategories(): Promise<string[]> {
  const supabase = await createClient()
  const { data } = await (supabase as any)
    .from('instagram_posts')
    .select('category')
    .eq('published', true)
    .not('category', 'is', null)

  const unique = [...new Set((data ?? []).map((r: any) => r.category).filter(Boolean))] as string[]
  return unique
}

export async function getFeaturedInstagramPosts(limit = 6): Promise<InstagramPostPublic[]> {
  const supabase = await createClient()
  const { data } = await (supabase as any)
    .from('instagram_posts')
    .select('id, embed_html, title, permalink, content_type, category')
    .eq('published', true)
    .eq('is_featured', true)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false })
    .limit(limit)

  return data ?? []
}
