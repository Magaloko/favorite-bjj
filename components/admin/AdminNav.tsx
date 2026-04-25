'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, CheckSquare, CalendarDays, Users, Award,
  ClipboardList, Settings, LogOut, Building2, ScrollText,
  BookOpen, MonitorPlay, FileText, GraduationCap, MoreHorizontal, X, Trophy,
  UsersRound, FileUp, Megaphone, Code2, Palette, BarChart3, SlidersHorizontal, Timer,
  Camera,
} from 'lucide-react'
import { useState, useEffect } from 'react'
import { cn } from '@/lib/utils/cn'
import { createClient } from '@/lib/supabase/client'
import { LanguageSwitcher } from '@/components/LanguageSwitcher'
import { translations, type Lang } from '@/lib/i18n'
import { applyPrefsToItems, type NavPrefs } from '@/lib/nav/types'
import gymConfig from '@/gym.config'

type Role = 'coach' | 'owner' | 'developer'

interface NavItem {
  key: string
  href: string
  label: string
  Icon: React.ElementType
}

// ── Nav item definitions ─────────────────────────────────────────────────────

function getOpsItems(lang: Lang): NavItem[] {
  const n = translations[lang].admin.nav
  return [
    { key: 'admin-dashboard', href: '/admin/dashboard', label: n.dashboard, Icon: LayoutDashboard },
    { key: 'admin-checkin',   href: '/admin/checkin',   label: n.checkin,   Icon: CheckSquare },
    { key: 'admin-klassen',   href: '/admin/klassen',   label: n.klassen,   Icon: CalendarDays },
    { key: 'admin-turniere',  href: '/admin/turniere',  label: n.turniere,  Icon: Trophy },
    { key: 'admin-timer',     href: '/timer',           label: 'Timer',     Icon: Timer },
  ]
}

function getMitgliederItems(lang: Lang): NavItem[] {
  const n = translations[lang].admin.nav
  return [
    { key: 'admin-mitglieder', href: '/admin/mitglieder',    label: n.mitglieder,      Icon: Users },
    { key: 'admin-gruppen',    href: '/admin/gruppen',        label: 'Gruppen',          Icon: UsersRound },
    { key: 'admin-guertel',    href: '/admin/guertel',        label: n.guertel,          Icon: Award },
    { key: 'admin-leads',      href: '/admin/leads',          label: n.leads,            Icon: ClipboardList },
    { key: 'admin-vertrag',    href: '/admin/vertrag-upload', label: 'Vertrag-Upload',   Icon: FileUp },
  ]
}

function getBusinessItems(lang: Lang): NavItem[] {
  const n = translations[lang].admin.nav
  return [
    { key: 'admin-berichte',  href: '/admin/berichte',  label: n.berichte,  Icon: FileText },
    { key: 'admin-broadcast', href: '/admin/broadcast', label: 'Benachrichtigungen', Icon: Megaphone },
  ]
}

function getContentItems(lang: Lang): NavItem[] {
  const n = translations[lang].admin.nav
  return [
    { key: 'admin-blog',       href: '/admin/blog',       label: n.blog,       Icon: BookOpen },
    { key: 'admin-instagram',  href: '/admin/instagram',  label: 'Instagram',  Icon: Camera },
    { key: 'admin-curriculum', href: '/admin/curriculum', label: n.curriculum, Icon: GraduationCap },
    { key: 'admin-hero',       href: '/admin/hero',       label: n.hero,       Icon: MonitorPlay },
  ]
}

// Gym + Einstellungen + Audit + Menu anpassen merged into one section
function getEinstellungenItems(lang: Lang): NavItem[] {
  const n = translations[lang].admin.nav
  return [
    { key: 'admin-gym',           href: '/admin/gym',                label: n.gym,           Icon: Building2 },
    { key: 'admin-einstellungen', href: '/admin/einstellungen',      label: n.einstellungen, Icon: Settings },
    { key: 'admin-audit',         href: '/admin/audit',              label: n.audit,         Icon: ScrollText },
    { key: 'admin-menu',          href: '/admin/einstellungen/menu', label: 'Menu anpassen', Icon: SlidersHorizontal },
  ]
}

function getDeveloperItems(): NavItem[] {
  return [
    { key: 'admin-developer',       href: '/admin/developer',           label: 'Developer Panel',      Icon: Code2 },
    { key: 'admin-developer-theme', href: '/admin/developer/theme',     label: 'Website-Theme',        Icon: Palette },
    { key: 'admin-mitg-dashboard',  href: '/admin/developer/membership', label: 'Mitglieder-Dashboard', Icon: BarChart3 },
  ]
}

