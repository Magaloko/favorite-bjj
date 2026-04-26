# Instagram Content Module — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a CMS-managed Instagram embed system — admin pastes official embed code, system auto-extracts permalink and content_type, owner enriches metadata, public `/instagram` page with category filter, landing page widget with featured posts.

**Architecture:** New `instagram_posts` Supabase table. Pure `parseInstagramEmbed` utility extracts permalink/content_type from blockquote HTML. Admin slide-out form follows `ClassTypeForm` pattern. Public page renders blockquotes server-side, `InstagramPostGrid` client component calls `instgrm.Embeds.process()` in useEffect. `embed.js` loaded once in public layout via `next/script lazyOnload`.

**Tech Stack:** Next.js 15 App Router, Supabase PostgreSQL, Vitest, inline styles matching existing design tokens (Archivo Narrow, JetBrains Mono, Newsreader, `#0a0a0a`/`#dc2626` palette).

---

## File Structure

**Create:**
- `lib/instagram.ts` — `parseInstagramEmbed` pure utility (testable)
- `lib/__tests__/instagram.test.ts` — unit tests for the parser
- `app/actions/instagram.ts` — public queries
- `app/actions/instagram-admin.ts` — admin CRUD + assertOwner
- `components/public/InstagramPostGrid.tsx` — `'use client'` embed processor
- `components/public/InstagramCategoryFilter.tsx` — URL-based category filter
- `components/public/InstagramSection.tsx` — landing page widget (Server Component)
- `app/(public)/instagram/page.tsx` — public /instagram page
- `components/admin/InstagramPostForm.tsx` — slide-out form with embed parser
- `components/admin/InstagramPostTable.tsx` — table + form state
- `app/(admin)/admin/instagram/page.tsx` — admin page (owner-only)

**Modify:**
- `types/supabase.ts` — add `instagram_posts` Row/Insert
- `app/(public)/layout.tsx` — add `<Script src="embed.js" strategy="lazyOnload" />`
- `app/(public)/page.tsx` — add `<InstagramSection />` after `<BlogSection />`
- `components/admin/AdminNav.tsx` — add Instagram to `getContentItems`

---

## Task 1: DB Migration

**Files:**
- Run SQL in Supabase dashboard

- [ ] **Step 1: Run the migration SQL**

```sql
CREATE TABLE instagram_posts (
  id           uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  embed_html   text        NOT NULL,
  permalink    text        NOT NULL UNIQUE,
  content_type text        NOT NULL CHECK (content_type IN ('post', 'reel')),
  title        text        NOT NULL,
  description  text,
  category     text,
  is_featured  boolean     NOT NULL DEFAULT false,
  sort_order   int         NOT NULL DEFAULT 0,
  published    boolean     NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now()
);
```

- [ ] **Step 2: Verify**

```sql
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'instagram_posts'
ORDER BY ordinal_position;
```

Expected: 11 rows.

---

## Task 2: Embed Parser Utility + TypeScript Types

**Files:**
- Create: `lib/instagram.ts`
- Create: `lib/__tests__/instagram.test.ts`
- Modify: `types/supabase.ts`

- [ ] **Step 1: Write the failing tests**

