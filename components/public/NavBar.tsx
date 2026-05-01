'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Menu, X, LogIn } from 'lucide-react'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { translations, type Lang } from '@/lib/i18n'
import gymConfig from '@/gym.config'
import type { NavPageKey } from '@/lib/nav-pages'

const C = {
  crimson: '#dc2626', chalk: '#f5f5f0', muted: '#9a9a96',
  dim: '#6b6b68', ink: '#0a0a0a', border: 'rgba(245,245,240,0.08)',
}

function getNavLinks(lang: Lang, enabledPages?: Set<NavPageKey>) {
  const t = translations[lang].public.navbar
  const links = [
    { href: '/trainingsplan', label: t.trainingsplan, key: 'trainingsplan' as NavPageKey },
    { href: '/team',          label: t.team,          key: 'team'          as NavPageKey },
    { href: '/programme',     label: t.programme,     key: 'programme'     as NavPageKey },
    { href: '/preise',        label: t.preise,        key: 'preise'        as NavPageKey },
    { href: '/kontakt',       label: t.kontakt,       key: 'kontakt'       as NavPageKey },
  ]
  const blogEnabled = enabledPages ? enabledPages.has('blog') : gymConfig.features.blog
  if (blogEnabled) links.splice(4, 0, { href: '/blog', label: t.blog, key: 'blog' as NavPageKey })
  if (enabledPages) return links.filter(link => enabledPages.has(link.key))
  return links
}

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

interface NavBarProps {
  currentLang: Lang
  enabledPages?: Set<NavPageKey>
  logoUrl?: string
  mode?: 'platform' | 'gym'
}

const PLATFORM_NAV_LINKS = [
  { href: '#for-members', label: 'Sportler', key: 'platform-members' },
  { href: '#for-gyms', label: 'Gyms', key: 'platform-gyms' },
] as const

