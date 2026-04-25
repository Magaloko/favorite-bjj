# Instagram Content Module — Design Spec

**Goal:** Build a CMS-managed Instagram embed system — admin pastes official embed code, system auto-extracts metadata, owner enriches with title/description/category/featured flag, public `/instagram` page with category filter, landing page widget with featured posts.

**Architecture:** New `instagram_posts` table in Supabase. Admin slide-out form (like `ClassTypeForm`) auto-parses blockquote on paste. Public page is a Server Component with a `'use client'` embed processor. `embed.js` loaded once in the public layout via `next/script` `lazyOnload`. No Instagram API calls — official embed codes only.

**Tech Stack:** Next.js 15 App Router, Supabase PostgreSQL, Server Actions, Zod, Tailwind/inline styles matching existing design system.

---

## Section 1: Database

### Migration SQL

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

### Field Notes

- **`embed_html`** — Cleaned `<blockquote>` only. The `<script async src="//www.instagram.com/embed.js">` tag that Instagram appends is stripped before saving. Only the `<blockquote ...>` element is stored.
- **`permalink`** — Clean URL, UTM params removed. Extracted from `data-instgrm-permalink` attribute, then sanitized: `new URL(raw).origin + new URL(raw).pathname`. UNIQUE constraint prevents duplicate imports.
- **`content_type`** — Derived from permalink path: contains `/reel/` or `/tv/` → `'reel'`, otherwise `'post'`. Stories are not embeddable, no other cases exist.
- **`published DEFAULT false`** — New posts start as drafts.
- **`is_featured`** — Controls inclusion in the landing page widget.
- **`sort_order DEFAULT 0`** — Lower = appears first. Widget and public page sort by `sort_order ASC, created_at DESC`.

### Compliance Note

This module uses no Instagram/Meta API calls. `embed_html` stores public markup (not platform data). Actual post content (image, caption, profile) loads client-side directly from Instagram's CDN via `embed.js`. Attribution is handled automatically by Instagram's embed renderer. No Meta Platform Terms restrictions apply to official embed codes.

---

## Section 2: Admin

### New Admin Page

**Route:** `app/(admin)/admin/instagram/page.tsx` — Owner-only (uses `requireOwnerOrRedirect()`).

### Files

| File | Purpose |
|---|---|
| `app/(admin)/admin/instagram/page.tsx` | Server Component — fetches all posts, renders `InstagramPostTable` |
| `components/admin/InstagramPostTable.tsx` | Client Component — table with edit/delete/publish toggle, manages form state |
| `components/admin/InstagramPostForm.tsx` | Slide-out panel form (same pattern as `ClassTypeForm`) |
| `app/actions/instagram-admin.ts` | `upsertInstagramPost`, `deleteInstagramPost`, `getAdminInstagramPosts` |
| `app/actions/instagram.ts` | Public queries: `getFeaturedInstagramPosts`, `getPublishedInstagramPosts` |

### `InstagramPostForm` — Two-Phase UX

**Phase 1 — Embed paste:**

A `<textarea>` for the raw Instagram embed code. `onChange` runs client-side parsing:

1. Strip `<script>` tag(s) from the pasted string
2. Extract `data-instgrm-permalink` value via regex: `/data-instgrm-permalink="([^"]+)"/`
3. Clean UTM params: `new URL(raw).origin + new URL(raw).pathname`
4. Derive `content_type`: `/reel/` or `/tv/` in path → `'reel'`, else `'post'`
5. Show read-only preview: `✓ Reel erkannt — instagram.com/reel/ABC123/`

If parsing fails (invalid embed), show inline error: `"Kein gültiger Instagram-Embed-Code erkannt."`

**Phase 2 — Metadata fields** (always visible, submit blocked until embed is valid):

| Field | Control | Required |
|---|---|---|
| `title` | `<input type="text">` | Yes |
| `description` | `<textarea rows={3}>` | No |
| `category` | `<input type="text" placeholder="z.B. Training">` | No |
| `is_featured` | Checkbox/toggle | No (default false) |
| `sort_order` | `<input type="number">` | No (default 0) |
| `published` | Checkbox/toggle | No (default false) |

### Server Action — `upsertInstagramPost`

```ts
// app/actions/instagram-admin.ts
'use server'

export async function upsertInstagramPost(input: InstagramPostInput) {
  const { error: authError } = await assertOwner()
  if (authError) return { error: authError }

  // Server-side re-extraction (client parsing is UX only — server is authoritative)
  const permalinkMatch = input.embed_html.match(/data-instgrm-permalink="([^"]+)"/)
  if (!input.embed_html.startsWith('<blockquote') || !permalinkMatch) {
    return { error: 'Ungültiger Embed-Code' }
  }
  const rawPermalink = permalinkMatch[1]
  const url = new URL(rawPermalink)
  const permalink = url.origin + url.pathname
  const content_type = /\/(reel|tv)\//.test(permalink) ? 'reel' : 'post'

  const { error } = await supabase.from('instagram_posts').upsert({
    ...(input.id ? { id: input.id } : {}),
    embed_html: input.embed_html,
    permalink,
    content_type,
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
```

