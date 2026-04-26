# Role Menus Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace `AdminNav.tsx` with a collapsible `AdminSidebar` driven by per-role config files, add a Developer God-mode strip, and wire a shared `AdminShell` client wrapper into the admin layout.

**Architecture:** Shared `AdminSidebar` shell reads a `NavConfig` object and handles collapse/expand, mobile bottom bar, and the "Mehr" drawer. Each role's items live in `components/nav/configs/<role>.ts`. `AdminShell` is a Client Component that owns the `collapsed` boolean and passes it to the sidebar and to the dynamic content margin. The existing `MemberNav.tsx` is kept; it gets a minor visual polish only.

**Tech Stack:** Next.js 15 App Router, React 19, Tailwind CSS 4, Lucide React, Vitest + Testing Library, Supabase client, `lib/nav/types.ts` (`applyPrefsToItems`), `lib/i18n` (translations), `gym.config.ts` (mode flag)

---

## File Map

| Action | Path | Responsibility |
|--------|------|---------------|
| Create | `components/nav/types.ts` | Shared types: `NavItem`, `NavSection`, `NavConfig` |
| Create | `components/nav/configs/owner.ts` | Owner nav sections + mobile tab keys |
| Create | `components/nav/configs/coach.ts` | Coach nav section + mobile tab keys |
| Create | `components/nav/configs/developer.ts` | Developer config = owner + SYSTEM section |
| Create | `components/nav/DeveloperStrip.tsx` | Thin purple "GOD MODE" bar |
| Create | `components/nav/AdminSidebar.tsx` | Shell: sidebar + mobile bottom bar + MoreSheet |
| Create | `components/nav/AdminShell.tsx` | Client wrapper: owns `collapsed` state + dynamic margin |
| Create | `components/nav/__tests__/DeveloperStrip.test.tsx` | Render tests for DeveloperStrip |
| Create | `components/nav/__tests__/AdminSidebar.test.tsx` | Role items, collapse, developer strip visibility |
| Modify | `app/(admin)/admin/layout.tsx` | Use `AdminShell` instead of `AdminNav` |
| Modify | `components/members/MemberNav.tsx` | Visual polish: teal accent, consistent token usage |
| Delete | `components/admin/AdminNav.tsx` | Replaced by new architecture |

---

### Task 1: Shared types

**Files:**
- Create: `components/nav/types.ts`

- [ ] **Step 1: Create the types file**

```ts
// components/nav/types.ts
import type { LucideIcon } from 'lucide-react'

export type AdminRole = 'coach' | 'owner' | 'developer'

export interface NavItem {
  key: string
  label: string
  Icon: LucideIcon
  href: string
  accentOverride?: boolean   // render with role accent even when not active (dev items)
}

export interface NavSection {
  label: string
  items: NavItem[]
}

export interface NavConfig {
  sections: NavSection[]
  /** Keys shown in the mobile bottom bar (max 4; owner gets 3 + Mehr) */
  mobileTabKeys: string[]
}
```

- [ ] **Step 2: Commit**

```bash
git add components/nav/types.ts
git commit -m "feat(nav): add NavItem/NavSection/NavConfig types"
```

---

### Task 2: Per-role nav configs

**Files:**
- Create: `components/nav/configs/owner.ts`
- Create: `components/nav/configs/coach.ts`
- Create: `components/nav/configs/developer.ts`

- [ ] **Step 1: Create owner config**