Create `lib/__tests__/instagram.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { parseInstagramEmbed } from '../instagram'

const SAMPLE_POST_EMBED = `<blockquote class="instagram-media" data-instgrm-captioned data-instgrm-permalink="https://www.instagram.com/p/ABC123/?utm_source=ig_embed&amp;utm_campaign=loading" data-instgrm-version="14"> </blockquote>
<script async src="//www.instagram.com/embed.js"></script>`

const SAMPLE_REEL_EMBED = `<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/reel/XYZ789/?utm_source=ig_embed" data-instgrm-version="14"> </blockquote>
<script async src="//www.instagram.com/embed.js"></script>`

const SAMPLE_TV_EMBED = `<blockquote class="instagram-media" data-instgrm-permalink="https://www.instagram.com/tv/DEF456/?utm_source=ig_embed" data-instgrm-version="14"> </blockquote>`

describe('parseInstagramEmbed', () => {
  it('extracts permalink from a post embed, strips UTM params', () => {
    const result = parseInstagramEmbed(SAMPLE_POST_EMBED)
    expect(result).not.toBeNull()
    expect(result!.permalink).toBe('https://www.instagram.com/p/ABC123/')
  })

  it('strips the <script> tag from embed_html', () => {
    const result = parseInstagramEmbed(SAMPLE_POST_EMBED)
    expect(result!.embed_html).not.toContain('<script')
    expect(result!.embed_html).toContain('<blockquote')
  })

  it('detects content_type post for /p/ URLs', () => {
    const result = parseInstagramEmbed(SAMPLE_POST_EMBED)
    expect(result!.content_type).toBe('post')
  })

  it('detects content_type reel for /reel/ URLs', () => {
    const result = parseInstagramEmbed(SAMPLE_REEL_EMBED)
    expect(result!.content_type).toBe('reel')
  })

  it('detects content_type reel for /tv/ URLs', () => {
    const result = parseInstagramEmbed(SAMPLE_TV_EMBED)
    expect(result!.content_type).toBe('reel')
  })

  it('returns null for non-Instagram embed input', () => {
    expect(parseInstagramEmbed('<div>not an embed</div>')).toBeNull()
    expect(parseInstagramEmbed('')).toBeNull()
    expect(parseInstagramEmbed('<blockquote>no permalink attr</blockquote>')).toBeNull()
  })
})
```

- [ ] **Step 2: Run tests to confirm they fail**

```bash
cd D:\favorite-bjj && npx vitest run lib/__tests__/instagram.test.ts
```

Expected: FAIL — "Cannot find module '../instagram'"

- [ ] **Step 3: Implement `lib/instagram.ts`**

```ts
export interface ParsedInstagramEmbed {
  embed_html: string
  permalink: string
  content_type: 'post' | 'reel'
}

export function parseInstagramEmbed(raw: string): ParsedInstagramEmbed | null {
  if (!raw.includes('<blockquote')) return null

  const permalinkMatch = raw.match(/data-instgrm-permalink="([^"]+)"/)
  if (!permalinkMatch) return null

  let url: URL
  try {
    url = new URL(permalinkMatch[1].replace(/&amp;/g, '&'))
  } catch {
    return null
  }

  const permalink = url.origin + url.pathname
  const content_type: 'post' | 'reel' = /\/(reel|tv)\//.test(permalink) ? 'reel' : 'post'

  // Strip <script> tags — embed.js is loaded globally
  const embed_html = raw.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '').trim()

  return { embed_html, permalink, content_type }
}
```

- [ ] **Step 4: Run tests to confirm they pass**

```bash
cd D:\favorite-bjj && npx vitest run lib/__tests__/instagram.test.ts
```

Expected: 6/6 PASS

- [ ] **Step 5: Add `instagram_posts` to `types/supabase.ts`**

Read `types/supabase.ts`. Find the closing `}` of the `Tables` object (after the last table entry, before `Views:`) and add:

```ts
      instagram_posts: {
        Row: {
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
        Insert: {
          id?: string
          embed_html: string
          permalink: string
          content_type: 'post' | 'reel'
          title: string
          description?: string | null
          category?: string | null
          is_featured?: boolean
          sort_order?: number
          published?: boolean
          created_at?: string
        }
        Update: Partial<Database['public']['Tables']['instagram_posts']['Insert']>
        Relationships: []
      }
```

- [ ] **Step 6: TypeScript check**

```bash
cd D:\favorite-bjj && npx tsc --noEmit 2>&1
```

Expected: no errors.

- [ ] **Step 7: Commit**

```bash
cd D:\favorite-bjj
git add lib/instagram.ts lib/__tests__/instagram.test.ts types/supabase.ts
git commit -m "feat(instagram): add embed parser utility and supabase types"
```

---

## Task 3: Public Server Actions

**Files:**
- Create: `app/actions/instagram.ts`

- [ ] **Step 1: Create `app/actions/instagram.ts`**

```ts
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
```

- [ ] **Step 2: TypeScript check**

```bash
cd D:\favorite-bjj && npx tsc --noEmit 2>&1
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
cd D:\favorite-bjj
git add app/actions/instagram.ts
git commit -m "feat(instagram): add public server actions"
```

---

## Task 4: Admin Server Actions

**Files:**
- Create: `app/actions/instagram-admin.ts`

- [ ] **Step 1: Create `app/actions/instagram-admin.ts`**

```ts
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
```

- [ ] **Step 2: TypeScript check**

