'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LogOut, ChevronLeft, ChevronRight, ChevronDown, MoreHorizontal, X } from 'lucide-react'
import { useEffect, useState, useCallback } from 'react'
import { cn } from '@/lib/utils/cn'
import { createClient } from '@/lib/supabase/client'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { applyPrefsToItems, type NavPrefs } from '@/lib/nav/types'
import { DeveloperStrip } from './DeveloperStrip'
import type { AdminRole, NavConfig, NavItem } from './types'
import type { Lang } from '@/lib/i18n'
import { translations } from '@/lib/i18n'

interface Props {
  role: AdminRole
  config: NavConfig
  user: { name: string }
  lang: Lang
  navPrefs?: NavPrefs
  pendingApprovals?: number
  collapsed: boolean
  onToggle: () => void
}

const ACCENT_CLASSES: Record<AdminRole, { text: string; bg: string; border: string }> = {
  developer: { text: 'text-violet-500', bg: 'bg-violet-500/10', border: 'border-l-violet-500' },
  owner:     { text: 'text-primary',    bg: 'bg-primary/10',    border: 'border-l-primary' },
  coach:     { text: 'text-orange-400', bg: 'bg-orange-400/10', border: 'border-l-orange-400' },
}

const ROLE_BADGE: Record<AdminRole, string> = {
  developer: 'Favorite Developer',
  owner:     'Favorite Owner',
  coach:     'Favorite Coach',
}