### AdminNav

Add "Instagram" link to the owner navigation in `components/admin/AdminNav.tsx`, under "Mitglieder".

---

## Section 3: Public `/instagram` Page

### Files

| File | Purpose |
|---|---|
| `app/(public)/instagram/page.tsx` | Server Component — accepts `searchParams.category`, queries DB, renders page |
| `components/public/InstagramCategoryFilter.tsx` | Client Component — URL-based filter (mirrors `BlogCategoryFilter`) |
| `components/public/InstagramPostGrid.tsx` | Client Component — renders embeds, calls `instgrm.Embeds.process()` |

### Page Query

```ts
// Distinct categories for filter
const { data: catRows } = await supabase
  .from('instagram_posts')
  .select('category')
  .eq('published', true)
  .not('category', 'is', null)

const categories = ['Alle', ...new Set(catRows?.map(r => r.category).filter(Boolean))]

// Posts (filtered by category if set)
const query = supabase
  .from('instagram_posts')
  .select('id, embed_html, title, permalink, content_type, category')
  .eq('published', true)
  .order('sort_order', { ascending: true })
  .order('created_at', { ascending: false })

if (category && category !== 'Alle') {
  query.eq('category', category)
}
```

### `InstagramPostGrid` — Embed Processing

```tsx
'use client'
import { useEffect } from 'react'

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } }
  }
}

export function InstagramPostGrid({ posts }: { posts: InstagramPost[] }) {
  useEffect(() => {
    if (window.instgrm) {
      window.instgrm.Embeds.process()
    }
  }, [posts])

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 24 }}>
      {posts.map(p => (
        <div key={p.id} dangerouslySetInnerHTML={{ __html: p.embed_html }} />
      ))}
    </div>
  )
}
```

### `embed.js` — Global Script

In `app/(public)/layout.tsx`, add once:

```tsx
import Script from 'next/script'
// ...
<Script src="https://www.instagram.com/embed.js" strategy="lazyOnload" />
```

### Page Layout

1. Hero header — "Instagram" in Archivo Narrow 900, crimson accent bar, subtitle
2. `<InstagramCategoryFilter categories={categories} current={category} />` — URL-based, same visual as `BlogCategoryFilter`
3. `<InstagramPostGrid posts={posts} />` — responsive grid, 1–3 columns

---

## Section 4: Landing Page Widget

### File

`components/public/InstagramSection.tsx` — Server Component.

### Query

```ts
const { data } = await supabase
  .from('instagram_posts')
  .select('id, embed_html, title, permalink')
  .eq('published', true)
  .eq('is_featured', true)
  .order('sort_order', { ascending: true })
  .order('created_at', { ascending: false })
  .limit(6)

if (!data || data.length === 0) return null
```

Returns `null` when no featured posts exist — no empty section rendered.

### Layout

Section title + crimson accent (consistent with BlogSection style). `InstagramPostGrid` reused for embed processing. 3×2 grid on desktop, 2-col tablet, 1-col mobile. Footer link: `"Mehr auf Instagram →"` links to `/instagram`.

### Homepage Integration

`app/(public)/page.tsx`:

```tsx
import { InstagramSection } from '@/components/public/InstagramSection'
// ...
<BlogSection />
<InstagramSection />
<TrialCTA />
```

---

## Files to Create

| File | Purpose |
|---|---|
| `app/(admin)/admin/instagram/page.tsx` | Admin list page (owner-only) |
| `components/admin/InstagramPostTable.tsx` | Table + form state management |
| `components/admin/InstagramPostForm.tsx` | Slide-out form with embed parser |
| `app/actions/instagram-admin.ts` | Admin server actions |
| `app/actions/instagram.ts` | Public queries |
| `components/public/InstagramCategoryFilter.tsx` | URL-based category filter |
| `components/public/InstagramPostGrid.tsx` | Client embed processor |
| `components/public/InstagramSection.tsx` | Landing page widget |
| `app/(public)/instagram/page.tsx` | Public instagram page |

## Files to Modify

| File | Change |
|---|---|
| `types/supabase.ts` | Add `instagram_posts` Row/Insert types |
| `app/(public)/layout.tsx` | Add `<Script src="embed.js" strategy="lazyOnload" />` |
| `app/(public)/page.tsx` | Add `<InstagramSection />` after `<BlogSection />` |
| `components/admin/AdminNav.tsx` | Add Instagram link for owner role |

## Files Untouched

| File | Reason |
|---|---|
| `components/public/BlogSection.tsx` | Homepage blog widget — unchanged |
| `components/public/ProgramsGrid.tsx` | Homepage programs — unchanged |
