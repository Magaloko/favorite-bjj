# Admin Dashboard Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the owner-view of the admin dashboard with an Action-First layout: Nächste-Klasse hero, 4 stat cards, a prioritised action list, and today's schedule.

**Architecture:** Four small tasks in dependency order. Extend `getAdminDashboard()` with three new counts, update `AdminStatCard` with an accent-colour prop, create the stateless `ActionItemsList` component, then rewrite the owner branch of the dashboard page. Coach view is untouched throughout.

**Tech Stack:** Next.js 15 App Router, Supabase, inline-style design system (CSS vars `--f-mono`, `--f-display`, colours `#dc2626`, `#f5f5f0`, etc.).

---

## Codebase patterns to know

- Server actions: `'use server'` top of file, `createClient()` for session-based queries, `(supabase as any).from(...)` for untyped tables.
- Components in `components/admin/` use inline `style={{}}` props matching the dark theme.
- Dashboard page: `app/(admin)/admin/dashboard/page.tsx` — two branches: `role === 'coach'` and the owner fallback. **Only touch the owner branch.**
- `getAdminDashboard()` return type is declared inline on the function — update both the type and the return statement together.
- `AdminStatCard` uses Tailwind classes for layout, inline style only for the optional accent.

---

## Task 1: Add `accentColor` prop to `AdminStatCard`

**Files:**
- Modify: `components/admin/AdminStatCard.tsx`

Current file content:
```tsx
interface AdminStatCardProps {
  label: string
  value: number | string
  highlight?: boolean
}

export function AdminStatCard({ label, value, highlight = false }: AdminStatCardProps) {
  return (
    <div className="border border-border bg-card p-6">
      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
      <p
        className={`mt-2 text-4xl font-black ${highlight ? 'text-primary' : 'text-foreground'}`}
        style={{ fontFamily: 'var(--font-mono)' }}
      >
        {value}
      </p>
    </div>
  )
}
```

- [ ] **Step 1: Replace the file with the updated version**

```tsx
interface AdminStatCardProps {
  label: string
  value: number | string
  highlight?: boolean
  accentColor?: string
}

export function AdminStatCard({ label, value, highlight = false, accentColor }: AdminStatCardProps) {
  return (
    <div
      className="border border-border bg-card p-6"
      style={accentColor ? { borderTop: `2px solid ${accentColor}` } : undefined}
    >
      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
      <p
        className={`mt-2 text-4xl font-black ${highlight ? 'text-primary' : 'text-foreground'}`}
        style={{ fontFamily: 'var(--font-mono)', color: accentColor && !highlight ? accentColor : undefined }}
      >
        {value}
      </p>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd D:/favorite-bjj && npx tsc --noEmit 2>&1 | grep "AdminStatCard" | head -10
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/admin/AdminStatCard.tsx
git commit -m "feat(admin): add accentColor prop to AdminStatCard"
```

---

## Task 2: Extend `getAdminDashboard()` with three new counts

**Files:**
- Modify: `app/actions/admin.ts`

The three new fields added to the owner-level `Promise.all` block (which starts with `const weekAgo = ...`):

| Field | Query |
|-------|-------|
| `pendingTournamentPlacements` | `tournament_participants` WHERE `placement_source = 'member'` AND `placement_confirmed = false` |
| `newMembersThisWeek` | `profiles` WHERE `role = 'member'` AND `created_at >= weekAgo` |
| `pendingSessionApprovals` | `class_sessions` WHERE `status = 'pending_approval'` AND `cancelled = false` |

`openLeadsCount` is derived — no new query: `leadsByStatus.totals.new + leadsByStatus.totals.contacted`.

- [ ] **Step 1: Update the return type of `getAdminDashboard()`**

Find the return type annotation on `getAdminDashboard` (the `Promise<{...}>` declaration). Add three new optional fields:

```typescript
export async function getAdminDashboard(): Promise<{
  role: 'coach' | 'owner' | 'developer'
  checkinsToday: number
  bookingsToday: number
  todaySessions: TodaySession[]
  activeMembers?: number
  newLeads?: number
  promotionsReady?: PromotionReady[]
  leadsByStatus?: LeadsByStatus
  todayAttendance?: TodayAttendanceSummary
  pendingTournamentPlacements?: number
  newMembersThisWeek?: number
  pendingSessionApprovals?: number
  error?: string
}>
```