export function AdminSidebar({ role, config, user, lang, navPrefs = [], pendingApprovals, collapsed, onToggle }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const [moreOpen, setMoreOpen] = useState(false)
  const accent = ACCENT_CLASSES[role]
  const t = translations[lang].admin

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(href + '/')
  }

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  const sectionKeys = config.sections.map(s => s.label)

  const [openSections, setOpenSections] = useState<Record<string, boolean>>(() => {
    if (typeof window === 'undefined') return Object.fromEntries(sectionKeys.map(k => [k, true]))
    try {
      const stored = localStorage.getItem('nav_sections')
      return stored ? JSON.parse(stored) : Object.fromEntries(sectionKeys.map(k => [k, true]))
    } catch {
      return Object.fromEntries(sectionKeys.map(k => [k, true]))
    }
  })

  const toggleSection = useCallback((label: string) => {
    setOpenSections(prev => {
      const next = { ...prev, [label]: !prev[label] }
      localStorage.setItem('nav_sections', JSON.stringify(next))
      return next
    })
  }, [])

  const allItems = config.sections.flatMap(s => s.items)
  const mobileTabItems = config.mobileTabKeys
    .map(k => allItems.find(i => i.key === k))
    .filter((i): i is NavItem => i != null)
  const moreItems = allItems.filter(i => !config.mobileTabKeys.includes(i.key))
  const showMore = role === 'owner' || role === 'developer'

  return (
    <>
      {/* Desktop sidebar */}
      <aside className={cn(
        'fixed left-0 top-0 hidden h-screen flex-col border-r border-border bg-card transition-[width] duration-200 lg:flex',
        collapsed ? 'w-14' : 'w-[220px]',
      )}>
        {role === 'developer' && <DeveloperStrip collapsed={collapsed} />}

        <div className={cn(
          'flex shrink-0 items-center border-b border-border',
          collapsed ? 'justify-center px-2 py-4' : 'justify-between px-4 py-4',
        )}>
          {!collapsed && (
            <div className="min-w-0">
              <p className={cn('text-xs font-bold uppercase tracking-widest', accent.text)}>
                {ROLE_BADGE[role]}
              </p>
              <p className="mt-0.5 truncate text-sm font-semibold text-foreground">{user.name}</p>
            </div>
          )}
          <button
            onClick={onToggle}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="shrink-0 rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-2">
          {config.sections.map((section, si) => {
            const visibleItems = applyPrefsToItems(section.items, navPrefs)
            if (!visibleItems.length) return null
            const isOpen = collapsed || (openSections[section.label] ?? true)
            const hasActive = visibleItems.some(i => isActive(i.href))
            return (
              <div key={si} className={si > 0 ? 'mt-1' : ''}>
                {!collapsed && (
                  <button
                    onClick={() => toggleSection(section.label)}
                    className="flex w-full items-center justify-between px-3 py-1.5 text-[9px] font-bold uppercase tracking-widest text-muted-foreground hover:text-foreground transition-colors"
                  >
                    <span className={cn(hasActive && !isOpen && accent.text)}>
                      {section.label}
                    </span>
                    <ChevronDown
                      size={11}
                      className={cn('transition-transform duration-200', isOpen ? 'rotate-0' : '-rotate-90')}
                    />
                  </button>
                )}
                {isOpen && visibleItems.map(({ key, href, label, Icon, accentOverride }) => {
                  const active = isActive(href)
                  const highlight = active || accentOverride
                  return (
                    <div key={key} className="relative">
                      <Link
                        href={href}
                        title={collapsed ? label : undefined}
                        className={cn(
                          'flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors',
                          collapsed && 'justify-center px-0',
                          highlight
                            ? cn(accent.bg, accent.text, 'border-l-2', accent.border)
                            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                        )}
                      >
                        <Icon size={16} className="shrink-0" />
                        {!collapsed && label}
                      </Link>
                      {key === 'admin-klassen' && !collapsed && (pendingApprovals ?? 0) > 0 && (
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">
                          {pendingApprovals}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            )
          })}
        </nav>

        <div className={cn('shrink-0 border-t border-border p-3 space-y-1', collapsed && 'flex flex-col items-center')}>
          {!collapsed && <LanguageSwitcher currentLang={lang} variant="full" />}
          <button
            onClick={handleLogout}
            className={cn(
              'flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
              collapsed && 'w-auto justify-center px-2',
            )}
          >
            <LogOut size={16} className="shrink-0" />
            {!collapsed && t.common.logout}
          </button>
        </div>
      </aside>

      {/* Mobile bottom bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-stretch border-t border-border bg-card lg:hidden">
        {mobileTabItems.map(({ key, href, label, Icon }) => (
          <Link
            key={key}
            href={href}
            className={cn(
              'flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors',
              isActive(href) ? accent.text : 'text-muted-foreground',
            )}
          >
            <Icon size={20} />
            {label}
          </Link>
        ))}
        {showMore && (
          <button
            onClick={() => setMoreOpen(true)}
            className="flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-muted-foreground"
          >
            <MoreHorizontal size={20} />
            {t.common.more}
          </button>
        )}
      </nav>

      {moreOpen && (
        <MoreSheet
          items={moreItems}
          pathname={pathname}
          lang={lang}
          accentClasses={accent}
          onClose={() => setMoreOpen(false)}
          onLogout={handleLogout}
        />
      )}
    </>
  )
}

interface MoreSheetProps {
  items: NavItem[]
  pathname: string
  lang: Lang
  accentClasses: { text: string; bg: string; border: string }
  onClose: () => void
  onLogout: () => void
}

function MoreSheet({ items, pathname, lang, accentClasses, onClose, onLogout }: MoreSheetProps) {
  const t = translations[lang].admin

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(href + '/')
  }

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute bottom-0 left-0 right-0 rounded-t-2xl border-t border-border bg-card pb-6">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <span className="text-sm font-bold text-foreground">{t.common.more}</span>
          <button onClick={onClose} className="p-1 text-muted-foreground"><X size={20} /></button>
        </div>
        <nav className="grid grid-cols-2 gap-1 p-3">
          {items.map(({ key, href, label, Icon, accentOverride }) => {
            const active = isActive(href)
            const highlight = active || accentOverride
            return (
              <Link
                key={key}
                href={href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  highlight
                    ? cn(accentClasses.bg, accentClasses.text)
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <Icon size={16} />
                {label}
              </Link>
            )
          })}
        </nav>
        <div className="border-t border-border p-3 space-y-2">
          <LanguageSwitcher currentLang={lang} variant="full" />
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <LogOut size={16} />
            {t.common.logout}
          </button>
        </div>
      </div>
    </div>
  )
}