function getCoachSidebarItems(lang: Lang): NavItem[] {
  const n = translations[lang].admin.nav
  return [
    { key: 'admin-dashboard', href: '/admin/dashboard', label: n.dashboard, Icon: LayoutDashboard },
    { key: 'admin-checkin',   href: '/admin/checkin',   label: n.checkin,   Icon: CheckSquare },
    { key: 'admin-klassen',   href: '/admin/klassen',   label: n.klassen,   Icon: CalendarDays },
    { key: 'admin-guertel',   href: '/admin/guertel',   label: n.guertel,   Icon: Award },
  ]
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function SectionLabel({ label, first = false }: { label: string; first?: boolean }) {
  return (
    <p className={cn(
      'px-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground',
      first ? 'mt-2 mb-1' : 'mt-5 mb-1',
    )}>
      {label}
    </p>
  )
}

function SidebarLink({
  href, label, Icon, active, violet, onClick,
}: Omit<NavItem, 'key'> & { active: boolean; violet?: boolean; onClick?: () => void }) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 text-sm font-medium transition-colors',
        violet
          ? active
            ? 'bg-violet-500/10 text-violet-600'
            : 'text-violet-500 hover:bg-violet-500/10 hover:text-violet-600'
          : active
            ? 'bg-primary/10 text-primary'
            : 'text-muted-foreground hover:bg-muted hover:text-foreground',
      )}
    >
      <Icon size={16} />
      {label}
    </Link>
  )
}

// ── Desktop sidebar ───────────────────────────────────────────────────────────

interface SidebarContentProps {
  role: Role
  roleBadge: string
  userName: string
  pathname: string
  onLogout: () => void
  currentLang: Lang
  navPrefs: NavPrefs
  pendingApprovals?: number
}

function SidebarContent({
  role, roleBadge, userName, pathname, onLogout, currentLang, navPrefs, pendingApprovals,
}: SidebarContentProps) {
  const t = translations[currentLang].admin
  const s = t.sections
  const isOwnerLevel = role === 'owner' || role === 'developer'

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(href + '/')
  }

  const opsItems          = applyPrefsToItems(getOpsItems(currentLang), navPrefs)
  const mitgliederItems   = applyPrefsToItems(getMitgliederItems(currentLang), navPrefs)
  const businessItems     = applyPrefsToItems(getBusinessItems(currentLang), navPrefs)
  const contentItems      = applyPrefsToItems(getContentItems(currentLang), navPrefs)
  const einstellungenItems = applyPrefsToItems(getEinstellungenItems(currentLang), navPrefs)
  const devItems          = getDeveloperItems()

  return (
    <>
      <div className="border-b border-border p-6">
        <p className={`text-xs font-bold uppercase tracking-widest ${role === 'developer' ? 'text-violet-500' : 'text-primary'}`}>
          {roleBadge}
        </p>
        <p className="mt-1 truncate text-sm font-semibold text-foreground">{userName}</p>
      </div>

      <nav className="flex-1 overflow-y-auto p-3">
        {!isOwnerLevel ? (
          <>
            {getCoachSidebarItems(currentLang).map(({ key, ...item }) => (
              <div key={key} className="relative">
                <SidebarLink {...item} active={isActive(item.href)} />
                {key === 'admin-klassen' && pendingApprovals != null && pendingApprovals > 0 && (
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">
                    {pendingApprovals}
                  </span>
                )}
              </div>
            ))}
          </>
        ) : (
          <>
            {gymConfig.mode === 'full' && (
              <>
                <SectionLabel label={s.ops} first />
                {opsItems.map(({ key, ...item }) => (
                  <SidebarLink key={key} {...item} active={isActive(item.href)} />
                ))}

                <SectionLabel label={s.mitglieder} />
                {mitgliederItems.map(({ key, ...item }) => (
                  <SidebarLink key={key} {...item} active={isActive(item.href)} />
                ))}

                <SectionLabel label={s.business} />
                {businessItems.map(({ key, ...item }) => (
                  <SidebarLink key={key} {...item} active={isActive(item.href)} />
                ))}
              </>
            )}

            <SectionLabel label={s.content} first={gymConfig.mode !== 'full'} />
            {contentItems.map(({ key, ...item }) => (
              <SidebarLink key={key} {...item} active={isActive(item.href)} />
            ))}

            {/* Settings section */}
            <SectionLabel label="System" />
            {einstellungenItems.map(({ key, ...item }) => (
              <SidebarLink key={key} {...item} active={isActive(item.href)} />
            ))}

            {role === 'developer' && (
              <>
                <SectionLabel label="Developer" />
                {devItems.map(({ key, ...item }) => (
                  <SidebarLink key={key} {...item} active={isActive(item.href)} violet />
                ))}
              </>
            )}
          </>
        )}
      </nav>

      <div className="border-t border-border p-3 space-y-2">
        <LanguageSwitcher currentLang={currentLang} variant="full" />
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <LogOut size={16} />
          {t.common.logout}
        </button>
      </div>
    </>
  )
}

// ── Mobile bottom bar ─────────────────────────────────────────────────────────

interface BottomBarProps {
  role: Role
  pathname: string
  onMoreClick: () => void
  currentLang: Lang
}

function getCoachBottomTabs(lang: Lang): NavItem[] {
  return getCoachSidebarItems(lang)
}