- [ ] **Step 2: Add the three queries to the owner-level `Promise.all`**

Find the owner-level `Promise.all` that destructures `[membersResult, leadsResult, promotionsResult, beltsResult, allLeadsResult]`. Extend it with three more queries:

```typescript
const [membersResult, leadsResult, promotionsResult, beltsResult, allLeadsResult,
       tournamentPlacementsResult, newMembersResult, pendingSessionsResult] = await Promise.all([
  supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('role', 'member'),
  supabase
    .from('leads')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'new')
    .gte('created_at', weekAgo),
  supabase
    .from('profile_ranks')
    .select(`profile_id, belt_rank_id, promoted_at, profiles(full_name)`)
    .order('promoted_at', { ascending: false }),
  supabase
    .from('belt_ranks')
    .select('id, name, order, color_hex, min_sessions, min_time_months')
    .order('order', { ascending: true }),
  supabase
    .from('leads')
    .select('id, full_name, source, status, created_at')
    .order('created_at', { ascending: false }),
  (supabase as any)
    .from('tournament_participants')
    .select('*', { count: 'exact', head: true })
    .eq('placement_source', 'member')
    .eq('placement_confirmed', false),
  supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('role', 'member')
    .gte('created_at', weekAgo),
  supabase
    .from('class_sessions')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'pending_approval')
    .eq('cancelled', false),
])
```

- [ ] **Step 3: Add the three values to the final `return` statement**

Find the `return { ...base, activeMembers: ..., ... }` at the end of the function. Add:

```typescript
return {
  ...base,
  activeMembers: membersResult.count ?? 0,
  newLeads: leadsResult.count ?? 0,
  promotionsReady: promotionsTop3,
  leadsByStatus,
  todayAttendance,
  pendingTournamentPlacements: tournamentPlacementsResult.count ?? 0,
  newMembersThisWeek: newMembersResult.count ?? 0,
  pendingSessionApprovals: pendingSessionsResult.count ?? 0,
}
```

- [ ] **Step 4: Verify TypeScript**

```bash
cd D:/favorite-bjj && npx tsc --noEmit 2>&1 | grep "admin.ts" | head -10
```

Expected: no errors.

- [ ] **Step 5: Commit**

```bash
git add app/actions/admin.ts
git commit -m "feat(admin): add pendingTournamentPlacements, newMembersThisWeek, pendingSessionApprovals to getAdminDashboard"
```

---

## Task 3: Create `ActionItemsList` component

**Files:**
- Create: `components/admin/ActionItemsList.tsx`

This is a pure server component — no `'use client'`. It receives a pre-filtered array of items (computed in the page) and renders each as a coloured left-border row.

- [ ] **Step 1: Create the file**

```tsx
interface ActionItem {
  icon: string
  label: string
  subtitle: string
  color: string
  href: string
}

interface Props {
  items: ActionItem[]
}

export function ActionItemsList({ items }: Props) {
  const rowStyle = (color: string): React.CSSProperties => ({
    background: '#111',
    borderLeft: `3px solid ${color}`,
    padding: '10px 14px',
    marginBottom: 6,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  })
  const linkStyle = (color: string): React.CSSProperties => ({
    fontFamily: 'var(--f-mono)',
    fontSize: 9,
    color,
    textDecoration: 'none',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    whiteSpace: 'nowrap',
  })

  if (items.length === 0) {
    return (
      <div style={{ background: '#111', padding: '10px 14px', color: '#6b6b68', fontFamily: 'var(--f-mono)', fontSize: 11 }}>
        ✓ Alles erledigt
      </div>
    )
  }

  return (
    <div>
      {items.map(item => (
        <div key={item.href + item.label} style={rowStyle(item.color)}>
          <div>
            <div style={{ fontFamily: 'var(--f-mono)', fontSize: 11, fontWeight: 700, color: '#f5f5f0' }}>
              {item.icon} {item.label}
            </div>
            <div style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#6b6b68', marginTop: 2 }}>
              {item.subtitle}
            </div>
          </div>
          <a href={item.href} style={linkStyle(item.color)}>
            Ansehen →
          </a>
        </div>
      ))}
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd D:/favorite-bjj && npx tsc --noEmit 2>&1 | grep "ActionItemsList" | head -10
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/admin/ActionItemsList.tsx
git commit -m "feat(admin): add ActionItemsList component"
```