```bash
cd D:\favorite-bjj && npx tsc --noEmit 2>&1
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
cd D:\favorite-bjj
git add app/actions/instagram-admin.ts
git commit -m "feat(instagram): add admin server actions"
```

---

## Task 5: `InstagramPostGrid` Component

**Files:**
- Create: `components/public/InstagramPostGrid.tsx`

- [ ] **Step 1: Create the component**

```tsx
'use client'

import { useEffect } from 'react'
import type { InstagramPostPublic } from '@/app/actions/instagram'

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } }
  }
}

interface Props {
  posts: InstagramPostPublic[]
}

export function InstagramPostGrid({ posts }: Props) {
  useEffect(() => {
    if (typeof window !== 'undefined' && window.instgrm) {
      window.instgrm.Embeds.process()
    }
  }, [posts])

  if (posts.length === 0) {
    return (
      <p style={{
        fontFamily: 'var(--f-mono)',
        fontSize: 12,
        color: '#6b6b68',
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        padding: '48px 0',
      }}>
        Keine Posts gefunden.
      </p>
    )
  }

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
      gap: 24,
    }}>
      {posts.map(p => (
        <div key={p.id} dangerouslySetInnerHTML={{ __html: p.embed_html }} />
      ))}
    </div>
  )
}
```

- [ ] **Step 2: TypeScript check**

```bash
cd D:\favorite-bjj && npx tsc --noEmit 2>&1
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
cd D:\favorite-bjj
git add components/public/InstagramPostGrid.tsx
git commit -m "feat(instagram): add InstagramPostGrid client component"
```

---

## Task 6: `InstagramCategoryFilter` Component

**Files:**
- Create: `components/public/InstagramCategoryFilter.tsx`

- [ ] **Step 1: Create the component**

Mirror the pattern from `components/public/BlogCategoryFilter.tsx` exactly.

```tsx
'use client'

import { useRouter, useSearchParams, usePathname } from 'next/navigation'

interface Props {
  categories: string[]
  current: string
}

export function InstagramCategoryFilter({ categories, current }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  function handleSelect(cat: string) {
    const params = new URLSearchParams(searchParams.toString())
    if (cat === 'Alle') {
      params.delete('category')
    } else {
      params.set('category', cat)
    }
    router.push(`${pathname}?${params.toString()}`)
  }

  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 40 }}>
      {['Alle', ...categories].map(cat => {
        const isActive = cat === 'Alle' ? current === 'Alle' : current === cat
        return (
          <button
            key={cat}
            onClick={() => handleSelect(cat)}
            style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 10,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              padding: '6px 16px',
              border: isActive ? '1px solid #dc2626' : '1px solid rgba(245,245,240,0.15)',
              background: isActive ? '#dc2626' : 'transparent',
              color: isActive ? '#f5f5f0' : '#9a9a96',
              cursor: 'pointer',
              borderRadius: 2,
            }}
          >
            {cat}
          </button>
        )
      })}
    </div>
  )
}
```

- [ ] **Step 2: TypeScript check**

```bash
cd D:\favorite-bjj && npx tsc --noEmit 2>&1
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
cd D:\favorite-bjj
git add components/public/InstagramCategoryFilter.tsx
git commit -m "feat(instagram): add InstagramCategoryFilter component"
```

---

## Task 7: `InstagramSection` Widget + Layout + Homepage

**Files:**
- Create: `components/public/InstagramSection.tsx`
- Modify: `app/(public)/layout.tsx`
- Modify: `app/(public)/page.tsx`

- [ ] **Step 1: Create `components/public/InstagramSection.tsx`**

