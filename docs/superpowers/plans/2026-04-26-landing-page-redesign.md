# Landing Page Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the landing page with a conversion funnel structure, new 3-column navbar (icon + centered wordmark + Timer link), a live countdown strip for the next class, a dynamic Hero widget using real schedule data, and compact pricing cards with an admin-configurable enrollment fee.

**Architecture:** Schedule data is computed once server-side in `page.tsx` via `getWeekSchedule()`, then `getNextClass()` derives the next/current session. This `NextClassInfo` is passed as props to both `CountdownStrip` and `Hero`; client components handle only the live countdown tick. The enrollment fee is stored in `gym_settings.enrollment_fee` and surfaced in `LandingPricing`.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Supabase, Vitest, inline-style dark design system (`var(--f-mono)`, `var(--f-display)`, `#dc2626`, `#f5f5f0`)

---

## File Map

| File | Action | Responsibility |
|------|--------|---------------|
| `supabase/migrations/20260426_enrollment_fee.sql` | Create | DB column for enrollment fee |
| `components/public/ScheduleWidget.tsx` | Modify | Add `startsAtISO`, `endsAtISO` to `PublicSession` |
| `lib/schedule.ts` | Modify | Pass UTC timestamps; export `NextClassInfo` + `getNextClass()` |
| `lib/i18n/de.ts` | Modify | Add `timer: 'Timer'` to navbar translations |
| `lib/i18n/en.ts` | Modify | Add `timer: 'Timer'` to navbar translations |
| `lib/i18n/ru.ts` | Modify | Add `timer: 'Таймер'` to navbar translations |
| `components/public/CountdownClient.tsx` | Create | Client-only live countdown display |
| `components/public/CountdownStrip.tsx` | Create | Static strip below navbar with next class countdown |
| `components/public/NavBar.tsx` | Modify | 3-col layout: icon left, wordmark center, Timer link right |
| `components/public/Hero.tsx` | Modify | Dynamic widget using `NextClassInfo` prop |
| `components/public/LandingPricing.tsx` | Modify | Add `enrollmentFee` prop + note below cards |
| `app/actions/gym-settings.ts` | Modify | Add `updateEnrollmentFee` server action |
| `components/admin/EnrollmentFeeForm.tsx` | Create | Client form for admin to edit enrollment fee |
| `app/(admin)/admin/einstellungen/page.tsx` | Modify | Render `EnrollmentFeeForm` |
| `app/(public)/page.tsx` | Modify | New section order, fetch enrollment_fee, pass new props |
| `app/actions/__tests__/schedule-next-class.test.ts` | Create | Unit tests for `getNextClass` |

---

## Task 1: DB Migration — enrollment_fee

**Files:**
- Create: `supabase/migrations/20260426_enrollment_fee.sql`

- [ ] **Step 1: Write the migration**

```sql
-- supabase/migrations/20260426_enrollment_fee.sql
ALTER TABLE gym_settings
  ADD COLUMN IF NOT EXISTS enrollment_fee integer NOT NULL DEFAULT 0;
```

- [ ] **Step 2: Apply the migration**

```bash
npx supabase db push
```

Expected: migration applies without error. If Supabase CLI is unavailable, run the SQL directly in the Supabase dashboard SQL editor.

- [ ] **Step 3: Commit**

```bash
git add supabase/migrations/20260426_enrollment_fee.sql
git commit -m "feat(db): add enrollment_fee column to gym_settings"
```

---

## Task 2: Add UTC timestamps to PublicSession + getNextClass

**Files:**
- Modify: `components/public/ScheduleWidget.tsx:8-16`
- Modify: `lib/schedule.ts`
- Create: `app/actions/__tests__/schedule-next-class.test.ts`

- [ ] **Step 1: Add `startsAtISO` and `endsAtISO` to `PublicSession`**

In `components/public/ScheduleWidget.tsx`, extend `PublicSession` (lines 8–16):

```ts
export interface PublicSession {
  id: string
  name: string
  time: string
  endTime: string
  level: 'beginner' | 'all' | 'advanced' | 'kids'
  gi: boolean
  trainer: string
  startsAtISO: string   // UTC ISO string from DB
  endsAtISO: string     // UTC ISO string from DB
}
```

- [ ] **Step 2: Export NextClassInfo type and getNextClass from lib/schedule.ts**

At the top of `lib/schedule.ts`, after the imports, add:

```ts
export interface NextClassInfo {
  name: string
  startsAt: Date
  endsAt: Date
  isLive: boolean
}
```