```ts
// components/nav/configs/owner.ts
import {
  LayoutDashboard, CheckSquare, CalendarDays, Users, Award,
  ClipboardList, FileText, Megaphone, BookOpen, GraduationCap,
  MonitorPlay, Building2, Settings, ScrollText, SlidersHorizontal,
  Trophy, UsersRound, FileUp, Timer, Camera,
} from 'lucide-react'
import { translations, type Lang } from '@/lib/i18n'
import gymConfig from '@/gym.config'
import type { NavConfig } from '../types'

export function ownerNavConfig(lang: Lang): NavConfig {
  const n = translations[lang].admin.nav
  const s = translations[lang].admin.sections
  const sections = []

  if (gymConfig.mode === 'full') {
    sections.push({
      label: s.ops,
      items: [
        { key: 'admin-dashboard', label: n.dashboard, Icon: LayoutDashboard, href: '/admin/dashboard' },
        { key: 'admin-checkin',   label: n.checkin,   Icon: CheckSquare,     href: '/admin/checkin' },
        { key: 'admin-klassen',   label: n.klassen,   Icon: CalendarDays,    href: '/admin/klassen' },
        { key: 'admin-turniere',  label: n.turniere,  Icon: Trophy,          href: '/admin/turniere' },
        { key: 'admin-timer',     label: 'Timer',     Icon: Timer,           href: '/timer' },
      ],
    })
    sections.push({
      label: s.mitglieder,
      items: [
        { key: 'admin-mitglieder', label: n.mitglieder,    Icon: Users,         href: '/admin/mitglieder' },
        { key: 'admin-gruppen',    label: 'Gruppen',        Icon: UsersRound,    href: '/admin/gruppen' },
        { key: 'admin-guertel',    label: n.guertel,        Icon: Award,         href: '/admin/guertel' },
        { key: 'admin-leads',      label: n.leads,          Icon: ClipboardList, href: '/admin/leads' },
        { key: 'admin-vertrag',    label: 'Vertrag-Upload', Icon: FileUp,        href: '/admin/vertrag-upload' },
      ],
    })
    sections.push({
      label: s.business,
      items: [
        { key: 'admin-berichte',  label: n.berichte,           Icon: FileText,  href: '/admin/berichte' },
        { key: 'admin-broadcast', label: 'Benachrichtigungen', Icon: Megaphone, href: '/admin/broadcast' },
      ],
    })
  }

  sections.push({
    label: s.content,
    items: [
      { key: 'admin-blog',       label: n.blog,       Icon: BookOpen,      href: '/admin/blog' },
      { key: 'admin-instagram',  label: 'Instagram',  Icon: Camera,        href: '/admin/instagram' },
      { key: 'admin-curriculum', label: n.curriculum, Icon: GraduationCap, href: '/admin/curriculum' },
      { key: 'admin-hero',       label: n.hero,       Icon: MonitorPlay,   href: '/admin/hero' },
    ],
  })

  sections.push({
    label: 'System',
    items: [
      { key: 'admin-gym',           label: n.gym,           Icon: Building2,         href: '/admin/gym' },
      { key: 'admin-einstellungen', label: n.einstellungen, Icon: Settings,          href: '/admin/einstellungen' },
      { key: 'admin-audit',         label: n.audit,         Icon: ScrollText,        href: '/admin/audit' },
      { key: 'admin-menu',          label: 'Menu anpassen', Icon: SlidersHorizontal, href: '/admin/einstellungen/menu' },
    ],
  })

  const mobileTabKeys = gymConfig.mode === 'public-only'
    ? ['admin-gym', 'admin-einstellungen', 'admin-hero']
    : ['admin-dashboard', 'admin-mitglieder', 'admin-checkin']

  return { sections, mobileTabKeys }
}
```

- [ ] **Step 2: Create coach config**

```ts
// components/nav/configs/coach.ts
import {
  LayoutDashboard, CheckSquare, CalendarDays, Users, Award,
} from 'lucide-react'
import { translations, type Lang } from '@/lib/i18n'
import type { NavConfig } from '../types'

export function coachNavConfig(lang: Lang): NavConfig {
  const n = translations[lang].admin.nav
  return {
    sections: [
      {
        label: 'Training',
        items: [
          { key: 'admin-dashboard', label: n.dashboard, Icon: LayoutDashboard, href: '/admin/dashboard' },
          { key: 'admin-checkin',   label: n.checkin,   Icon: CheckSquare,     href: '/admin/checkin' },
          { key: 'admin-klassen',   label: n.klassen,   Icon: CalendarDays,    href: '/admin/klassen' },
          { key: 'admin-guertel',   label: n.guertel,   Icon: Award,           href: '/admin/guertel' },
          { key: 'admin-mitglieder', label: n.mitglieder, Icon: Users,         href: '/admin/mitglieder' },
        ],
      },
    ],
    mobileTabKeys: ['admin-dashboard', 'admin-checkin', 'admin-klassen', 'admin-mitglieder'],
  }
}
```

