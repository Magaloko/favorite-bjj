// Reads all markdown files in content/blog/ and generates a SQL migration
// that imports them into the blog_posts table.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import matter from 'gray-matter'

const BLOG_DIR = join(process.cwd(), 'content', 'blog')
const OUT_FILE = join(process.cwd(), 'supabase', 'migrations', '20260424_blog_seed.sql')

// Slug → cover image (in /public/images/)
const COVER_IMAGES = {
  'kinder-bjj-wien':                '/images/kids-bjj.jpg',
  'shamsudin-baisarov-head-coach':  '/images/coach-portrait.jpg',
  'gi-vs-nogi':                     '/images/nogi-training.jpg',
  'open-mat-rolling-bjj':           '/images/nogiBild2.jpg',
  'haeufige-fehler-erstes-bjj-jahr':'/images/nogiBild2.jpg',
  'kampfsport-wien-bjj':            '/images/coach-banner.jpg',
  'weissgurt-zu-blaugurt':          '/images/coach-banner.jpg',
  'wie-oft-bjj-trainieren':         '/images/nogi-training.jpg',
  'bjj-fuer-frauen':                '/images/hero-action.jpg',
  'dein-erstes-training':           '/images/hero-action.jpg',
  'preise-mitgliedschaft':          '/images/hero-action.jpg',
  'was-ist-bjj':                    '/images/hero-action.jpg',
}

// typ → category (aligned with BlogCategoryFilter)
const TYPE_TO_CATEGORY = {
  erklaerungsartikel:  'Grundlagen',
  informationsartikel: 'Wissen',
  erfahrungsbericht:   'Erfahrungen',
  'seo-artikel':       'Wissen',
  'trainer-portrait':  'Team',
}

// First non-heading paragraph as excerpt
function firstParagraph(md) {
  for (const line of md.split('\n')) {
    const t = line.trim()
    if (!t || t.startsWith('#') || t.startsWith('---')) continue
    return t.replace(/\*\*/g, '').replace(/\*/g, '').slice(0, 240)
  }
  return ''
}

function countWords(s) {
  return s.split(/\s+/).filter(Boolean).length
}

function sqlQuote(s) {
  return `'${String(s).replace(/'/g, "''")}'`
}

function sqlArray(arr) {
  if (!arr.length) return `'{}'`
  return `ARRAY[${arr.map(sqlQuote).join(',')}]::text[]`
}

const files = readdirSync(BLOG_DIR).filter(f => f.endsWith('.md')).sort()

const rows = files.map((file) => {
  const slug = file.replace(/\.md$/, '')
  const raw = readFileSync(join(BLOG_DIR, file), 'utf-8')
  const { data, content } = matter(raw)

  const title       = String(data.titel ?? slug)
  const publishedAt = data.datum
    ? `${new Date(data.datum).toISOString().split('T')[0]}T10:00:00Z`
    : new Date().toISOString()
  const typ         = String(data.typ ?? 'informationsartikel')
  const category    = TYPE_TO_CATEGORY[typ] ?? 'Wissen'
  const excerpt     = firstParagraph(content)
  const cover       = COVER_IMAGES[slug] ?? '/images/hero-action.jpg'
  const readTime    = Math.max(2, Math.round(countWords(content) / 200))
  const audience    = String(data.zielgruppe ?? '').split(',').map(s => s.trim()).filter(Boolean)
  const tags        = [category.toLowerCase(), ...audience]
  const featured    = slug === 'shamsudin-baisarov-head-coach'

  return `(${sqlQuote(slug)}, ${sqlQuote(title)}, ${sqlQuote(excerpt)}, ${sqlQuote(content)}, ${sqlQuote(category)}, ${sqlArray(tags)}, ${sqlQuote(cover)}, ${readTime}, ${featured}, true, ${sqlQuote(publishedAt)})`
})

const sql = `-- Auto-generated from content/blog/*.md — imports markdown articles into blog_posts.
-- Safe to re-run: uses ON CONFLICT(slug) DO UPDATE to refresh existing rows.

INSERT INTO blog_posts (slug, title, excerpt, body, category, tags, cover_image_url, reading_time_min, featured, published, published_at)
VALUES
${rows.join(',\n')}
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  excerpt = EXCLUDED.excerpt,
  body = EXCLUDED.body,
  category = EXCLUDED.category,
  tags = EXCLUDED.tags,
  cover_image_url = EXCLUDED.cover_image_url,
  reading_time_min = EXCLUDED.reading_time_min,
  featured = EXCLUDED.featured,
  published = EXCLUDED.published,
  published_at = EXCLUDED.published_at;
`

writeFileSync(OUT_FILE, sql, 'utf-8')
console.log(`Wrote ${rows.length} articles to ${OUT_FILE}`)