At the bottom of `lib/schedule.ts`, add:

```ts
/** Returns the next upcoming or currently live class from the week schedule. */
export function getNextClass(schedule: PublicDaySchedule[]): NextClassInfo | null {
  const now = new Date()
  for (const day of schedule) {
    for (const session of day.sessions) {
      const startsAt = new Date(session.startsAtISO)
      const endsAt = new Date(session.endsAtISO)
      if (endsAt > now) {
        return {
          name: session.name,
          startsAt,
          endsAt,
          isLive: startsAt <= now,
        }
      }
    }
  }
  return null
}
```

- [ ] **Step 3: Pass UTC timestamps through in getWeekSchedule**

In `lib/schedule.ts`, inside the `targetDay.sessions.push({...})` block (currently around line 126), add the two new fields:

```ts
targetDay.sessions.push({
  id:          s.id,
  name:        classType?.name ?? 'Training',
  time:        `${sParts.hour}:${sParts.minute}`,
  endTime:     `${eParts.hour}:${eParts.minute}`,
  level:       (classType?.level ?? 'all') as PublicDaySchedule['sessions'][number]['level'],
  gi:          classType?.gi ?? true,
  trainer:     coachName ?? 'Favorite Coach',
  startsAtISO: s.starts_at,   // raw UTC ISO from DB
  endsAtISO:   s.ends_at,     // raw UTC ISO from DB
})
```

- [ ] **Step 4: Write the failing test**

Create `app/actions/__tests__/schedule-next-class.test.ts`:

```ts
import { describe, it, expect } from 'vitest'
import { getNextClass } from '@/lib/schedule'
import type { PublicDaySchedule } from '@/components/public/ScheduleWidget'

function makeSchedule(sessions: { startsAtISO: string; endsAtISO: string; name: string }[]): PublicDaySchedule[] {
  return [{
    dayLabel: 'Montag',
    dayShort: 'MO',
    dateLabel: '28.04',
    isoDate: '2026-04-28',
    sessions: sessions.map(s => ({
      id: '1', name: s.name, time: '18:00', endTime: '19:30',
      level: 'all' as const, gi: true, trainer: 'Coach',
      startsAtISO: s.startsAtISO, endsAtISO: s.endsAtISO,
    })),
  }]
}

describe('getNextClass', () => {
  it('returns null when all sessions have ended', () => {
    const past = makeSchedule([{
      name: 'Gi', startsAtISO: '2020-01-01T16:00:00Z', endsAtISO: '2020-01-01T17:30:00Z',
    }])
    expect(getNextClass(past)).toBeNull()
  })

  it('returns upcoming session with isLive=false', () => {
    const future = new Date(Date.now() + 2 * 60 * 60 * 1000)
    const laterFuture = new Date(Date.now() + 3.5 * 60 * 60 * 1000)
    const schedule = makeSchedule([{
      name: 'No-Gi', startsAtISO: future.toISOString(), endsAtISO: laterFuture.toISOString(),
    }])
    const result = getNextClass(schedule)
    expect(result).not.toBeNull()
    expect(result!.name).toBe('No-Gi')
    expect(result!.isLive).toBe(false)
  })

  it('returns live session with isLive=true', () => {
    const past = new Date(Date.now() - 30 * 60 * 1000)
    const future = new Date(Date.now() + 60 * 60 * 1000)
    const schedule = makeSchedule([{
      name: 'Gi All-Level', startsAtISO: past.toISOString(), endsAtISO: future.toISOString(),
    }])
    const result = getNextClass(schedule)
    expect(result!.name).toBe('Gi All-Level')
    expect(result!.isLive).toBe(true)
  })

  it('skips ended sessions and returns next one', () => {
    const endedFuture = makeSchedule([
      { name: 'Old', startsAtISO: '2020-01-01T16:00:00Z', endsAtISO: '2020-01-01T17:00:00Z' },
      { name: 'Next', startsAtISO: new Date(Date.now() + 60 * 60 * 1000).toISOString(), endsAtISO: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString() },
    ])
    expect(getNextClass(endedFuture)!.name).toBe('Next')
  })
})
```

- [ ] **Step 5: Run test to verify it fails**

```bash
npx vitest run app/actions/__tests__/schedule-next-class.test.ts
```

Expected: FAIL — `getNextClass` not yet exported / `startsAtISO` missing.

- [ ] **Step 6: Run test to verify it passes**

After completing Steps 2–3 above:

