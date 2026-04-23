'use client'

import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Menu, X, LogIn } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { translations, type Lang } from '@/lib/i18n'
import gymConfig from '@/gym.config'
import type { NavPageKey } from '@/lib/nav-pages'

function getNavLinks(lang: Lang, enabledPages?: Set<NavPageKey>) {
  const t = translations[lang].public.navbar
  const links = [
    { href: '/trainingsplan', label: t.trainingsplan, key: 'trainingsplan' as NavPageKey },
    { href: '/team',          label: t.team,          key: 'team'          as NavPageKey },
    { href: '/programme',     label: t.programme,     key: 'programme'     as NavPageKey },
    { href: '/preise',        label: t.preise,        key: 'preise'        as NavPageKey },
    { href: '/kontakt',       label: t.kontakt,       key: 'kontakt'       as NavPageKey },
  ]

  // Insert blog if both gymConfig and enabledPages allow it
  const blogEnabled = enabledPages ? enabledPages.has('blog') : gymConfig.features.blog
  if (blogEnabled) {
    links.splice(4, 0, { href: '/blog', label: t.blog, key: 'blog' as NavPageKey })
  }

  // Filter by enabled pages (if provided from DB)
  if (enabledPages) {
    return links.filter(link => enabledPages.has(link.key))
  }
  return links
}

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

interface NavBarProps {
  currentLang: Lang
  /** Set of enabled page keys from the nav_pages DB table. If undefined, falls back to gymConfig. */
  enabledPages?: Set<NavPageKey>
}

export function NavBar({ currentLang, enabledPages }: NavBarProps) {
  const pathname = usePathname() ?? '/'
  const [open, setOpen] = useState(false)
  const t = translations[currentLang].public.navbar
  const navLinks = getNavLinks(currentLang, enabledPages)
  const isPublicOnly = gymConfig.mode === 'public-only'

  useEffect(() => {
    if (open) {
      const prev = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      return () => { document.body.style.overflow = prev }
    }
  }, [open])

  useEffect(() => { setOpen(false) }, [pathname])

  return (
    <>
      <nav className="fixed top-0 z-50 w-full border-b border-white/10 bg-black backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" aria-label={t.ariaHome} className="shrink-0">
            <Image
              src={gymConfig.logo}
              alt={gymConfig.name}
              width={160}
              height={48}
              priority
              className="h-10 w-auto object-contain sm:h-12"
            />
          </Link>

          <div className="hidden items-center gap-6 lg:gap-8 md:flex">
            {navLinks.map(link => {
              const active = isActive(pathname, link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'relative text-sm transition-colors',
                    active
                      ? 'font-semibold text-white'
                      : 'text-white/70 hover:text-white'
                  )}
                >
                  {link.label}
                  {active && (
                    <span
                      aria-hidden
                      className="absolute -bottom-[18px] left-0 right-0 h-[2px] bg-primary"
                    />
                  )}
                </Link>
              )
            })}
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <LanguageSwitcher currentLang={currentLang} />
            {!isPublicOnly && (
              <Link
                href="/login"
                className="flex items-center gap-1.5 border border-white/30 px-4 py-2 text-sm font-bold tracking-wide text-white transition-colors hover:bg-white/10"
              >
                <LogIn size={15} />
                {t.login}
              </Link>
            )}
            <Link
              href="/trial"
              className="bg-primary px-5 py-2 text-sm font-black tracking-widest text-primary-foreground transition-colors hover:bg-primary/90"
            >
              {t.trialCta}
            </Link>
          </div>

          <button
            className="text-white md:hidden"
            onClick={() => setOpen(v => !v)}
            aria-label={open ? t.ariaCloseMenu : t.ariaOpenMenu}
            aria-expanded={open}
          >
            {open ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </nav>

      {/* Mobile drawer + backdrop */}
      <div
        className={cn(
          'fixed inset-0 z-40 bg-black/40 backdrop-blur-sm transition-opacity md:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <aside
        className={cn(
          'fixed right-0 top-0 z-50 h-full w-[82%] max-w-sm bg-black shadow-2xl transition-transform duration-300 md:hidden',
          open ? 'translate-x-0' : 'translate-x-full'
        )}
        aria-hidden={!open}
        aria-label={t.ariaMainMenu}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <Image
            src={gymConfig.logo}
            alt={gymConfig.name}
            width={140}
            height={40}
            className="h-9 w-auto object-contain"
          />
          <button
            onClick={() => setOpen(false)}
            aria-label={t.ariaCloseMenu}
            className="text-white"
          >
            <X size={26} />
          </button>
        </div>

        <div className="flex flex-col px-5 py-6">
          {navLinks.map(link => {
            const active = isActive(pathname, link.href)
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  'border-b border-white/10 py-4 text-base transition-colors',
                  active
                    ? 'font-bold text-primary'
                    : 'text-white hover:text-primary'
                )}
              >
                {link.label}
              </Link>
            )
          })}

          {!isPublicOnly && (
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="mt-4 flex items-center justify-center gap-2 border border-white/30 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10"
            >
              <LogIn size={16} />
              {t.login}
            </Link>
          )}

          <Link
            href="/trial"
            onClick={() => setOpen(false)}
            className="mt-4 bg-primary px-5 py-3 text-center text-sm font-black tracking-widest text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {t.trialCta}
          </Link>

          <div className="mt-6 border-t border-white/10 pt-4">
            <LanguageSwitcher currentLang={currentLang} variant="full" />
          </div>
        </div>
      </aside>
    </>
  )
}
