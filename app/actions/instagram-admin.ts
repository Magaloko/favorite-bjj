'use server'

import { createClient } from '@/lib/supabase/server'
import { isOwnerLevel } from '@/lib/auth/roles'
import { revalidatePath } from 'next/cache'
import { parseInstagramEmbed } from '@/lib/instagram'

export interface InstagramPostAdmin {
  id: string
  embed_html: string
  permalink: string
  content_type: 'post' | 'reel'
  title: string
  description: string | null
  category: string | null
  is_featured: boolean
  sort_order: number
  published: boolean
  created_at: string
}

export interface InstagramPostInput {
  id?: string
  embed_html: string
  title: string
  description?: string | null
  category?: string | null
  is_featured?: boolean
  sort_order?: number
  published?: boolean
}

async function assertOwner(): Promise<{ userId: string } | { error: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Nicht eingeloggt.' }
  const { data: caller } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (!isOwnerLevel(caller?.role)) return { error: 'Keine Berechtigung.' }
  return { userId: user.id }
}

export async function getAdminInstagramPosts(): Promise<{ data: InstagramPostAdmin[] | null; error?: string }> {
  const check = await assertOwner()
  if ('error' in check) return { error: check.error, data: null }
  const supabase = await createClient()
  const { data, error } = await (supabase as any)
    .from('instagram_posts')
    .select('id, embed_html, permalink, content_type, title, description, category, is_featured, sort_order, published, created_at')
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: false })
  if (error) return { error: error.message, data: null }
  return { data }
}

export async function upsertInstagramPost(input: InstagramPostInput): Promise<{ success?: boolean; error?: string }> {
  const check = await assertOwner()
  if ('error' in check) return { error: check.error }

  const parsed = parseInstagramEmbed(input.embed_html)
  if (!parsed) return { error: 'Ungültiger Embed-Code. Bitte einen gültigen Instagram-Embed-Code einfügen.' }

  const supabase = await createClient()
  const { error } = await (supabase as any).from('instagram_posts').upsert({
    ...(input.id ? { id: input.id } : {}),
    embed_html: parsed.embed_html,
    permalink: parsed.permalink,
    content_type: parsed.content_type,
    title: input.title.trim(),
    description: input.description?.trim() || null,
    category: input.category?.trim() || null,
    is_featured: input.is_featured ?? false,
    sort_order: input.sort_order ?? 0,
    published: input.published ?? false,
  })

  if (error) return { error: error.message }
  revalidatePath('/instagram')
  revalidatePath('/')
  return { success: true }
}

export async function deleteInstagramPost(id: string): Promise<{ success?: boolean; error?: string }> {
  const check = await assertOwner()
  if ('error' in check) return { error: check.error }
  const supabase = await createClient()
  const { error } = await (supabase as any).from('instagram_posts').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/instagram')
  revalidatePath('/')
  return { success: true }
}

export async function togglePublished(id: string, published: boolean): Promise<{ success?: boolean; error?: string }> {
  const check = await assertOwner()
  if ('error' in check) return { error: check.error }
  const supabase = await createClient()
  const { error } = await (supabase as any).from('instagram_posts').update({ published }).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/instagram')
  revalidatePath('/')
  return { success: true }
}