---

## Task 4: Rewrite the owner view in the dashboard page

**Files:**
- Modify: `app/(admin)/admin/dashboard/page.tsx`

Replace the entire owner-branch return (everything after the `if (role === 'coach') { ... }` block) with the new layout. The coach branch, imports, helper functions `formatTime`, `NextClassCard`, and `TodayScheduleCard` are removed or replaced inline. The new code is self-contained below.

- [ ] **Step 1: Replace the full file**

```tsx
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getAdminDashboard } from '@/app/actions/admin'
import { getCoachInsights } from '@/app/actions/coach-insights'
import { AdminStatCard } from '@/components/admin/AdminStatCard'
import { ActionItemsList } from '@/components/admin/ActionItemsList'
import { CoachTodaySchedule } from '@/components/admin/CoachTodaySchedule'
import { MyStudentsWidget } from '@/components/admin/MyStudentsWidget'
import type { TodaySession } from '@/app/actions/admin'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Dashboard | Admin' }

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
}

function minutesUntil(iso: string): number {
  return Math.round((new Date(iso).getTime() - Date.now()) / 60000)
}

// ── Coach view (unchanged) ────────────────────────────────────────────────────

interface CoachNextClassProps {
  session: TodaySession
}

function CoachNextClassCard({ session }: CoachNextClassProps) {
  return (
    <div className="mb-6 border border-border bg-card p-6">
      <p className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
        Nächste Klasse
      </p>
      <p className="text-base font-black text-foreground">
        {session.class_types?.name ?? 'Session'}
      </p>
      <p className="mt-1 font-mono text-sm text-muted-foreground">
        {formatTime(session.starts_at)} – {formatTime(session.ends_at)}
      </p>
      <div className="mt-3">
        <div className="mb-1 flex justify-between text-xs text-muted-foreground">
          <span>{session.confirmedCount} Buchungen</span>
          <span>{session.capacity} Plätze</span>
        </div>
        <div className="h-1.5 w-full bg-muted">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${Math.min(100, session.capacity > 0 ? (session.confirmedCount / session.capacity) * 100 : 0)}%` }}
          />
        </div>
      </div>
    </div>
  )
}