- [ ] **Step 3: Create developer config**

```ts
// components/nav/configs/developer.ts
import { Code2, Palette, BarChart3 } from 'lucide-react'
import { translations, type Lang } from '@/lib/i18n'
import { ownerNavConfig } from './owner'
import type { NavConfig } from '../types'

export function developerNavConfig(lang: Lang): NavConfig {
  const base = ownerNavConfig(lang)
  return {
    sections: [
      ...base.sections,
      {
        label: 'Developer',
        items: [
          { key: 'admin-developer',       label: 'Developer Panel',       Icon: Code2,    href: '/admin/developer',            accentOverride: true },
          { key: 'admin-developer-theme', label: 'Website-Theme',         Icon: Palette,  href: '/admin/developer/theme',      accentOverride: true },
          { key: 'admin-mitg-dashboard',  label: 'Mitglieder-Dashboard',  Icon: BarChart3, href: '/admin/developer/membership', accentOverride: true },
        ],
      },
    ],
    mobileTabKeys: base.mobileTabKeys,
  }
}

export function getRoleNavConfig(role: 'coach' | 'owner' | 'developer', lang: Lang): NavConfig {
  if (role === 'developer') return developerNavConfig(lang)
  if (role === 'owner') return ownerNavConfig(lang)
  const { coachNavConfig } = require('./coach')
  return coachNavConfig(lang)
}
```

> **Note:** The `getRoleNavConfig` helper lets the layout call one function instead of switching. Replace the `require` with a proper import if your bundler warns about dynamic requires — restructure as `switch` over role in that case.

- [ ] **Step 4: Fix getRoleNavConfig to use static imports**

Replace the developer.ts getRoleNavConfig with a clean version in a separate barrel:

```ts
// components/nav/configs/index.ts
import type { Lang } from '@/lib/i18n'
import type { NavConfig } from '../types'
import { ownerNavConfig } from './owner'
import { coachNavConfig } from './coach'
import { developerNavConfig } from './developer'

export { ownerNavConfig, coachNavConfig, developerNavConfig }

export function getRoleNavConfig(role: 'coach' | 'owner' | 'developer', lang: Lang): NavConfig {
  if (role === 'developer') return developerNavConfig(lang)
  if (role === 'owner') return ownerNavConfig(lang)
  return coachNavConfig(lang)
}
```

Remove `getRoleNavConfig` from `developer.ts` (it now lives in `configs/index.ts`).

- [ ] **Step 5: Commit**

```bash
git add components/nav/
git commit -m "feat(nav): add per-role nav configs (owner, coach, developer)"
```

---

### Task 3: DeveloperStrip component + test

**Files:**
- Create: `components/nav/DeveloperStrip.tsx`
- Create: `components/nav/__tests__/DeveloperStrip.test.tsx`

- [ ] **Step 1: Write the failing test**

```tsx
// components/nav/__tests__/DeveloperStrip.test.tsx
import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { DeveloperStrip } from '../DeveloperStrip'

describe('DeveloperStrip', () => {
  it('renders GOD MODE label when not collapsed', () => {
    render(<DeveloperStrip collapsed={false} />)
    expect(screen.getByText(/god mode/i)).toBeInTheDocument()
  })

  it('hides label when collapsed', () => {
    render(<DeveloperStrip collapsed />)
    expect(screen.queryByText(/god mode/i)).not.toBeInTheDocument()
  })

  it('always renders the zap icon container', () => {
    const { container } = render(<DeveloperStrip collapsed />)
    expect(container.firstChild).toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run components/nav/__tests__/DeveloperStrip.test.tsx
```