function getOwnerBottomTabs(lang: Lang): NavItem[] {
  const n = translations[lang].admin.nav
  return [
    { key: 'admin-dashboard',  href: '/admin/dashboard',  label: n.dashboard,  Icon: LayoutDashboard },
    { key: 'admin-mitglieder', href: '/admin/mitglieder', label: n.mitglieder, Icon: Users },
    { key: 'admin-checkin',    href: '/admin/checkin',    label: n.checkin,    Icon: CheckSquare },
    { key: 'admin-berichte',   href: '/admin/berichte',   label: n.berichte,   Icon: FileText },
  ]
}

function getPublicOnlyBottomTabs(lang: Lang): NavItem[] {
  const n = translations[lang].admin.nav
  return [
    { key: 'admin-gym',           href: '/admin/gym',           label: n.gym,           Icon: Building2 },
    { key: 'admin-einstellungen', href: '/admin/einstellungen', label: n.einstellungen, Icon: Settings },
    { key: 'admin-hero',          href: '/admin/hero',          label: n.hero,          Icon: MonitorPlay },
  ]
}

function BottomBar({ role, pathname, onMoreClick, currentLang }: BottomBarProps) {
  const tabs = gymConfig.mode === 'public-only'
    ? getPublicOnlyBottomTabs(currentLang)
    : role === 'coach' ? getCoachBottomTabs(currentLang) : getOwnerBottomTabs(currentLang)
  const showMore = role === 'owner' || role === 'developer'
  const more = translations[currentLang].admin.common.more

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(href + '/')
  }

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 flex h-16 items-stretch border-t border-border bg-card lg:hidden">
      {tabs.map(({ key, href, label, Icon }) => (
        <Link
          key={key}
          href={href}
          className={cn(
            'flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors',
            isActive(href) ? 'text-primary' : 'text-muted-foreground',
          )}
        >
          <Icon size={20} />
          {label}
        </Link>
      ))}
      {showMore && (
        <button
          onClick={onMoreClick}
          className="flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium text-muted-foreground transition-colors"
        >
          <MoreHorizontal size={20} />
          {more}
        </button>
      )}
    </nav>
  )
}

// ── Owner "Mehr" bottom sheet ─────────────────────────────────────────────────

interface MoreSheetProps {
  role: Role
  pathname: string
  onClose: () => void
  onLogout: () => void
  currentLang: Lang
}

function MoreSheet({ role, pathname, onClose, onLogout, currentLang }: MoreSheetProps) {
  const t = translations[currentLang].admin

  const moreItems: NavItem[] = gymConfig.mode === 'public-only'
    ? [...getContentItems(currentLang), ...getEinstellungenItems(currentLang), ...(role === 'developer' ? getDeveloperItems() : [])]
    : [
        ...getMitgliederItems(currentLang).filter(i => i.key !== 'admin-mitglieder'),
        ...getBusinessItems(currentLang).filter(i => i.key !== 'admin-berichte'),
        ...getContentItems(currentLang),
        ...getEinstellungenItems(currentLang),
        ...(role === 'developer' ? getDeveloperItems() : []),
      ]

  useEffect(() => {
    function onKey(e: KeyboardEvent) { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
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
          {moreItems.map(({ key, href, label, Icon }) => {
            const isDev = href.startsWith('/admin/developer')
            return (
              <Link
                key={key}
                href={href}
                onClick={onClose}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive(href)
                    ? isDev ? 'bg-violet-500/10 text-violet-600' : 'bg-primary/10 text-primary'
                    : isDev ? 'text-violet-500 hover:bg-violet-500/10 hover:text-violet-600' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <Icon size={16} />
                {label}
              </Link>
            )
          })}
        </nav>
        <div className="border-t border-border p-3 space-y-2">
          <LanguageSwitcher currentLang={currentLang} variant="full" />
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

// ── Root export ───────────────────────────────────────────────────────────────

interface Props {
  role: Role
  userName: string
  currentLang: Lang
  navPrefs?: NavPrefs
  pendingApprovals?: number
}

export function AdminNav({ role, userName, currentLang, navPrefs = [], pendingApprovals }: Props) {
  const pathname = usePathname()
  const router = useRouter()
  const [moreOpen, setMoreOpen] = useState(false)

  const roleBadge =
    role === 'developer' ? 'Favorite Developer' :
    role === 'owner'     ? 'Favorite Owner'     : 'Favorite Coach'

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <>
      <aside className="fixed left-0 top-0 hidden h-screen w-60 flex-col border-r border-border bg-card lg:flex">
        <SidebarContent
          role={role}
          roleBadge={roleBadge}
          userName={userName}
          pathname={pathname}
          onLogout={handleLogout}
          currentLang={currentLang}
          navPrefs={navPrefs}
          pendingApprovals={pendingApprovals}
        />
      </aside>

      <BottomBar
        role={role}
        pathname={pathname}
        onMoreClick={() => setMoreOpen(true)}
        currentLang={currentLang}
      />

      {moreOpen && (
        <MoreSheet
          role={role}
          pathname={pathname}
          onClose={() => setMoreOpen(false)}
          onLogout={handleLogout}
          currentLang={currentLang}
        />
      )}
    </>
  )
}