```bash
npx vitest run app/actions/__tests__/schedule-next-class.test.ts
```

Expected: 4/4 PASS.

- [ ] **Step 7: Commit**

```bash
git add components/public/ScheduleWidget.tsx lib/schedule.ts app/actions/__tests__/schedule-next-class.test.ts
git commit -m "feat(schedule): add UTC timestamps to PublicSession, export getNextClass"
```

---

## Task 3: i18n — Add Timer to Navbar Translations

**Files:**
- Modify: `lib/i18n/de.ts:365-378`
- Modify: `lib/i18n/en.ts:365-378`
- Modify: `lib/i18n/ru.ts:365-378`

- [ ] **Step 1: Add timer key to de.ts navbar block**

In `lib/i18n/de.ts`, inside `navbar: { ... }`, add after `login: 'Login',`:

```ts
navbar: {
  trainingsplan: 'Trainingsplan',
  team: 'Team',
  programme: 'Programme',
  preise: 'Preise',
  blog: 'Blog',
  kontakt: 'Kontakt',
  trialCta: '1 WOCHE GRATIS',
  ariaHome: 'Favorite BJJ — Zur Startseite',
  ariaOpenMenu: 'Menü öffnen',
  ariaCloseMenu: 'Menü schließen',
  ariaMainMenu: 'Hauptmenü',
  login: 'Login',
  timer: 'Timer',
},
```

- [ ] **Step 2: Add timer key to en.ts navbar block**

```ts
navbar: {
  trainingsplan: 'Schedule',
  team: 'Team',
  programme: 'Programs',
  preise: 'Pricing',
  blog: 'Blog',
  kontakt: 'Contact',
  trialCta: '1 WEEK FREE',
  ariaHome: 'Favorite BJJ — Home',
  ariaOpenMenu: 'Open menu',
  ariaCloseMenu: 'Close menu',
  ariaMainMenu: 'Main menu',
  login: 'Login',
  timer: 'Timer',
},
```

- [ ] **Step 3: Add timer key to ru.ts navbar block**

```ts
navbar: {
  trainingsplan: 'Расписание',
  team: 'Команда',
  programme: 'Программы',
  preise: 'Цены',
  blog: 'Блог',
  kontakt: 'Контакты',
  trialCta: '1 НЕДЕЛЯ БЕСПЛАТНО',
  ariaHome: 'Favorite BJJ — На главную',
  ariaOpenMenu: 'Открыть меню',
  ariaCloseMenu: 'Закрыть меню',
  ariaMainMenu: 'Главное меню',
  login: 'Войти',
  timer: 'Таймер',
},
```

- [ ] **Step 4: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors relating to the `timer` key.

- [ ] **Step 5: Commit**

```bash
git add lib/i18n/de.ts lib/i18n/en.ts lib/i18n/ru.ts
git commit -m "feat(i18n): add timer key to navbar translations"
```

---

## Task 4: CountdownClient + CountdownStrip

**Files:**
- Create: `components/public/CountdownClient.tsx`
- Create: `components/public/CountdownStrip.tsx`

- [ ] **Step 1: Create CountdownClient.tsx**

```tsx
'use client'

import { useEffect, useState } from 'react'

interface Props {
  startsAt: string  // UTC ISO
  endsAt: string    // UTC ISO
  isLive: boolean
}

function formatDuration(ms: number): string {
  if (ms <= 0) return '0:00'
  const totalSeconds = Math.floor(ms / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const mm = String(minutes).padStart(2, '0')
  const ss = String(seconds).padStart(2, '0')
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`
}