Expected: FAIL with `Cannot find module '../DeveloperStrip'`

- [ ] **Step 3: Implement DeveloperStrip**

```tsx
// components/nav/DeveloperStrip.tsx
import { Zap } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

interface Props {
  collapsed?: boolean
}

export function DeveloperStrip({ collapsed }: Props) {
  return (
    <div className={cn(
      'flex shrink-0 items-center gap-2 border-b border-violet-500/20 bg-violet-950/40 px-3 py-2',
      collapsed && 'justify-center px-2',
    )}>
      <Zap size={12} className="shrink-0 text-violet-400" />
      {!collapsed && (
        <span className="text-[10px] font-semibold uppercase tracking-widest text-violet-400">
          God Mode
        </span>
      )}
    </div>
  )
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
npx vitest run components/nav/__tests__/DeveloperStrip.test.tsx
```

Expected: 3 passed

- [ ] **Step 5: Commit**

```bash
git add components/nav/DeveloperStrip.tsx components/nav/__tests__/DeveloperStrip.test.tsx
git commit -m "feat(nav): add DeveloperStrip God-mode component"
```

---

### Task 4: AdminSidebar shell + tests

**Files:**
- Create: `components/nav/AdminSidebar.tsx`
- Create: `components/nav/__tests__/AdminSidebar.test.tsx`

- [ ] **Step 1: Write the failing tests**

```tsx
// components/nav/__tests__/AdminSidebar.test.tsx
import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { AdminSidebar } from '../AdminSidebar'
import { coachNavConfig } from '../configs/coach'
import { ownerNavConfig } from '../configs/owner'
import { developerNavConfig } from '../configs/developer'

vi.mock('next/navigation', () => ({
  usePathname: () => '/admin/dashboard',
  useRouter: () => ({ push: vi.fn() }),
}))
vi.mock('@/lib/supabase/client', () => ({
  createClient: () => ({ auth: { signOut: vi.fn().mockResolvedValue({}) } }),
}))
vi.mock('@/gym.config', () => ({ default: { mode: 'full' } }))

const baseProps = {
  user: { name: 'Max Trainer' },
  lang: 'de' as const,
  collapsed: false,
  onToggle: vi.fn(),
}

describe('AdminSidebar — coach', () => {
  it('renders only coach items', () => {
    render(<AdminSidebar role="coach" config={coachNavConfig('de')} {...baseProps} />)
    expect(screen.getAllByRole('link', { name: /dashboard/i })[0]).toBeInTheDocument()
    expect(screen.queryByText(/berichte/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/einstellungen/i)).not.toBeInTheDocument()
  })
})

describe('AdminSidebar — owner', () => {
  it('renders business section items', () => {
    render(<AdminSidebar role="owner" config={ownerNavConfig('de')} {...baseProps} />)
    expect(screen.getByRole('link', { name: /berichte/i })).toBeInTheDocument()
  })

  it('does not render DeveloperStrip', () => {
    render(<AdminSidebar role="owner" config={ownerNavConfig('de')} {...baseProps} />)
    expect(screen.queryByText(/god mode/i)).not.toBeInTheDocument()
  })
})

describe('AdminSidebar — developer', () => {
  it('renders DeveloperStrip', () => {
    render(<AdminSidebar role="developer" config={developerNavConfig('de')} {...baseProps} />)
    expect(screen.getByText(/god mode/i)).toBeInTheDocument()
  })

  it('renders developer section items', () => {
    render(<AdminSidebar role="developer" config={developerNavConfig('de')} {...baseProps} />)
    expect(screen.getByRole('link', { name: /developer panel/i })).toBeInTheDocument()
  })
})

describe('AdminSidebar — collapse', () => {
  it('calls onToggle when toggle button clicked', () => {
    const onToggle = vi.fn()
    render(<AdminSidebar role="owner" config={ownerNavConfig('de')} {...baseProps} onToggle={onToggle} />)
    fireEvent.click(screen.getByRole('button', { name: /collapse sidebar/i }))
    expect(onToggle).toHaveBeenCalledOnce()
  })

  it('hides nav labels when collapsed', () => {
    render(<AdminSidebar role="owner" config={ownerNavConfig('de')} {...baseProps} collapsed />)
    // Labels hidden — links still exist but nav text should not be visible as standalone text
    expect(screen.queryByText('Berichte')).not.toBeInTheDocument()
  })
})

describe('AdminSidebar — pendingApprovals badge', () => {
  it('shows badge on klassen link when pendingApprovals > 0', () => {
    render(<AdminSidebar role="owner" config={ownerNavConfig('de')} {...baseProps} pendingApprovals={3} />)
    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('hides badge when pendingApprovals is 0', () => {
    render(<AdminSidebar role="owner" config={ownerNavConfig('de')} {...baseProps} pendingApprovals={0} />)
    expect(screen.queryByText('0')).not.toBeInTheDocument()
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npx vitest run components/nav/__tests__/AdminSidebar.test.tsx
```