```tsx
import { getFeaturedInstagramPosts } from '@/app/actions/instagram'
import { InstagramPostGrid } from './InstagramPostGrid'

export async function InstagramSection() {
  const posts = await getFeaturedInstagramPosts(6)
  if (posts.length === 0) return null

  return (
    <section style={{ background: '#0a0a0a', padding: '80px 24px' }}>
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
        <h2 style={{
          fontFamily: 'var(--f-display)',
          fontWeight: 900,
          fontSize: 'clamp(28px, 4vw, 52px)',
          textTransform: 'uppercase',
          letterSpacing: '-0.02em',
          color: '#f5f5f0',
          margin: '0 0 40px',
          lineHeight: 1,
        }}>
          Aus dem Gym
        </h2>

        <InstagramPostGrid posts={posts} />

        <div style={{ marginTop: 40 }}>
          <a
            href="/instagram"
            style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: '#dc2626',
              textDecoration: 'none',
            }}
          >
            Mehr auf Instagram →
          </a>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Add `embed.js` to `app/(public)/layout.tsx`**

Read the file. Add `Script` import and the script tag:

```tsx
import { cookies } from 'next/headers'
import Script from 'next/script'
import { NavBar } from '@/components/public/NavBar'
import { Footer } from '@/components/public/Footer'
import { CookieBanner } from '@/components/public/CookieBanner'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import { getEnabledNavPages } from '@/lib/nav-pages'

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const rawLang = (await cookies()).get('lang')?.value
  const lang = resolveLang(rawLang)
  const enabledPages = await getEnabledNavPages()

  return (
    <>
      <NavBar currentLang={lang} enabledPages={enabledPages} />
      <main style={{ paddingTop: 64 }}>{children}</main>
      <Footer lang={lang} />
      <CookieBanner lang={lang} />
      <Script src="https://www.instagram.com/embed.js" strategy="lazyOnload" />
    </>
  )
}
```

- [ ] **Step 3: Add `InstagramSection` to `app/(public)/page.tsx`**

Read `app/(public)/page.tsx`. Find `<BlogSection />` and add `<InstagramSection />` after it:

```tsx
import { InstagramSection } from '@/components/public/InstagramSection'
// (add to existing imports)

// In the JSX, after <BlogSection />:
<BlogSection />
<InstagramSection />
<TrialCTA ... />
```

- [ ] **Step 4: TypeScript check**

```bash
cd D:\favorite-bjj && npx tsc --noEmit 2>&1
```

Expected: no errors.

- [ ] **Step 5: Commit**

```bash
cd D:\favorite-bjj
git add components/public/InstagramSection.tsx app/(public)/layout.tsx "app/(public)/page.tsx"
git commit -m "feat(instagram): add InstagramSection widget, embed.js script, homepage integration"
```

---

## Task 8: Public `/instagram` Page

**Files:**
- Create: `app/(public)/instagram/page.tsx`

- [ ] **Step 1: Create the page**

```tsx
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
```

- [ ] **Step 2: TypeScript check**

```bash
cd D:\favorite-bjj && npx tsc --noEmit 2>&1
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
cd D:\favorite-bjj
git add "app/(public)/instagram/page.tsx"
git commit -m "feat(instagram): add public /instagram page with category filter"
```

---

## Task 9: `InstagramPostForm` Component

**Files:**
- Create: `components/admin/InstagramPostForm.tsx`

- [ ] **Step 1: Create the form**

This follows the `ClassTypeForm` slide-out panel pattern exactly (fixed right sidebar, `useTransition`, `router.refresh()` on close).

```tsx
'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { upsertInstagramPost } from '@/app/actions/instagram-admin'
import { parseInstagramEmbed } from '@/lib/instagram'
import type { InstagramPostAdmin } from '@/app/actions/instagram-admin'

interface Props {
  initial?: InstagramPostAdmin
  onClose: () => void
}

const LABEL_STYLE = {
  display: 'block',
  marginBottom: 4,
  fontSize: 11,
  fontFamily: 'var(--f-mono)',
  letterSpacing: '0.1em',
  textTransform: 'uppercase' as const,
  color: '#9a9a96',
}

const INPUT_STYLE = {
  width: '100%',
  background: '#111',
  border: '1px solid rgba(245,245,240,0.12)',
  color: '#f5f5f0',
  padding: '8px 12px',
  fontFamily: 'var(--f-sans)',
  fontSize: 13,
  boxSizing: 'border-box' as const,
}