export function CountdownClient({ startsAt, endsAt, isLive }: Props) {
  const [remaining, setRemaining] = useState<number>(() => {
    const ref = isLive ? new Date(endsAt) : new Date(startsAt)
    return Math.max(0, ref.getTime() - Date.now())
  })

  useEffect(() => {
    const ref = isLive ? new Date(endsAt) : new Date(startsAt)
    const tick = () => setRemaining(Math.max(0, ref.getTime() - Date.now()))
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [startsAt, endsAt, isLive])

  return (
    <span style={{
      fontFamily: 'var(--f-mono)',
      fontSize: 11,
      fontWeight: 700,
      color: '#f5f5f0',
      letterSpacing: '0.06em',
    }}>
      {formatDuration(remaining)}
    </span>
  )
}
```

- [ ] **Step 2: Create CountdownStrip.tsx**

```tsx
import Link from 'next/link'
import { CountdownClient } from '@/components/public/CountdownClient'
import type { NextClassInfo } from '@/lib/schedule'

interface Props {
  nextClass: NextClassInfo | null
}

export function CountdownStrip({ nextClass }: Props) {
  if (!nextClass) return null

  const { name, startsAt, endsAt, isLive } = nextClass
  const label = isLive ? 'Jetzt' : 'Nächste Klasse'
  const suffix = isLive ? 'endet in' : 'beginnt in'

  return (
    <div style={{
      background: 'rgba(10,10,10,0.97)',
      borderBottom: '1px solid rgba(245,245,240,0.06)',
      height: 44,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {isLive && (
          <div style={{
            width: 6, height: 6,
            borderRadius: '50%',
            background: '#dc2626',
            animation: 'pulse 2s infinite',
            flexShrink: 0,
          }} />
        )}
        <span style={{
          fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700,
          letterSpacing: '0.22em', textTransform: 'uppercase',
          color: isLive ? '#dc2626' : '#9a9a96',
        }}>
          {label}:
        </span>
        <span style={{
          fontFamily: 'var(--f-mono)', fontSize: 11, fontWeight: 700,
          color: '#f5f5f0', letterSpacing: '0.06em',
        }}>
          {name}
        </span>
        <span style={{
          fontFamily: 'var(--f-mono)', fontSize: 9,
          color: '#6b6b68', letterSpacing: '0.1em',
        }}>
          {suffix}
        </span>
        <CountdownClient
          startsAt={startsAt.toISOString()}
          endsAt={endsAt.toISOString()}
          isLive={isLive}
        />
      </div>

      <Link
        href="/trainingsplan"
        style={{
          fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700,
          letterSpacing: '0.14em', textTransform: 'uppercase',
          color: '#9a9a96', textDecoration: 'none',
        }}
      >
        → Stundenplan
      </Link>
    </div>
  )
}
```

- [ ] **Step 3: Run TypeScript check**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add components/public/CountdownClient.tsx components/public/CountdownStrip.tsx
git commit -m "feat(landing): add CountdownClient and CountdownStrip components"
```

---

## Task 5: NavBar Redesign

**Files:**
- Modify: `components/public/NavBar.tsx`

- [ ] **Step 1: Replace the NavBar desktop layout**

Replace the entire content of `components/public/NavBar.tsx` with:

```tsx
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
          padding: '0 20px', height: 64,
          position: 'relative',
        }}>
          {/* Left: icon logo */}
          <Link href="/" aria-label={t.ariaHome} style={{ flexShrink: 0, lineHeight: 0, zIndex: 1 }}>
            <Image
              src="/logo-icon.svg"
              alt={gymConfig.name}
              width={34}
              height={34}
              priority
              style={{ height: 34, width: 'auto', objectFit: 'contain' }}
            />
          </Link>

          {/* Center: wordmark (absolute, desktop only) */}
          <Link
            href="/"
            aria-label={t.ariaHome}
            className="hidden md:flex"
            style={{
              position: 'absolute',
              left: '50%',
              transform: 'translateX(-50%)',
              flexDirection: 'column',
              alignItems: 'center',
              textDecoration: 'none',
              lineHeight: 1,
            }}
          >
            <span style={{
              fontFamily: 'var(--f-display)',
              fontSize: 15,
              fontWeight: 900,
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
              color: 'transparent',
              WebkitTextStroke: `1px ${C.chalk}`,
              lineHeight: 1.1,
            }}>
              FAVORITE
            </span>
            <span style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 7,
              fontWeight: 700,
              letterSpacing: '0.3em',
              textTransform: 'uppercase',
              color: C.crimson,
              marginTop: 1,
            }}>
              JIU JITSU ACADEMY
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex" style={{ alignItems: 'center', gap: 28, zIndex: 1 }}>
            {navLinks.map(link => {
              const active = isActive(pathname, link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  style={{
                    position: 'relative',
                    fontFamily: 'var(--f-mono)', fontSize: 11, fontWeight: active ? 700 : 400,
                    letterSpacing: '0.1em', textTransform: 'uppercase',
                    color: active ? C.chalk : C.muted,
                    textDecoration: 'none',
                    paddingBottom: 4,
                  }}
                >
                  {link.label}
                  {active && (
                    <span style={{
                      position: 'absolute', bottom: -20, left: 0, right: 0,
                      height: 2, background: C.crimson,
                    }} />
                  )}
                </Link>
              )
            })}

            {/* Timer link */}
            <Link
              href="/timer"
              style={{
                position: 'relative',
                fontFamily: 'var(--f-mono)', fontSize: 11, fontWeight: timerActive ? 700 : 400,
                letterSpacing: '0.1em', textTransform: 'uppercase',
                color: timerActive ? C.chalk : C.muted,
                textDecoration: 'none',
                paddingBottom: 4,
                display: 'flex', alignItems: 'center', gap: 4,
              }}
            >
              ⏱ {t.timer}
              {timerActive && (
                <span style={{
                  position: 'absolute', bottom: -20, left: 0, right: 0,
                  height: 2, background: C.crimson,
                }} />
              )}
            </Link>

            {/* Actions */}
            <LanguageSwitcher currentLang={currentLang} />
            {!isPublicOnly && (
              <Link
                href="/login"
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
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
            <Link
              href="/trial"
              style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                background: C.crimson, padding: '10px 20px', height: 40,
                fontFamily: 'var(--f-mono)', fontSize: 10, fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '0.18em',
                color: C.chalk, textDecoration: 'none',
              }}
            >
              {t.trialCta}
            </Link>
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden"
            onClick={() => setOpen(v => !v)}
            aria-label={open ? t.ariaCloseMenu : t.ariaOpenMenu}
            aria-expanded={open}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: 44, height: 44, background: 'none', border: 'none',
              color: C.chalk, cursor: 'pointer', flexShrink: 0, zIndex: 1,
            }}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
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
            src="/logo-icon.svg"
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
          <div style={{ marginTop: 8 }}>
            <LanguageSwitcher currentLang={currentLang} variant="full" />
          </div>
        </div>
      </aside>
    </>
  )
}
```

- [ ] **Step 2: Run TypeScript check**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/public/NavBar.tsx
git commit -m "feat(navbar): 3-col layout with icon left, wordmark center, Timer link"
```

---

## Task 6: Hero Widget — Dynamic Data

**Files:**
- Modify: `components/public/Hero.tsx`

- [ ] **Step 1: Add nextClass prop and dynamic widget**

Replace the entire `components/public/Hero.tsx` with:

```tsx
'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState, useEffect, useCallback } from 'react'
import type { HeroSlide } from '@/app/actions/hero-slides'
import type { Lang } from '@/lib/i18n'
import type { NextClassInfo } from '@/lib/schedule'
import { CountdownClient } from '@/components/public/CountdownClient'

function formatTime(date: Date) {
  return date.toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit' })
}

interface HeroProps {
  slides: HeroSlide[]
  lang?: Lang
  heroTagline?: string | null
  heroStrip?: string | null
  nextClass: NextClassInfo | null
}

export function Hero({ slides, heroTagline, heroStrip, nextClass }: HeroProps) {
  const [current, setCurrent] = useState(0)
  const [paused, setPaused] = useState(false)

  const next = useCallback(() => setCurrent(c => (c + 1) % Math.max(slides.length, 1)), [slides.length])

  useEffect(() => {
    if (paused || slides.length <= 1) return
    const t = setInterval(next, 6000)
    return () => clearInterval(t)
  }, [next, paused, slides.length])

  return (
    <section
      className="tatami-dark"
      style={{
        position: 'relative',
        minHeight: '100svh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        overflow: 'hidden',
        padding: '0 0 60px',
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Background image from slide */}
      {slides.length > 0 && slides[current]?.image_url && (
        <Image
          src={slides[current].image_url!}
          alt={slides[current].image_alt ?? ''}
          fill
          priority
          sizes="100vw"
          style={{ objectFit: 'cover', objectPosition: 'center', opacity: 0.5 }}
        />
      )}

      {/* Dark overlay */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(180deg, rgba(10,10,10,0.4) 0%, rgba(10,10,10,0.1) 40%, rgba(10,10,10,0.85) 100%), linear-gradient(90deg, rgba(10,10,10,0.7) 0%, rgba(10,10,10,0.2) 50%, rgba(10,10,10,0.1) 100%)',
        zIndex: 1,
      }} />

      {/* Left vertical meta strip */}
      <div style={{
        position: 'absolute',
        left: 24,
        top: '50%',
        transform: 'translateY(-50%)',
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        gap: 16,
        writingMode: 'vertical-rl',
        textOrientation: 'mixed',
      }}>
        <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#8c8c89' }}>
          {heroStrip ?? 'EST. 2014 · WIEN · 2. BEZIRK'}
        </span>
        <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#dc2626' }}>
          {heroTagline ?? 'A ARTE SUAVE'}
        </span>
      </div>

      {/* Dynamic class widget top-right */}
      {nextClass && (
        <div style={{
          position: 'absolute',
          top: 90,
          right: 24,
          zIndex: 10,
          background: 'rgba(10,10,10,0.75)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(245,245,240,0.12)',
          padding: '14px 18px',
          minWidth: 180,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            {nextClass.isLive && (
              <div style={{
                width: 6, height: 6,
                background: '#dc2626',
                animation: 'pulse 2s infinite',
              }} />
            )}
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#f5f5f0' }}>
              {nextClass.isLive ? 'Auf der Matte' : 'Nächste Klasse'}
            </span>
          </div>
          <div style={{ fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 900, color: '#f5f5f0', textTransform: 'uppercase', marginBottom: 4 }}>
            {nextClass.name}
          </div>
          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#9a9a96', marginBottom: 10 }}>
            {formatTime(nextClass.startsAt)} – {formatTime(nextClass.endsAt)}
          </div>
          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#6b6b68', marginBottom: 4 }}>
            {nextClass.isLive ? 'endet in' : 'beginnt in'}
          </div>
          <CountdownClient
            startsAt={nextClass.startsAt.toISOString()}
            endsAt={nextClass.endsAt.toISOString()}
            isLive={nextClass.isLive}
          />
        </div>
      )}

      {/* Main content */}
      <div className="relative z-[5] max-w-[900px] px-6 sm:px-12 lg:px-[60px]">
        <h1 style={{
          fontFamily: 'var(--f-display)',
          fontSize: 'clamp(80px, 12vw, 180px)',
          fontWeight: 900,
          textTransform: 'uppercase',
          letterSpacing: '-0.02em',
          lineHeight: 0.85,
          color: '#f5f5f0',
          marginBottom: 24,
        }}>
          Die sanfte{' '}
          <span style={{ color: '#dc2626' }}>Kunst.</span>
        </h1>

        <p style={{
          fontFamily: 'var(--f-serif)',
          fontSize: 18,
          color: '#d6d1c3',
          maxWidth: 520,
          lineHeight: 1.6,
          fontStyle: 'italic',
          marginBottom: 36,
        }}>
          Brazilian Jiu-Jitsu für alle — vom ersten Rollversuch bis zum Schwarzgurt.
          Wien, seit 2014.
        </p>

        <div style={{ display: 'flex', gap: 12 }}>
          <Link
            href="/trial"
            style={{
              display: 'inline-block',
              background: '#dc2626',
              color: '#f5f5f0',
              padding: '16px 32px',
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.18em',
              textDecoration: 'none',
            }}
          >
            1 Woche gratis →
          </Link>
          <Link
            href="/trainingsplan"
            style={{
              display: 'inline-block',
              background: 'transparent',
              color: '#f5f5f0',
              padding: '16px 32px',
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.18em',
              textDecoration: 'none',
              border: '1px solid rgba(245,245,240,0.7)',
            }}
          >
            Stundenplan
          </Link>
        </div>
      </div>

      {/* Slide dots */}
      {slides.length > 1 && (
        <div style={{
          position: 'absolute',
          bottom: 24,
          right: 24,
          zIndex: 10,
          display: 'flex',
          gap: 6,
        }}>
          {slides.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              style={{
                width: i === current ? 24 : 6,
                height: 3,
                background: i === current ? '#dc2626' : 'rgba(245,245,240,0.3)',
                border: 'none',
                cursor: 'pointer',
                transition: 'all 0.3s',
                padding: 0,
              }}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  )
}
```

- [ ] **Step 2: Run TypeScript check**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/public/Hero.tsx
git commit -m "feat(hero): dynamic next class widget using real schedule data"
```

---

## Task 7: LandingPricing — Compact + Enrollment Fee

**Files:**
- Modify: `components/public/LandingPricing.tsx`

- [ ] **Step 1: Add enrollmentFee prop and render note**

In `components/public/LandingPricing.tsx`:

1. Update the `Props` interface:

```ts
interface Props { plans: PricingPlan[]; lang: Lang; enrollmentFee: number }
```

2. Update the function signature:

```ts
export function LandingPricing({ plans, lang, enrollmentFee }: Props) {
```

3. Reduce card padding from `'32px 28px'` to `'20px 20px'` (find the `padding: '32px 28px'` style on the card div and change it).

4. After the closing `</div>` of the pricing cards grid and before the "Full overview link" div, add:

```tsx
{/* Enrollment fee note */}
{enrollmentFee > 0 && (
  <div style={{
    textAlign: 'center',
    marginTop: 20,
    fontFamily: 'var(--f-mono)',
    fontSize: 10,
    color: '#8c8c89',
    letterSpacing: '0.06em',
  }}>
    * Einmalige Anmeldegebühr: {enrollmentFee} € · gilt für alle Mitgliedschaften
  </div>
)}
```

- [ ] **Step 2: Run TypeScript check**

```bash
npx tsc --noEmit
```

Expected: no errors. If `page.tsx` now shows a missing prop error for `enrollmentFee`, that is expected — it will be fixed in Task 9.

- [ ] **Step 3: Commit**

```bash
git add components/public/LandingPricing.tsx
git commit -m "feat(pricing): compact cards, add enrollment fee note"
```

---

## Task 8: Admin — Enrollment Fee Field

**Files:**
- Modify: `app/actions/gym-settings.ts`
- Create: `components/admin/EnrollmentFeeForm.tsx`
- Modify: `app/(admin)/admin/einstellungen/page.tsx`

- [ ] **Step 1: Add updateEnrollmentFee server action**

In `app/actions/gym-settings.ts`, append:

```ts
export async function updateEnrollmentFee(fee: number): Promise<{ success?: true; error?: string }> {
  const ok = await assertOwner()
  if ('error' in ok) return { error: ok.error }
  if (fee < 0 || !Number.isInteger(fee)) return { error: 'Ungültiger Betrag.' }

  const supabase = await createClient()
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const { error } = await (supabase as any).from('gym_settings')
    .update({ enrollment_fee: fee, updated_at: new Date().toISOString() })
    .eq('id', 1)
  if (error) return { error: `Speichern fehlgeschlagen: ${error.message}` }
  revalidatePath('/', 'layout')
  return { success: true }
}
```

- [ ] **Step 2: Create EnrollmentFeeForm.tsx**

```tsx
'use client'

import { useState } from 'react'
import { updateEnrollmentFee } from '@/app/actions/gym-settings'

interface Props {
  initialValue: number
}

export function EnrollmentFeeForm({ initialValue }: Props) {
  const [fee, setFee] = useState(initialValue)
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setMsg(null)
    const result = await updateEnrollmentFee(fee)
    setSaving(false)
    setMsg(result.success ? 'Gespeichert.' : (result.error ?? 'Fehler.'))
  }

  return (
    <div className="rounded border border-border bg-card p-4">
      <h3 className="mb-3 text-sm font-bold text-foreground">Anmeldegebühr</h3>
      <form onSubmit={handleSubmit} className="flex items-end gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs text-muted-foreground">Einmalige Anmeldegebühr (€)</label>
          <input
            type="number"
            min={0}
            step={1}
            value={fee}
            onChange={e => setFee(Number(e.target.value))}
            className="w-32 rounded border border-border bg-input px-3 py-2 text-sm text-foreground"
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded bg-primary px-4 py-2 text-xs font-bold text-primary-foreground disabled:opacity-50"
        >
          {saving ? 'Speichern…' : 'Speichern'}
        </button>
        {msg && <span className="text-xs text-muted-foreground">{msg}</span>}
      </form>
      <p className="mt-2 text-xs text-muted-foreground">
        0 € = wird auf der Website nicht angezeigt
      </p>
    </div>
  )
}
```

- [ ] **Step 3: Add EnrollmentFeeForm to einstellungen page**

In `app/(admin)/admin/einstellungen/page.tsx`:

1. Add to the Promise.all at the top (after the `pricingResult` line):

```ts
const [classTypesResult, coachesResult, membersResult, pricingResult, settingsResult] = await Promise.all([
  supabase.from('class_types').select('id, name, description, level, gi, image_url').order('name'),
  supabase.from('profiles').select('id, full_name, role').eq('role', 'coach').order('full_name'),
  supabase.from('profiles').select('id, full_name, role').eq('role', 'member').order('full_name'),
  supabase.from('pricing_plans').select('id, category, duration_months, price_per_month, total_price, highlighted, active').order('category').order('duration_months', { ascending: false }),
  (supabase as any).from('gym_settings').select('enrollment_fee').eq('id', 1).single(),
])
```

2. Add import at the top of the file:

```ts
import { EnrollmentFeeForm } from '@/components/admin/EnrollmentFeeForm'
```

3. Add the form after the `<PricingEditor>` block:

```tsx
<div className="mt-6">
  <EnrollmentFeeForm initialValue={settingsResult?.data?.enrollment_fee ?? 0} />
</div>
```

- [ ] **Step 4: Run TypeScript check**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add app/actions/gym-settings.ts components/admin/EnrollmentFeeForm.tsx app/(admin)/admin/einstellungen/page.tsx
git commit -m "feat(admin): add enrollment fee field to settings page"
```

---

## Task 9: page.tsx — Wire Everything Together

**Files:**
- Modify: `app/(public)/page.tsx`

- [ ] **Step 1: Replace page.tsx with the complete new version**

```tsx
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { Hero } from '@/components/public/Hero'
import { StatsBar } from '@/components/public/StatsBar'
import { ScheduleWidget } from '@/components/public/ScheduleWidget'
import { CoachSection } from '@/components/public/CoachSection'
import { ProgramsGrid } from '@/components/public/ProgramsGrid'
import { LandingPricing } from '@/components/public/LandingPricing'
import { TrialCTA } from '@/components/public/TrialCTA'
import { BlogSection } from '@/components/public/BlogSection'
import { InstagramSection } from '@/components/public/InstagramSection'
import { TournamentSection } from '@/components/public/TournamentSection'
import { QuizSection } from '@/components/public/QuizSection'
import { CountdownStrip } from '@/components/public/CountdownStrip'
import { getPricingPlans } from '@/lib/pricing'
import { getWeekSchedule, getNextClass } from '@/lib/schedule'
import { getActiveHeroSlides } from '@/app/actions/hero-slides'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import { createClient } from '@/lib/supabase/server'
import gymConfig from '@/gym.config'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Favorite Brazilian Jiu-Jitsu Academy — BJJ Gym in Wien',
  description:
    'Trainiere Brazilian Jiu-Jitsu in Wien. Gi All level, No-Gi Beginner, Kids Jiu Jitsu, Advanced, Wrestle Jitsu. 1 Woche kostenlos testen.',
}

/* eslint-disable @typescript-eslint/no-explicit-any */

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) redirect('/dashboard')

  const rawLang = (await cookies()).get('lang')?.value
  const lang = resolveLang(rawLang)

  const [schedule, pricingPlans, slides, gymSettingsRes] = await Promise.all([
    getWeekSchedule(),
    getPricingPlans(),
    getActiveHeroSlides(),
    (supabase as any)
      .from('gym_settings')
      .select('address_line1, address_line2, postal_code, city, public_transport, parking_info, map_embed_url, hero_tagline, hero_strip, enrollment_fee')
      .eq('id', 1)
      .single(),
  ])

  const gs = gymSettingsRes?.data as {
    address_line1: string | null
    address_line2: string | null
    postal_code: string | null
    city: string | null
    public_transport: string | null
    parking_info: string | null
    map_embed_url: string | null
    hero_tagline: string | null
    hero_strip: string | null
    enrollment_fee: number | null
  } | null

  const nextClass = getNextClass(schedule)
  const enrollmentFee = gs?.enrollment_fee ?? 0

  return (
    <>
      <CountdownStrip nextClass={nextClass} />
      <Hero
        slides={slides}
        lang={lang}
        heroTagline={gs?.hero_tagline}
        heroStrip={gs?.hero_strip}
        nextClass={nextClass}
      />
      <StatsBar />
      <ProgramsGrid />
      <ScheduleWidget schedule={schedule} lang={lang} />
      <LandingPricing plans={pricingPlans} lang={lang} enrollmentFee={enrollmentFee} />
      <CoachSection lang={lang} />
      <TournamentSection lang={lang} />
      <QuizSection />
      <BlogSection />
      <InstagramSection />
      <TrialCTA lang={lang} />
    </>
  )
}
```

- [ ] **Step 2: Run TypeScript check**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Run full test suite**

```bash
npx vitest run
```

Expected: all tests pass (including the new `schedule-next-class` tests).

- [ ] **Step 4: Commit**

```bash
git add app/(public)/page.tsx
git commit -m "feat(landing): new section order, wire CountdownStrip, dynamic Hero, enrollment fee"
```

---

## Done

All tasks complete. The landing page now has:
- Conversion funnel section order
- Navbar: icon left, wordmark center, Timer link
- Live countdown strip (next or current class)
- Hero widget with real schedule data
- Compact pricing cards with admin-configurable enrollment fee