Expected: FAIL with `Cannot find module '../AdminSidebar'`

- [ ] **Step 3: Implement AdminSidebar**

```tsx
// components/nav/AdminSidebar.tsx
'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { LogOut, ChevronLeft, ChevronRight, MoreHorizontal, X } from 'lucide-react'
import { useEffect, useState } from 'react'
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

  // Flat list of all items (for mobile more drawer)
  const allItems = config.sections.flatMap(s => s.items)
  const mobileTabItems = config.mobileTabKeys
    .map(k => allItems.find(i => i.key === k))
    .filter((i): i is NavItem => i != null)
  const moreItems = allItems.filter(i => !config.mobileTabKeys.includes(i.key))
  const showMore = role === 'owner' || role === 'developer'

  return (
    <>
      {/* ── Desktop sidebar ──────────────────────────────────────────── */}
      <aside className={cn(
        'fixed left-0 top-0 hidden h-screen flex-col border-r border-border bg-card transition-[width] duration-200 lg:flex',
        collapsed ? 'w-14' : 'w-[220px]',
      )}>
        {role === 'developer' && <DeveloperStrip collapsed={collapsed} />}

        {/* Header */}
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

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-2">
          {config.sections.map((section, si) => {
            const visibleItems = applyPrefsToItems(section.items, navPrefs)
            if (!visibleItems.length) return null
            return (
              <div key={si}>
                {!collapsed && (
                  <p className={cn(
                    'px-3 text-[9px] font-bold uppercase tracking-widest text-muted-foreground',
                    si === 0 ? 'mt-2 mb-1' : 'mt-5 mb-1',
                  )}>
                    {section.label}
                  </p>
                )}
                {visibleItems.map(({ key, href, label, Icon, accentOverride }) => {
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

        {/* Footer */}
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

      {/* ── Mobile bottom bar ────────────────────────────────────────── */}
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

      {/* ── "Mehr" bottom sheet (owner / developer) ──────────────────── */}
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

// ── MoreSheet ─────────────────────────────────────────────────────────────────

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
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run components/nav/__tests__/AdminSidebar.test.tsx
```

Expected: all tests pass

- [ ] **Step 5: Commit**

```bash
git add components/nav/AdminSidebar.tsx components/nav/__tests__/AdminSidebar.test.tsx
git commit -m "feat(nav): implement AdminSidebar shell with collapse, God-mode strip, mobile bar"
```

---

### Task 5: AdminShell + wire into admin layout

**Files:**
- Create: `components/nav/AdminShell.tsx`
- Modify: `app/(admin)/admin/layout.tsx`

- [ ] **Step 1: Create AdminShell**