export function NavBar({ currentLang, enabledPages, logoUrl, mode = 'gym' }: NavBarProps) {
  const resolvedLogo = logoUrl ?? gymConfig.logoIcon
  const pathname = usePathname() ?? '/'
  const [open, setOpen] = useState(false)
  const t = translations[currentLang].public.navbar
  const isPlatform = mode === 'platform'
  const navLinks = isPlatform
    ? PLATFORM_NAV_LINKS.map(l => ({ href: l.href, label: l.label, key: l.key as unknown as NavPageKey }))
    : getNavLinks(currentLang, enabledPages)
  const isPublicOnly = gymConfig.mode === 'public-only'
  const [scrolled, setScrolled] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    const onResize = () => setIsMobile(window.innerWidth < 768)
    onResize()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onResize) }
  }, [])

  useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => { document.body.style.overflow = prev }
    }
  }, [open])

  useEffect(() => { setOpen(false) }, [pathname])

  const timerActive = isActive(pathname, '/timer')

  return (
    <>
      {/* Top bar */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
        background: 'rgba(10,10,10,0.92)',
        backdropFilter: 'blur(12px)',
        borderBottom: `1px solid ${C.border}`,
      }}>
        <div style={{
          maxWidth: 1280, margin: '0 auto',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 16px', height: 64,
          position: 'relative',
        }}>
          {/* Left: Login + Trial CTA */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, zIndex: 1, flexShrink: 0 }}>
            {/* Mobile: Login button */}
            {!isPublicOnly && (
              <Link
                href="/login"
                className="flex md:hidden"
                style={{
                  alignItems: 'center', justifyContent: 'center',
                  border: `1px solid ${C.border}`, padding: '8px 14px',
                  fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.14em',
                  color: C.chalk, textDecoration: 'none', height: 36,
                }}
              >
                {t.login}
              </Link>
            )}
            {/* Desktop: Login + CTA */}
            {!isPublicOnly && (
              <Link
                href="/login"
                className="hidden md:flex"
                style={{
                  alignItems: 'center', gap: 6,
                  border: `1px solid ${C.border}`, padding: '10px 16px',
                  fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.14em',
                  color: C.chalk, textDecoration: 'none', height: 40,
                }}
              >
                <LogIn size={13} />
                {t.login}
              </Link>
            )}
            {isPlatform ? (
              <a
                href="#for-gyms"
                className="hidden md:inline-flex"
                style={{
                  alignItems: 'center', justifyContent: 'center',
                  background: C.crimson, padding: '10px 20px', height: 40,
                  fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.18em',
                  color: C.chalk, textDecoration: 'none',
                }}
              >
                Portal eröffnen
              </a>
            ) : (
              <Link
                href="/trial"
                className="hidden md:inline-flex"
                style={{
                  alignItems: 'center', justifyContent: 'center',
                  background: C.crimson, padding: '10px 20px', height: 40,
                  fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.18em',
                  color: C.chalk, textDecoration: 'none',
                }}
              >
                {t.trialCta}
              </Link>
            )}
          </div>

          {/* Logo centered */}
          <Link href="/" aria-label={t.ariaHome} style={{
            position: 'absolute', left: '50%', top: '50%',
            transform: (isMobile || scrolled) ? 'translate(-50%, -50%)' : 'translate(-50%, -22%)',
            display: 'flex', alignItems: 'center',
            textDecoration: 'none', zIndex: 2,
            transition: 'transform 0.3s ease',
          }}>
            <Image
              src="/logonew.svg"
              alt={gymConfig.name}
              width={200}
              height={90}
              priority
              unoptimized
              style={{
                height: isMobile ? 36 : (scrolled ? 44 : 80),
                width: 'auto', objectFit: 'contain',
                filter: 'drop-shadow(0 4px 24px rgba(0,0,0,0.7))',
                transition: 'height 0.3s ease',
              }}
            />
          </Link>

          {/* Right: LanguageSwitcher + Hamburger */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, zIndex: 1, flexShrink: 0 }}>
            <div className="hidden md:block"><LanguageSwitcher currentLang={currentLang} /></div>
            <button
              onClick={() => setOpen(v => !v)}
              aria-label={open ? t.ariaCloseMenu : t.ariaOpenMenu}
              aria-expanded={open}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: 44, height: 44, background: 'none', border: 'none',
                color: C.chalk, cursor: 'pointer', flexShrink: 0,
              }}
            >
              {open ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Backdrop */}
      <div
        onClick={() => setOpen(false)}
        aria-hidden="true"
        className="md:hidden"
        style={{
          position: 'fixed', inset: 0, zIndex: 40,
          background: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(4px)',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition: 'opacity 0.2s',
        }}
      />

      {/* Mobile drawer */}
      <aside
        aria-hidden={!open}
        aria-label={t.ariaMainMenu}
        className="md:hidden"
        style={{
          position: 'fixed', top: 0, right: 0, bottom: 0, zIndex: 50,
          width: '80%', maxWidth: 320,
          background: '#0d0d0c',
          borderLeft: `1px solid ${C.border}`,
          transform: open ? 'translateX(0)' : 'translateX(100%)',
          transition: 'transform 0.28s cubic-bezier(0.4,0,0.2,1)',
          display: 'flex', flexDirection: 'column',
          overflowY: 'auto',
        }}
      >
        {/* Drawer header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          borderBottom: `1px solid ${C.border}`, padding: '0 20px', height: 64,
          flexShrink: 0,
        }}>
          <Image
            src={resolvedLogo}
            alt={gymConfig.name}
            width={34}
            height={34}
            style={{ height: 34, width: 'auto', objectFit: 'contain' }}
          />
          <button
            onClick={() => setOpen(false)}
            aria-label={t.ariaCloseMenu}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: 44, height: 44, background: 'none', border: 'none',
              color: C.chalk, cursor: 'pointer',
            }}
          >
            <X size={22} />
          </button>
        </div>

        {/* Drawer links */}
        <div style={{ flex: 1, padding: '8px 0' }}>
          {navLinks.map(link => {
            const active = isActive(pathname, link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                style={{
                  display: 'block', padding: '18px 24px',
                  borderBottom: `1px solid ${C.border}`,
                  fontFamily: 'var(--f-mono)', fontSize: 12, fontWeight: active ? 700 : 400,
                  letterSpacing: '0.12em', textTransform: 'uppercase',
                  color: active ? C.crimson : C.chalk,
                  textDecoration: 'none',
                }}
              >
                {link.label}
              </Link>
            )
          })}
          {/* Timer link in drawer */}
          <Link
            href="/timer"
            onClick={() => setOpen(false)}
            style={{
              display: 'block', padding: '18px 24px',
              borderBottom: `1px solid ${C.border}`,
              fontFamily: 'var(--f-mono)', fontSize: 12, fontWeight: timerActive ? 700 : 400,
              letterSpacing: '0.12em', textTransform: 'uppercase',
              color: timerActive ? C.crimson : C.chalk,
              textDecoration: 'none',
            }}
          >
            ⏱ {t.timer}
          </Link>
        </div>

        {/* Drawer bottom actions */}
        <div style={{ padding: '20px 20px 32px', flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {!isPublicOnly && (
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                border: `1px solid ${C.border}`, padding: '14px 0',
                fontFamily: 'var(--f-mono)', fontSize: 11, fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '0.14em',
                color: C.chalk, textDecoration: 'none',
              }}
            >
              <LogIn size={14} />
              {t.login}
            </Link>
          )}
          {isPlatform ? (
            <a
              href="#for-gyms"
              onClick={() => setOpen(false)}
              style={{
                display: 'block', textAlign: 'center', padding: '16px 0',
                background: C.crimson,
                fontFamily: 'var(--f-mono)', fontSize: 11, fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '0.18em',
                color: C.chalk, textDecoration: 'none',
              }}
            >
              Portal eröffnen
            </a>
          ) : (
            <Link
              href="/trial"
              onClick={() => setOpen(false)}
              style={{
                display: 'block', textAlign: 'center', padding: '16px 0',
                background: C.crimson,
                fontFamily: 'var(--f-mono)', fontSize: 11, fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '0.18em',
                color: C.chalk, textDecoration: 'none',
              }}
            >
              {t.trialCta}
            </Link>
          )}
          <div style={{ marginTop: 8 }}>
            <LanguageSwitcher currentLang={currentLang} variant="full" />
          </div>
        </div>
      </aside>
    </>
  )
}
