import { createClient } from '@supabase/supabase-js'

export type ParsedHost =
  | { kind: 'apex' }
  | { kind: 'slug'; slug: string }
  | { kind: 'reserved'; name: string }
  | { kind: 'invalid' }

const ROOT_DOMAINS = ['favbjj.at', 'localhost'] as const
const RESERVED = new Set([
  'app', 'admin', 'api', 'www', 'mail', 'ftp', 'blog',
  'static', 'assets', 'discover', 'help', 'support', 'docs',
  'status', 'cdn', 'public', 'private', 'auth', 'account',
])
const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])?$/

export function parseHost(rawHost: string): ParsedHost {
  if (!rawHost) return { kind: 'invalid' }
  const host = rawHost.split(':')[0].toLowerCase()
  if (host.endsWith('.vercel.app')) return { kind: 'apex' }

  for (const root of ROOT_DOMAINS) {
    if (host === root) return { kind: 'apex' }
    if (host === `www.${root}`) return { kind: 'apex' }
    if (host.endsWith(`.${root}`)) {
      const slug = host.slice(0, host.length - root.length - 1)
      if (slug === 'www') return { kind: 'apex' }
      if (RESERVED.has(slug)) return { kind: 'reserved', name: slug }
      if (!SLUG_RE.test(slug)) return { kind: 'invalid' }
      return { kind: 'slug', slug }
    }
  }
  return { kind: 'apex' }
}

export interface ResolvedTenant {
  id: string
  slug: string
  name: string
  status: 'active' | 'suspended' | 'deleted'
}

const CACHE_TTL_MS = 60_000
const slugCache = new Map<string, { tenant: ResolvedTenant; expiresAt: number }>()

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY missing')
  }
  return createClient(url, key, { auth: { persistSession: false } })
}

async function resolveBySlug(slug: string): Promise<ResolvedTenant | null> {
  const cached = slugCache.get(slug)
  if (cached && cached.expiresAt > Date.now()) return cached.tenant

  const sb = getSupabase()
  const { data } = await sb
    .from('gyms')
    .select('id, slug, name, status')
    .eq('slug', slug)
    .eq('status', 'active')
    .maybeSingle()

  if (!data) return null
  const tenant = data as ResolvedTenant
  slugCache.set(slug, { tenant, expiresAt: Date.now() + CACHE_TTL_MS })
  return tenant
}

async function resolveApex(): Promise<ResolvedTenant | null> {
  const cached = slugCache.get('__apex__')
  if (cached && cached.expiresAt > Date.now()) return cached.tenant

  const sb = getSupabase()
  const { data: settings } = await sb
    .from('platform_settings')
    .select('apex_gym_id')
    .eq('id', 1)
    .maybeSingle()

  if (!settings?.apex_gym_id) return null

  const { data: gym } = await sb
    .from('gyms')
    .select('id, slug, name, status')
    .eq('id', settings.apex_gym_id)
    .maybeSingle()

  if (!gym) return null
  const tenant = gym as ResolvedTenant
  slugCache.set('__apex__', { tenant, expiresAt: Date.now() + CACHE_TTL_MS })
  return tenant
}

export async function resolveTenant(host: string): Promise<ResolvedTenant | null> {
  const parsed = parseHost(host)
  if (parsed.kind === 'apex') return resolveApex()
  if (parsed.kind === 'slug') return resolveBySlug(parsed.slug)
  return null
}