export function InstagramPostForm({ initial, onClose }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  const [rawEmbed, setRawEmbed] = useState(initial?.embed_html ?? '')
  const [embedError, setEmbedError] = useState<string | null>(null)
  const [parsedPermalink, setParsedPermalink] = useState<string | null>(
    initial ? initial.permalink : null
  )
  const [parsedType, setParsedType] = useState<'post' | 'reel' | null>(
    initial ? initial.content_type : null
  )

  const [title, setTitle] = useState(initial?.title ?? '')
  const [description, setDescription] = useState(initial?.description ?? '')
  const [category, setCategory] = useState(initial?.category ?? '')
  const [isFeatured, setIsFeatured] = useState(initial?.is_featured ?? false)
  const [sortOrder, setSortOrder] = useState(initial?.sort_order?.toString() ?? '0')
  const [published, setPublished] = useState(initial?.published ?? false)

  const [saveError, setSaveError] = useState<string | null>(null)

  function handleEmbedChange(value: string) {
    setRawEmbed(value)
    const parsed = parseInstagramEmbed(value)
    if (parsed) {
      setParsedPermalink(parsed.permalink)
      setParsedType(parsed.content_type)
      setEmbedError(null)
    } else if (value.trim()) {
      setParsedPermalink(null)
      setParsedType(null)
      setEmbedError('Kein gültiger Instagram-Embed-Code erkannt.')
    } else {
      setParsedPermalink(null)
      setParsedType(null)
      setEmbedError(null)
    }
  }

  function save() {
    if (!parsedPermalink) return
    setSaveError(null)
    startTransition(async () => {
      const result = await upsertInstagramPost({
        ...(initial?.id ? { id: initial.id } : {}),
        embed_html: rawEmbed,
        title,
        description: description || null,
        category: category || null,
        is_featured: isFeatured,
        sort_order: parseInt(sortOrder, 10) || 0,
        published,
      })
      if (result.error) {
        setSaveError(result.error)
        return
      }
      router.refresh()
      onClose()
    })
  }

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 40,
      display: 'flex',
      justifyContent: 'flex-end',
    }}>
      {/* Backdrop */}
      <div
        style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)' }}
        onClick={onClose}
      />

      {/* Panel */}
      <div style={{
        position: 'relative',
        zIndex: 1,
        width: '100%',
        maxWidth: 400,
        height: '100%',
        background: '#0d0d0d',
        borderLeft: '1px solid rgba(245,245,240,0.08)',
        overflowY: 'auto',
        padding: 24,
        display: 'flex',
        flexDirection: 'column',
        gap: 20,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontFamily: 'var(--f-display)', fontWeight: 900, fontSize: 18, color: '#f5f5f0', margin: 0 }}>
            {initial ? 'Post bearbeiten' : 'Post hinzufügen'}
          </h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: '#9a9a96', cursor: 'pointer', fontSize: 18 }}>✕</button>
        </div>

        {/* Embed Code */}
        <div>
          <label style={LABEL_STYLE}>Instagram Embed-Code</label>
          <textarea
            rows={5}
            value={rawEmbed}
            onChange={e => handleEmbedChange(e.target.value)}
            placeholder={'<blockquote class="instagram-media" ...>'}
            style={{ ...INPUT_STYLE, resize: 'vertical', fontFamily: 'var(--f-mono)', fontSize: 11 }}
          />
          {embedError && (
            <p style={{ fontSize: 11, color: '#dc2626', marginTop: 4, fontFamily: 'var(--f-mono)' }}>
              {embedError}
            </p>
          )}
          {parsedPermalink && (
            <p style={{ fontSize: 11, color: '#4ade80', marginTop: 4, fontFamily: 'var(--f-mono)' }}>
              ✓ {parsedType === 'reel' ? 'Reel' : 'Post'} erkannt — {parsedPermalink.replace('https://www.instagram.com', '')}
            </p>
          )}
        </div>

        {/* Title */}
        <div>
          <label style={LABEL_STYLE}>Titel *</label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            style={INPUT_STYLE}
          />
        </div>

        {/* Description */}
        <div>
          <label style={LABEL_STYLE}>Beschreibung</label>
          <textarea
            rows={3}
            value={description}
            onChange={e => setDescription(e.target.value)}
            style={{ ...INPUT_STYLE, resize: 'vertical' }}
          />
        </div>

        {/* Category */}
        <div>
          <label style={LABEL_STYLE}>Kategorie</label>
          <input
            type="text"
            value={category}
            onChange={e => setCategory(e.target.value)}
            placeholder="z.B. Training"
            style={INPUT_STYLE}
          />
        </div>

        {/* Sort Order */}
        <div>
          <label style={LABEL_STYLE}>Reihenfolge</label>
          <input
            type="number"
            min={0}
            value={sortOrder}
            onChange={e => setSortOrder(e.target.value)}
            style={INPUT_STYLE}
          />
        </div>

        {/* is_featured toggle */}
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={e => setIsFeatured(e.target.checked)}
          />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#9a9a96' }}>
            Featured (Landing Page Widget)
          </span>
        </label>

        {/* published toggle */}
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={published}
            onChange={e => setPublished(e.target.checked)}
          />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 11, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#9a9a96' }}>
            Veröffentlicht
          </span>
        </label>

        {saveError && (
          <p style={{ fontSize: 12, color: '#dc2626', fontFamily: 'var(--f-mono)' }}>{saveError}</p>
        )}

        <button
          onClick={save}
          disabled={isPending || !parsedPermalink || !title.trim()}
          style={{
            background: '#dc2626',
            color: '#f5f5f0',
            border: 'none',
            padding: '12px 24px',
            fontFamily: 'var(--f-mono)',
            fontSize: 11,
            letterSpacing: '0.14em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            opacity: (isPending || !parsedPermalink || !title.trim()) ? 0.5 : 1,
          }}
        >
          {isPending ? 'Speichern...' : 'Speichern'}
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: TypeScript check**

