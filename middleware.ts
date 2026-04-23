import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import gymConfig from '@/gym.config'

const ADMIN_PUBLIC_WHITELIST = [
  '/admin/gym',
  '/admin/einstellungen',
  '/admin/hero',
  '/admin/klassen',
  '/admin/turniere',
  '/admin/blog',
  '/admin/developer',
]

const MEMBER_PATHS = ['/dashboard', '/buchen', '/gurtel', '/konto', '/skills']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  const { data: { user } } = await supabase.auth.getUser()

  // ── White-label: public-only mode ────────────────────────────────────────
  if (gymConfig.mode === 'public-only') {
    // Member routes don't exist — redirect guests home, check role for logged-in users
    if (MEMBER_PATHS.some(p => pathname.startsWith(p))) {
      if (!user) return NextResponse.redirect(new URL('/', request.url))
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
      const isAdmin = profile && ['owner', 'developer'].includes(profile.role)
      return NextResponse.redirect(new URL(isAdmin ? '/admin/gym' : '/', request.url))
    }

    // Admin routes: require login + staff role + whitelist
    if (pathname.startsWith('/admin')) {
      if (!user) return NextResponse.redirect(new URL('/login', request.url))
      const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
      if (!profile || !['coach', 'trainer', 'owner', 'developer'].includes(profile.role)) {
        return NextResponse.redirect(new URL('/', request.url))
      }
      const allowed = ADMIN_PUBLIC_WHITELIST.some(p => pathname.startsWith(p))
      if (!allowed) return NextResponse.redirect(new URL('/admin/gym', request.url))
      return supabaseResponse
    }

    // Login: staff goes to admin, others stay (will see login page regardless)
    if (pathname === '/login' && user) {
      return NextResponse.redirect(new URL('/admin/gym', request.url))
    }

    return supabaseResponse
  }
  // ── End public-only ───────────────────────────────────────────────────────

  // ── Full mode: standard auth guards ──────────────────────────────────────
  const isMemberPath = MEMBER_PATHS.some(p => pathname.startsWith(p))
  if (isMemberPath && !user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (pathname.startsWith('/update-password') && !user) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (pathname.startsWith('/admin')) {
    if (!user) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (!profile || !['coach', 'trainer', 'owner', 'developer'].includes(profile.role)) {
      return NextResponse.redirect(new URL('/', request.url))
    }
  }

  if (pathname === '/login' && user) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|images/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