function CoachTodayScheduleCard({ sessions }: { sessions: TodaySession[] }) {
  return (
    <div className="mb-6 border border-border bg-card p-6">
      <p className="mb-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">
        Heutiger Plan
      </p>
      {sessions.length === 0 ? (
        <p className="text-sm text-muted-foreground">Keine Sessions heute.</p>
      ) : (
        <ul className="space-y-2">
          {sessions.map(s => (
            <li key={s.id} className="flex items-center justify-between text-sm">
              <span className="font-semibold text-foreground">{s.class_types?.name ?? 'Session'}</span>
              <span className="font-mono text-muted-foreground">
                {formatTime(s.starts_at)} · {s.confirmedCount}/{s.capacity}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// ── Owner: Hero card ──────────────────────────────────────────────────────────

function OwnerHeroCard({ session }: { session: TodaySession }) {
  const pct = session.capacity > 0
    ? Math.min(100, Math.round((session.confirmedCount / session.capacity) * 100))
    : 0
  const mins = minutesUntil(session.starts_at)
  const countdown = mins > 0 ? `in ${mins} Min.` : 'läuft gerade'

  return (
    <div style={{
      background: '#111',
      border: '1px solid #dc2626',
      padding: '16px 20px',
      marginBottom: 16,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 12,
    }}>
      <div>
        <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.18em', marginBottom: 6 }}>
          — Nächste Klasse
        </div>
        <div style={{ fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 900, color: '#f5f5f0', letterSpacing: '-0.01em' }}>
          {session.class_types?.name ?? 'Session'}
        </div>
        <div style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#6b6b68', marginTop: 3 }}>
          {formatTime(session.starts_at)} – {formatTime(session.ends_at)}
          {session.location ? ` · ${session.location}` : ''} · {countdown}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 28, fontWeight: 900, color: '#f5f5f0', lineHeight: 1 }}>
            {session.confirmedCount}
            <span style={{ fontSize: 14, color: '#6b6b68', fontWeight: 400 }}>/{session.capacity}</span>
          </div>
          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: '#6b6b68', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Buchungen
          </div>
        </div>
        <div style={{ width: 80 }}>
          <div style={{ height: 4, background: '#222', borderRadius: 1 }}>
            <div style={{ width: `${pct}%`, height: '100%', background: '#dc2626', borderRadius: 1 }} />
          </div>
          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: '#6b6b68', marginTop: 4, textAlign: 'right' }}>{pct}%</div>
        </div>
        <a
          href="/admin/checkin"
          style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#dc2626', border: '1px solid rgba(220,38,38,.4)', padding: '8px 14px', textDecoration: 'none', textTransform: 'uppercase', letterSpacing: '0.12em', whiteSpace: 'nowrap' }}
        >
          Check-In →
        </a>
      </div>
    </div>
  )
}

// ── Owner: Today schedule (right column) ─────────────────────────────────────

function OwnerTodaySchedule({ sessions, upcomingId }: { sessions: TodaySession[]; upcomingId: string | undefined }) {
  const now = new Date()
  return (
    <div style={{ background: '#111', padding: 14 }}>
      {sessions.length === 0 ? (
        <p style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#6b6b68' }}>Keine Sessions heute.</p>
      ) : (
        sessions.map(s => {
          const isPast = new Date(s.ends_at) < now
          const isCurrent = s.id === upcomingId
          return (
            <div
              key={s.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: isCurrent ? '10px 10px' : '8px 0',
                borderBottom: '1px solid #1a1a1a',
                opacity: isPast ? 0.4 : 1,
                background: isCurrent ? '#1a1a1a' : 'transparent',
                borderLeft: isCurrent ? '2px solid #dc2626' : 'none',
                margin: isCurrent ? '4px -14px' : 0,
              }}
            >
              <div>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#f5f5f0', fontWeight: isCurrent ? 700 : 400 }}>
                  {isCurrent ? '▶ ' : ''}{s.class_types?.name ?? 'Session'}
                </div>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#6b6b68' }}>
                  {formatTime(s.starts_at)} – {formatTime(s.ends_at)}
                </div>
              </div>
              <div style={{ fontFamily: 'var(--f-mono)', fontSize: isCurrent ? 11 : 9, color: isCurrent ? '#dc2626' : '#6b6b68', fontWeight: isCurrent ? 700 : 400 }}>
                {s.confirmedCount}/{s.capacity}
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default async function AdminDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [data, coachInsights] = await Promise.all([
    getAdminDashboard(),
    getCoachInsights().catch(() => null),
  ])

  if (data.error) {
    return (
      <div className="p-6 sm:p-8">
        <p className="text-sm text-destructive">{data.error}</p>
      </div>
    )
  }

  const role = data.role
  const now = new Date()
  const upcomingSession = data.todaySessions?.find(s => new Date(s.starts_at) > now)

  // ── Coach view (unchanged) ────────────────────────────────────────────────
  if (role === 'coach') {
    return (
      <div className="p-6 sm:p-8">
        <h1 className="mb-6 text-2xl font-black text-foreground">Dashboard</h1>
        {coachInsights && !coachInsights.error && (
          <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <AdminStatCard label="Klassen heute" value={coachInsights.sessionsTodayCount} highlight />
            <AdminStatCard label="Diese Woche" value={coachInsights.sessionsWeekCount} />
            <AdminStatCard label="Meine Schüler (30T)" value={coachInsights.studentsLast30d} />
            <AdminStatCard label="Check-Ins heute" value={coachInsights.checkinsTodayCount} />
          </div>
        )}
        {upcomingSession && <CoachNextClassCard session={upcomingSession} />}
        <CoachTodayScheduleCard sessions={data.todaySessions ?? []} />
        {coachInsights && !coachInsights.error && (
          <div className="grid gap-6 lg:grid-cols-2">
            <CoachTodaySchedule sessions={coachInsights.todaySessions} />
            <MyStudentsWidget students={coachInsights.students} />
          </div>
        )}
      </div>
    )
  }

  // ── Owner view — Action-First layout ─────────────────────────────────────
  const missingCount = data.todayAttendance?.missing?.length ?? 0

  const actionItems = [
    (data.promotionsReady?.length ?? 0) > 0 && {
      icon: '🥋',
      label: `${data.promotionsReady!.length} Gürtel-Promotion${data.promotionsReady!.length > 1 ? 'en' : ''} bereit`,
      subtitle: data.promotionsReady!.slice(0, 2).map(p => `${p.memberName} → ${p.nextBelt}`).join(' · '),
      color: '#a855f7',
      href: '/admin/guertel',
    },
    missingCount > 0 && {
      icon: '⏳',
      label: `${missingCount} Check-In${missingCount > 1 ? 's' : ''} fehlen`,
      subtitle: data.todayAttendance!.missing.slice(0, 3).map(m => m.memberName).join(' · '),
      color: '#f59e0b',
      href: '/admin/checkin',
    },
    (data.pendingTournamentPlacements ?? 0) > 0 && {
      icon: '🏆',
      label: `${data.pendingTournamentPlacements} Turnier-Platzierung${data.pendingTournamentPlacements! > 1 ? 'en' : ''} ausstehend`,
      subtitle: 'Vom Mitglied eingetragen – wartet auf Bestätigung',
      color: '#3b82f6',
      href: '/admin/mitglieder',
    },
    (() => {
      const open = (data.leadsByStatus?.totals.new ?? 0) + (data.leadsByStatus?.totals.contacted ?? 0)
      return open > 0 && {
        icon: '📩',
        label: `${open} offene Leads`,
        subtitle: `${data.leadsByStatus?.totals.new ?? 0} neu · ${data.leadsByStatus?.totals.contacted ?? 0} kontaktiert`,
        color: '#22c55e',
        href: '/admin/leads',
      }
    })(),
    (data.newMembersThisWeek ?? 0) > 0 && {
      icon: '👤',
      label: `${data.newMembersThisWeek} neue Mitglieder diese Woche`,
      subtitle: '',
      color: '#6b7280',
      href: '/admin/mitglieder',
    },
    (data.pendingSessionApprovals ?? 0) > 0 && {
      icon: '📋',
      label: `${data.pendingSessionApprovals} Session${data.pendingSessionApprovals! > 1 ? 's' : ''} warten auf Genehmigung`,
      subtitle: '',
      color: '#6b7280',
      href: '/admin/klassen',
    },
  ].filter(Boolean) as { icon: string; label: string; subtitle: string; color: string; href: string }[]

  return (
    <div className="p-6 sm:p-8">
      <h1 className="mb-6 text-2xl font-black text-foreground">Dashboard</h1>

      {/* Hero: Nächste Klasse */}
      {upcomingSession && <OwnerHeroCard session={upcomingSession} />}

      {/* Stats strip */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminStatCard label="Klassen heute" value={data.todaySessions?.length ?? 0} accentColor="#dc2626" />
        <AdminStatCard label="Buchungen heute" value={data.bookingsToday} />
        <AdminStatCard label="Mitglieder" value={data.activeMembers ?? 0} />
        <AdminStatCard label="Check-Ins heute" value={data.checkinsToday} accentColor="#22c55e" />
      </div>

      {/* Action list + Today schedule */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 16, alignItems: 'start' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <div style={{ width: 14, height: 2, background: '#dc2626' }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.18em' }}>
              Aktionen
            </span>
          </div>
          <ActionItemsList items={actionItems} />
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <div style={{ width: 14, height: 2, background: '#dc2626' }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.18em' }}>
              Heute
            </span>
          </div>
          <OwnerTodaySchedule sessions={data.todaySessions ?? []} upcomingId={upcomingSession?.id} />
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd D:/favorite-bjj && npx tsc --noEmit 2>&1 | grep "dashboard" | head -20
```

Expected: no errors.

- [ ] **Step 3: Run tests**

```bash
cd D:/favorite-bjj && npx vitest run lib/__tests__/member-invite.test.ts 2>&1
```

Expected: 4 tests pass. (No new tests needed — the dashboard changes are pure layout/data wiring with no business logic.)

- [ ] **Step 4: Commit**

```bash
git add app/(admin)/admin/dashboard/page.tsx
git commit -m "feat(admin): Action-First dashboard redesign — hero, stats, action list, schedule"
```

---

## Summary of all files

| Action | File |
|--------|------|
| Modify | `components/admin/AdminStatCard.tsx` |
| Modify | `app/actions/admin.ts` |
| Create | `components/admin/ActionItemsList.tsx` |
| Modify | `app/(admin)/admin/dashboard/page.tsx` |
