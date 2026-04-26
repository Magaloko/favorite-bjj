// components/members/MemberNav.tsx
'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, CalendarPlus, Award, BookOpen, Settings,
  LogOut, GraduationCap, Scale, Trophy, SlidersHorizontal, Timer,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { translations, type Lang } from '@/lib/i18n'
import { createClient } from '@/lib/supabase/client'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { PushBellButton } from '@/components/PushBellButton'
import { applyPrefsToItems, type NavPrefs } from '@/lib/nav/types'

interface NavItemDef {
  key: string
  href: string
  label: string
  Icon: React.ElementType
  isCta?: boolean
}

interface NavCategory {
  key: string
  label: string
  items: NavItemDef[]
}

function buildCategories(lang: Lang): NavCategory[] {
  const t = translations[lang].nav
  return [
    {
      key: 'training',
      label: 'Training',
      items: [
        { key: 'buchen',        href: '/buchen',             label: 'Zum Training anmelden', Icon: CalendarPlus, isCta: true },
        { key: 'mein-training', href: '/mein-training',      label: 'Training',               Icon: GraduationCap },
        { key: 'timer',         href: '/timer',               label: 'Timer',                  Icon: Timer },
        { key: 'gurtel',        href: '/gurtel',              label: t.gurtel,                 Icon: Award },
        { key: 'skills',        href: '/skills',              label: t.skills,                 Icon: BookOpen },
      ],
    },
    {
      key: 'community',
      label: 'Community',
      items: [
        { key: 'turniere',    href: '/dashboard/turniere', label: 'Turniere',    Icon: Trophy },
        { key: 'bjj-rules',   href: '/bjj-rules',          label: 'BJJ Regeln',  Icon: Scale },
        { key: 'leaderboard', href: '/leaderboard',         label: 'Leaderboard', Icon: Trophy },
      ],
    },
    {
      key: 'profil',
      label: 'Profil',
      items: [
        { key: 'dashboard', href: '/dashboard', label: t.dashboard, Icon: LayoutDashboard },
        { key: 'konto',     href: '/konto',     label: t.konto,     Icon: Settings },
      ],
    },
  ]
}

// Fixed mobile tabs — not affected by prefs
const MOBILE_TAB_KEYS = ['dashboard', 'buchen', 'mein-training', 'konto']

interface Props {
  userName: string
  lang?: Lang
  navPrefs?: NavPrefs
}

export function MemberNav({ userName, lang = 'de', navPrefs = [] }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const categories = buildCategories(lang)

  // Flat map for mobile tab lookup
  const allItems = categories.flatMap(c => c.items)
  const mobileItems = MOBILE_TAB_KEYS.map(k => allItems.find(i => i.key === k)!).filter(Boolean)

  const isActive = (href: string) =>
    pathname === href || (href !== '/dashboard' && pathname.startsWith(href))

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className="fixed left-0 top-0 hidden h-screen w-64 flex-col border-r border-border bg-card lg:flex"
        aria-label="Mitglieder Navigation"
      >
        <div className="border-b border-border p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-500">Favorite Member</p>
          <p className="mt-1 truncate text-sm font-semibold text-foreground">{userName}</p>
        </div>

        <nav className="flex-1 overflow-y-auto p-4">
          {categories.map((cat, catIdx) => {
            const visibleItems = applyPrefsToItems(cat.items, navPrefs)
            if (!visibleItems.length) return null
            return (
              <div key={cat.key}>
                <p className={cn(
                  'mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground',
                  catIdx === 0 ? 'mt-2' : 'mt-5',
                )}>
                  {cat.label}
                </p>
                {visibleItems.map(({ key, href, label, Icon, isCta }) => {
                  const active = isActive(href)
                  return (
                    <Link
                      key={key}
                      href={href}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors',
                        isCta
                          ? cn(
                              'my-1 font-black tracking-wide',
                              active
                                ? 'bg-primary text-primary-foreground'
                                : 'bg-primary/90 text-primary-foreground hover:bg-primary',
                            )
                          : active
                            ? 'bg-teal-500/10 text-teal-500'
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                      )}
                    >
                      <Icon size={16} />
                      {label}
                    </Link>
                  )
                })}
              </div>
            )
          })}

          {/* Always-visible customization link */}
          <div className="mt-5">
            <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              Einstellungen
            </p>
            <Link
              href="/konto/menu"
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors',
                pathname === '/konto/menu'
                  ? 'bg-teal-500/10 text-teal-500'
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <SlidersHorizontal size={16} />
              Menu anpassen
            </Link>
          </div>
        </nav>

        <div className="border-t border-border p-4 space-y-2">
          <PushBellButton />
          <LanguageSwitcher currentLang={lang} variant="full" />
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <LogOut size={16} />
            Abmelden
          </button>
        </div>
      </aside>

      {/* Mobile bottom tab bar — fixed 4 tabs */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-50 flex border-t border-border bg-card lg:hidden"
        aria-label="Mobile Navigation"
      >
        {mobileItems.map(({ key, href, label, Icon, isCta }) => {
          const active = isActive(href)
          return (
            <Link
              key={key}
              href={href}
              className={cn(
                'flex flex-1 flex-col items-center gap-1 py-3 text-[10px] font-bold uppercase tracking-wide transition-colors',
                isCta
                  ? cn('bg-primary text-primary-foreground', active && 'opacity-90')
                  : active
                    ? 'text-teal-500'
                    : 'text-muted-foreground',
              )}
            >
              <Icon size={18} />
              <span className="leading-none">{isCta ? 'Anmelden' : label}</span>
            </Link>
          )
        })}
        <button
          onClick={handleLogout}
          className="flex flex-1 flex-col items-center gap-1 py-3 text-[10px] font-bold uppercase tracking-wide text-muted-foreground transition-colors hover:text-foreground"
        >
          <LogOut size={18} />
          Logout
        </button>
      </nav>
    </>
  )
}