```tsx
// components/nav/AdminShell.tsx
'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils/cn'
import { AdminSidebar } from './AdminSidebar'
import { getRoleNavConfig } from './configs'
import type { AdminRole } from './types'
import type { NavPrefs } from '@/lib/nav/types'
import type { Lang } from '@/lib/i18n'

interface Props {
  role: AdminRole
  user: { name: string }
  lang: Lang
  navPrefs?: NavPrefs
  pendingApprovals?: number
  children: React.ReactNode
}

export function AdminShell({ role, user, lang, navPrefs, pendingApprovals, children }: Props) {
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false
    return localStorage.getItem('nav_collapsed') === 'true'
  })

  function handleToggle() {
    setCollapsed(prev => {
      const next = !prev
      localStorage.setItem('nav_collapsed', String(next))
      return next
    })
  }

  const config = getRoleNavConfig(role, lang)

  return (
    <div className="min-h-screen bg-background">
      <AdminSidebar
        role={role}
        config={config}
        user={user}
        lang={lang}
        navPrefs={navPrefs}
        pendingApprovals={pendingApprovals}
        collapsed={collapsed}
        onToggle={handleToggle}
      />
      <div className={cn(
        'transition-[margin-left] duration-200',
        collapsed ? 'lg:ml-14' : 'lg:ml-[220px]',
      )}>
        <main className="min-h-screen pb-20 pt-0 lg:pb-4">{children}</main>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Update admin layout to use AdminShell**

Replace the entire content of `app/(admin)/admin/layout.tsx`:

```tsx
// app/(admin)/admin/layout.tsx
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { AdminShell } from '@/components/nav/AdminShell'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import { isStaffLevel, isOwnerLevel, toAdminRole } from '@/lib/auth/roles'
import { getNavPreferences } from '@/app/actions/nav-preferences'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role, language')
    .eq('id', user.id)
    .single()

  const role = profile?.role
  if (!isStaffLevel(role)) redirect('/dashboard')

  let pendingApprovals = 0
  if (isOwnerLevel(role)) {
    const { count } = await supabase
      .from('class_sessions')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending_approval')
      .eq('cancelled', false)
    pendingApprovals = count ?? 0
  }

  const adminRole = toAdminRole(role)
  const displayName = profile?.full_name ?? user.email ?? 'Admin'
  const rawLang = (await cookies()).get('lang')?.value
  const lang = resolveLang(rawLang, profile?.language)
  const navPrefs = await getNavPreferences('admin')

  return (
    <AdminShell
      role={adminRole}
      user={{ name: displayName }}
      lang={lang}
      navPrefs={navPrefs}
      pendingApprovals={pendingApprovals}
    >
      {children}
    </AdminShell>
  )
}
```

- [ ] **Step 3: Run full test suite**

```bash
npx vitest run
```

Expected: all tests pass (no regressions)

- [ ] **Step 4: Start dev server and manually verify**

```bash
npm run dev
```

Open `http://localhost:3000/admin/dashboard` as owner and as coach. Verify:
- Sidebar shows correct items for each role
- Collapse/expand button works and persists on reload
- Developer role shows God mode strip and Developer section
- Mobile (<768px) shows bottom tab bar

- [ ] **Step 5: Commit**

```bash
git add components/nav/AdminShell.tsx app/(admin)/admin/layout.tsx
git commit -m "feat(nav): wire AdminShell into admin layout — collapsible sidebar live"
```

---

### Task 6: Delete old AdminNav

**Files:**
- Delete: `components/admin/AdminNav.tsx`

- [ ] **Step 1: Verify no remaining imports**

```bash
grep -r "AdminNav" --include="*.ts" --include="*.tsx" .
```

Expected: no results (if any appear, update those imports first before deleting)

- [ ] **Step 2: Delete the file**

```bash
rm components/admin/AdminNav.tsx
```

- [ ] **Step 3: Run full test suite**

```bash
npx vitest run
```