```bash
cd D:\favorite-bjj && npx tsc --noEmit 2>&1
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
cd D:\favorite-bjj
git add components/admin/InstagramPostForm.tsx
git commit -m "feat(instagram): add InstagramPostForm slide-out panel"
```

---

## Task 10: `InstagramPostTable`, Admin Page, and AdminNav

**Files:**
- Create: `components/admin/InstagramPostTable.tsx`
- Create: `app/(admin)/admin/instagram/page.tsx`
- Modify: `components/admin/AdminNav.tsx`

- [ ] **Step 1: Create `components/admin/InstagramPostTable.tsx`**

```tsx
'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { deleteInstagramPost, togglePublished } from '@/app/actions/instagram-admin'
import { InstagramPostForm } from './InstagramPostForm'
import type { InstagramPostAdmin } from '@/app/actions/instagram-admin'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'

interface Props {
  posts: InstagramPostAdmin[]
}

export function InstagramPostTable({ posts }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [editing, setEditing] = useState<InstagramPostAdmin | null>(null)
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function handleDelete(id: string) {
    if (!confirm('Post löschen?')) return
    setError(null)
    startTransition(async () => {
      const result = await deleteInstagramPost(id)
      if (result.error) { setError(result.error); return }
      router.refresh()
    })
  }

  function handleToggle(id: string, current: boolean) {
    setError(null)
    startTransition(async () => {
      const result = await togglePublished(id, !current)
      if (result.error) { setError(result.error); return }
      router.refresh()
    })
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h1 className="text-2xl font-black text-foreground">Instagram Posts</h1>
        <button
          onClick={() => setCreating(true)}
          className="bg-primary px-4 py-2 text-xs font-bold uppercase tracking-wider text-primary-foreground"
        >
          + Post hinzufügen
        </button>
      </div>

      {error && <p className="mb-4 text-xs text-destructive">{error}</p>}

      {posts.length === 0 ? (
        <p className="text-sm text-muted-foreground">Noch keine Posts. Füge deinen ersten hinzu.</p>
      ) : (
        <div className="divide-y divide-border border border-border bg-card">
          {posts.map(post => (
            <div key={post.id} className="flex items-center justify-between px-4 py-3 gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-foreground truncate">{post.title}</p>
                <p className="text-xs text-muted-foreground">
                  {post.content_type === 'reel' ? 'Reel' : 'Post'}
                  {post.category ? ` · ${post.category}` : ''}
                  {post.is_featured ? ' · ⭐ Featured' : ''}
                  {' · '}
                  {format(new Date(post.created_at), 'dd.MM.yyyy', { locale: de })}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => handleToggle(post.id, post.published)}
                  disabled={isPending}
                  className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wider border disabled:opacity-50 ${
                    post.published
                      ? 'border-green-500/30 text-green-500'
                      : 'border-border text-muted-foreground'
                  }`}
                >
                  {post.published ? 'Live' : 'Entwurf'}
                </button>
                <button
                  onClick={() => setEditing(post)}
                  className="border border-border px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-foreground hover:bg-muted"
                >
                  Bearbeiten
                </button>
                <button
                  onClick={() => handleDelete(post.id)}
                  disabled={isPending}
                  className="border border-destructive px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-destructive disabled:opacity-50"
                >
                  Löschen
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {(editing || creating) && (
        <InstagramPostForm
          initial={editing ?? undefined}
          onClose={() => { setEditing(null); setCreating(false) }}
        />
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create `app/(admin)/admin/instagram/page.tsx`**

```tsx
import { requireOwnerOrRedirect } from '@/lib/auth/require-owner'
import { getAdminInstagramPosts } from '@/app/actions/instagram-admin'
import { InstagramPostTable } from '@/components/admin/InstagramPostTable'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Instagram | Admin' }

export default async function AdminInstagramPage() {
  await requireOwnerOrRedirect()

  const { data, error } = await getAdminInstagramPosts()

  if (error) {
    return (
      <div className="p-6 sm:p-8">
        <p className="text-sm text-destructive">{error}</p>
      </div>
    )
  }

  return (
    <div className="p-6 sm:p-8">
      <InstagramPostTable posts={data ?? []} />
    </div>
  )
}
```

- [ ] **Step 3: Add Instagram to `AdminNav.tsx`**

Read `components/admin/AdminNav.tsx`. In the imports at the top, add `Camera` to the lucide-react imports:

```tsx
import {
  LayoutDashboard, CheckSquare, CalendarDays, Users, Award,
  ClipboardList, Settings, LogOut, Building2, ScrollText,
  BookOpen, MonitorPlay, FileText, GraduationCap, MoreHorizontal, X, Trophy,
  UsersRound, FileUp, Megaphone, Code2, Palette, BarChart3, SlidersHorizontal, Timer, Camera,
} from 'lucide-react'
```

In `getContentItems`, add the Instagram link:

```ts
function getContentItems(lang: Lang): NavItem[] {
  const n = translations[lang].admin.nav
  return [
    { key: 'admin-blog',       href: '/admin/blog',       label: n.blog,       Icon: BookOpen },
    { key: 'admin-instagram',  href: '/admin/instagram',  label: 'Instagram',  Icon: Camera },
    { key: 'admin-curriculum', href: '/admin/curriculum', label: n.curriculum, Icon: GraduationCap },
    { key: 'admin-hero',       href: '/admin/hero',       label: n.hero,       Icon: MonitorPlay },
  ]
}
```

- [ ] **Step 4: TypeScript check**

```bash
cd D:\favorite-bjj && npx tsc --noEmit 2>&1
```

Expected: no errors.

- [ ] **Step 5: Commit and push**

```bash
cd D:\favorite-bjj
git add components/admin/InstagramPostTable.tsx "app/(admin)/admin/instagram/page.tsx" components/admin/AdminNav.tsx
git commit -m "feat(instagram): add admin table, admin page, and AdminNav link"
git push origin main
```

---

## Self-Review

**Spec coverage:**
- ✅ Section 1 (DB) → Task 1
- ✅ Section 2 admin form + two-phase UX → Task 9
- ✅ Section 2 server actions (upsert, delete, toggle) → Task 4
- ✅ Section 2 AdminNav → Task 10
- ✅ Section 3 public page + category filter → Task 8 + Task 6
- ✅ Section 3 embed processing via `InstagramPostGrid` → Task 5
- ✅ Section 3 `embed.js` via `next/script lazyOnload` → Task 7
- ✅ Section 4 landing page widget → Task 7
- ✅ Section 4 homepage integration → Task 7
- ✅ TypeScript types → Task 2
- ✅ `parseInstagramEmbed` utility with tests → Task 2
- ✅ Public queries (`getPublishedInstagramPosts`, `getFeaturedInstagramPosts`, `getInstagramCategories`) → Task 3

**Type consistency:**
- `InstagramPostPublic` defined Task 3, used in Task 5 (`InstagramPostGrid`), Task 7 (`InstagramSection`), Task 8 (page) ✅
- `InstagramPostAdmin` defined Task 4, used in Task 9 (`InstagramPostForm`), Task 10 (`InstagramPostTable`, admin page) ✅
- `InstagramPostInput` defined Task 4, used in Task 9 (`upsertInstagramPost` call) ✅
- `ParsedInstagramEmbed` defined Task 2, used in Task 4 (server action) and Task 9 (form) ✅
- `parseInstagramEmbed` imported from `@/lib/instagram` in Tasks 4 and 9 ✅

**Placeholder scan:** No "TBD", "TODO", or incomplete steps found. All code blocks are complete. ✅
