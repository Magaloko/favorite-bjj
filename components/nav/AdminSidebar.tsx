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

const ACCENT: Record<AdminRole, { text: string; bg: string }> = {
  developer: { text: 'text-violet-400', bg: 'bg-violet-500/10' },
  owner:     { text: 'text-primary',    bg: 'bg-primary/10'    },
  coach:     { text: 'text-orange-400', bg: 'bg-orange-400/10' },
}

const ROLE_LABEL: Record<AdminRole, string> = {
  developer: 'Developer',
  owner:     'Owner',
  coach:     'Coach',
}

function Divider() {
  return <div className="my-1 h-px bg-border" />
}

function NavBadge({ value }: { value: number }) {
  if (!value) return null
  return (
    <span className="ml-auto flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold tabular-nums text-white">
      {value > 99 ? '99+' : value}
    </span>
  )
}

interface ItemRowProps {
  item: NavItem
  active: boolean
  accent: { text: string; bg: string }
  collapsed: boolean
  badge?: number
  pendingApprovals?: number
}

function ItemRow({ item, active, accent, collapsed, pendingApprovals }: ItemRowProps) {
  const [open, setOpen] = useState(false)
  const hasSubItems = (item.items?.length ?? 0) > 0
  const badgeValue = item.key === 'admin-klassen' ? (pendingApprovals ?? 0) : (typeof item.badge === 'number' ? item.badge : 0)
  const highlight = active || item.accentOverride

  if (hasSubItems && !collapsed) {
    return (
      <div>
        <button
          onClick={() => setOpen(v => !v)}
          className={cn(
            'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
            highlight ? cn(accent.bg, accent.text) : 'text-muted-foreground hover:bg-muted hover:text-foreground',
          )}
        >
          <item.Icon size={16} className="shrink-0" />
          <span className="flex-1 text-left">{item.label}</span>
          {typeof badgeValue === 'number' && badgeValue > 0 && <NavBadge value={badgeValue} />}
          <ChevronDown size={14} className={cn('shrink-0 transition-transform duration-150', open && 'rotate-180')} />
        </button>
        {open && (
          <div className="mt-0.5 ml-9 flex flex-col gap-0.5">
            {item.items!.map(sub => (
              <Link
                key={sub.href}
                href={sub.href}
                className="flex items-center justify-between rounded-md px-2 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <span>{sub.label}</span>
                {sub.badge != null && <NavBadge value={sub.badge} />}
              </Link>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <Link
      href={item.href}
      title={collapsed ? item.label : undefined}
      className={cn(
        'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
        collapsed && 'justify-center px-2',
        highlight ? cn(accent.bg, accent.text) : 'text-muted-foreground hover:bg-muted hover:text-foreground',
      )}
    >
      <item.Icon size={16} className="shrink-0" />
      {!collapsed && (
        <>
          <span className="flex-1">{item.label}</span>
          {typeof badgeValue === 'number' && badgeValue > 0 && <NavBadge value={badgeValue} />}
          {item.badge != null && typeof item.badge !== 'number' && item.badge}
        </>
      )}
    </Link>
  )
}

export function AdminSidebar({ role, config, user, lang, navPrefs = [], pendingApprovals, collapsed, onToggle }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const [moreOpen, setMoreOpen] = useState(false)
  const accent = ACCENT[role]
  const t = translations[lang].admin

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(href + '/')
  }

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  const allItems = config.sections.flatMap(s => s.items)
  const mobileTabItems = config.mobileTabKeys
    .map(k => allItems.find(i => i.key === k))
    .filter((i): i is NavItem => i != null)
  const moreItems = allItems.filter(i => !config.mobileTabKeys.includes(i.key))
  const showMore = role === 'owner' || role === 'developer'

  const initials = user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()

  return (
    <>
      {/* Desktop sidebar */}
      <aside className={cn(
        'fixed left-0 top-0 hidden h-screen flex-col border-r border-border bg-card transition-[width] duration-200 lg:flex',
        collapsed ? 'w-14' : 'w-[220px]',
      )}>
        {role === 'developer' && <DeveloperStrip collapsed={collapsed} />}

        {/* Header */}
        <div className={cn(
          'flex shrink-0 items-center gap-3 border-b border-border px-3 py-3',
          collapsed && 'justify-center px-2',
        )}>
          {!collapsed && (
            <>
              <div className={cn(
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white',
                role === 'developer' ? 'bg-violet-500' : role === 'coach' ? 'bg-orange-400' : 'bg-primary',
              )}>
                {initials}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-foreground leading-tight">{user.name}</p>
                <p className={cn('text-[10px] font-bold uppercase tracking-widest leading-tight', accent.text)}>
                  {ROLE_LABEL[role]}
                </p>
              </div>
            </>
          )}
          <button
            onClick={onToggle}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={cn(
              'shrink-0 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
              collapsed && 'p-1',
            )}
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto p-2 space-y-0.5">
          {config.sections.map((section, si) => {
            const visibleItems = applyPrefsToItems(section.items, navPrefs)
            if (!visibleItems.length) return null
            return (
              <div key={si}>
                {si > 0 && <Divider />}
                <div className="space-y-0.5">
                  {visibleItems.map(item => (
                    <ItemRow
                      key={item.key}
                      item={item}
                      active={isActive(item.href)}
                      accent={accent}
                      collapsed={collapsed}
                      pendingApprovals={pendingApprovals}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </nav>

        {/* Footer */}
        <div className={cn('shrink-0 border-t border-border p-2 space-y-1', collapsed && 'flex flex-col items-center gap-1')}>
          {!collapsed && <LanguageSwitcher currentLang={lang} variant="full" />}
          <button
            onClick={handleLogout}
            className={cn(
              'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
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
          accent={accent}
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
  accent: { text: string; bg: string }
  onClose: () => void
  onLogout: () => void
}

function MoreSheet({ items, pathname, lang, accent, onClose, onLogout }: MoreSheetProps) {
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
            return (
              <Link
                key={key}
                href={href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  active || accentOverride
                    ? cn(accent.bg, accent.text)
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