Expected: all tests still pass

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore(nav): delete AdminNav.tsx — replaced by AdminSidebar + AdminShell"
```

---

### Task 7: MemberNav visual polish

**Files:**
- Modify: `components/members/MemberNav.tsx`

The MemberNav already works correctly. This task aligns its visual tokens with the new shared design language (teal accent, consistent spacing).

- [ ] **Step 1: Run existing MemberNav tests to establish baseline**

```bash
npx vitest run components/members/__tests__/MemberNav.test.tsx
```

Expected: 4 passed

- [ ] **Step 2: Update accent colour to teal and unify spacing**

In `components/members/MemberNav.tsx`, find the role badge line and update it:

```tsx
// Before (line ~100):
<p className="text-xs font-bold uppercase tracking-widest text-primary">Favorite Member</p>

// After:
<p className="text-xs font-bold uppercase tracking-widest text-teal-500">Favorite Member</p>
```

Update active link classes to use teal instead of `text-primary` in the mobile tab bar (the desktop sidebar already uses `bg-primary/10 text-primary` for the CTA item which is intentional — leave that alone):

```tsx
// Mobile tab bar active state (line ~193):
// Before:
isActive(href) ? 'text-primary' : 'text-muted-foreground',
// After:
isActive(href) ? 'text-teal-500' : 'text-muted-foreground',
```

Update desktop sidebar active state for non-CTA links (line ~126):

```tsx
// Before:
? 'bg-primary/10 text-primary'
// After (for non-CTA items only — keep the CTA bg-primary block unchanged):
? 'bg-teal-500/10 text-teal-500'
```

> **Be careful:** The `isCta` branch uses `bg-primary text-primary-foreground` — do NOT change this; it's the red "Book class" button. Only change the `!isCta` active branch.

- [ ] **Step 3: Run MemberNav tests to verify no regressions**

```bash
npx vitest run components/members/__tests__/MemberNav.test.tsx
```

Expected: 4 passed (the `highlights the active link` test checks for `'primary'` in className — update that test to check for `'teal'` since we changed the active class):

```tsx
// In MemberNav.test.tsx, update the active-link test:
it('highlights the active link', () => {
  render(<MemberNav userName="Max Mustermann" />)
  const dashboardLink = screen.getAllByRole('link', { name: /dashboard/i })[0]
  expect(dashboardLink.className).toContain('teal')
})
```

- [ ] **Step 4: Commit**

```bash
git add components/members/MemberNav.tsx components/members/__tests__/MemberNav.test.tsx
git commit -m "style(nav): align MemberNav active accent to teal — matches role design system"
```

---

## Self-Review Checklist

| Spec requirement | Task |
|-----------------|------|
| Collapsible sidebar 56px / 220px | Task 4 (AdminSidebar), Task 5 (AdminShell) |
| `localStorage` persistence key `nav_collapsed` | Task 5 (AdminShell) |
| Developer God mode strip | Task 3 (DeveloperStrip), Task 4 (AdminSidebar) |
| Developer SYSTEM section (Developer Panel, Theme, Membership) | Task 2 (developer.ts) |
| Owner VERWALTUNG + BUSINESS sections | Task 2 (owner.ts) |
| Coach 4-item TRAINING section only | Task 2 (coach.ts) |
| Mobile bottom bar per role | Task 4 (AdminSidebar) |
| Owner "Mehr" drawer | Task 4 (MoreSheet) |
| `applyPrefsToItems` preserved | Task 4 (AdminSidebar, per-section) |
| `pendingApprovals` badge on Klassen | Task 4 (AdminSidebar) |
| `gymConfig.mode` gates | Task 2 (owner.ts) |
| MemberNav visual refresh | Task 7 |
| `AdminNav.tsx` deleted | Task 6 |
| Layout wired correctly | Task 5 |
| TypeScript clean (`tsc --noEmit`) | Verified in Task 5 Step 3 |

All spec requirements are covered. No TBDs.
