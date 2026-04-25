# Roles & Permissions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add schedule approval workflow, restrict Coach admin access, and surface subscription management UI.

**Architecture:** Single `status` column on `class_sessions` gates public visibility; `lib/auth/require-owner.ts` provides reusable page guards; AdminNav coach view is restricted to 4 items; existing subscription actions get a dedicated detail UI.

**Tech Stack:** Next.js 15 App Router, Supabase PostgreSQL, Server Actions, Vitest, `lib/auth/roles.ts`

---

## File Structure

**Create:**
- `lib/auth/require-owner.ts` — server-side redirect helper for owner-only pages
- `app/actions/schedule-approval.ts` — `approveSession`, `rejectSession` server actions
- `app/actions/__tests__/schedule-approval.test.ts` — tests for approval actions
- `components/admin/ScheduleApprovalQueue.tsx` — approval queue UI (owner only)
- `components/admin/SubscriptionPanel.tsx` — subscription form + history
- `app/(admin)/admin/mitglieder/[id]/page.tsx` — member detail page with SubscriptionPanel

**Modify:**
- `types/supabase.ts` — add `status` to `class_sessions.Row` / `Insert`
- `lib/schedule.ts` — add `.eq('status', 'approved')` filter
- `app/actions/sessions.ts` — set `status` based on caller role in `upsertSession` + `createRecurringSessions`
- `components/admin/AdminNav.tsx` — restrict coach nav, add `pendingApprovals` badge prop
- `app/(admin)/admin/layout.tsx` — query pending count for owner, pass to AdminNav
- `app/(admin)/admin/klassen/page.tsx` — include `status` in query, add `ScheduleApprovalQueue`
- `app/(admin)/admin/mitglieder/page.tsx` — add subscription badges + owner guard
- 12 restricted admin pages — add `requireOwnerOrRedirect()` at top

---

## Task 1: DB Migration — add `status` to `class_sessions`

**Files:**
- Run SQL in Supabase dashboard → `https://supabase.com/dashboard/project/qoufkjnjeqservqezkcs/sql/new`

- [ ] **Step 1: Run migration in Supabase SQL editor**

```sql
ALTER TABLE class_sessions
  ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'approved'
  CHECK (status IN ('pending_approval', 'approved', 'rejected'));
```

- [ ] **Step 2: Verify column exists**

```sql
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'class_sessions' AND column_name = 'status';
```

Expected: one row with `column_name = status`, `data_type = text`, `column_default = 'approved'::text`

---

## Task 2: Update TypeScript types

**Files:**
- Modify: `types/supabase.ts:31-38`

- [ ] **Step 1: Add `status` to `class_sessions.Row` and `Insert`**

Open `types/supabase.ts` and find the `class_sessions` block (line ~31). Change:

```ts
// BEFORE:
class_sessions: {
  Row: {
    id: string; class_type_id: string; coach_id: string | null
    starts_at: string; ends_at: string; capacity: number
    location: string; recurring_group_id: string | null; cancelled: boolean
  }
  Insert: { id?: string; class_type_id: string; coach_id?: string | null; starts_at: string; ends_at: string; capacity?: number; location?: string; recurring_group_id?: string | null; cancelled?: boolean }
```

```ts
// AFTER:
class_sessions: {
  Row: {
    id: string; class_type_id: string; coach_id: string | null
    starts_at: string; ends_at: string; capacity: number
    location: string; recurring_group_id: string | null; cancelled: boolean
    status: 'pending_approval' | 'approved' | 'rejected'
  }
  Insert: { id?: string; class_type_id: string; coach_id?: string | null; starts_at: string; ends_at: string; capacity?: number; location?: string; recurring_group_id?: string | null; cancelled?: boolean; status?: 'pending_approval' | 'approved' | 'rejected' }
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add types/supabase.ts
git commit -m "feat(db): add status column to class_sessions"
```

---

## Task 3: Create `lib/auth/require-owner.ts`

**Files:**
- Create: `lib/auth/require-owner.ts`

- [ ] **Step 1: Create the helper**

```ts
// lib/auth/require-owner.ts
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { isOwnerLevel } from '@/lib/auth/roles'

export async function requireOwnerOrRedirect(): Promise<void> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  if (!isOwnerLevel(profile?.role)) redirect('/admin')
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add lib/auth/require-owner.ts
git commit -m "feat(auth): add requireOwnerOrRedirect helper"
```

---

## Task 4: Add page guards to restricted admin pages

**Files:**
- Modify: `app/(admin)/admin/mitglieder/page.tsx`
- Modify: `app/(admin)/admin/leads/page.tsx`
- Modify: `app/(admin)/admin/blog/page.tsx`
- Modify: `app/(admin)/admin/blog/new/page.tsx`
- Modify: `app/(admin)/admin/blog/[id]/edit/page.tsx`
- Modify: `app/(admin)/admin/broadcast/page.tsx`
- Modify: `app/(admin)/admin/broadcast/neu/page.tsx`
- Modify: `app/(admin)/admin/einstellungen/page.tsx`
- Modify: `app/(admin)/admin/einstellungen/menu/page.tsx`
- Modify: `app/(admin)/admin/gym/page.tsx`
- Modify: `app/(admin)/admin/hero/page.tsx`
- Modify: `app/(admin)/admin/turniere/page.tsx`
- Modify: `app/(admin)/admin/curriculum/page.tsx`
- Modify: `app/(admin)/admin/curriculum/new/page.tsx`
- Modify: `app/(admin)/admin/curriculum/[id]/page.tsx`
- Modify: `app/(admin)/admin/curriculum/session/[id]/page.tsx`
- Modify: `app/(admin)/admin/gruppen/page.tsx`
- Modify: `app/(admin)/admin/gruppen/[id]/page.tsx`
- Modify: `app/(admin)/admin/gruppen/neu/page.tsx`
- Modify: `app/(admin)/admin/berichte/page.tsx`
- Modify: `app/(admin)/admin/berichte/neu/page.tsx`
- Modify: `app/(admin)/admin/audit/page.tsx`

- [ ] **Step 1: Add import + guard to each page**

For each file in the list above, add at the very top of the `default export async function` (after auth/user check, before any data fetching):

```ts
import { requireOwnerOrRedirect } from '@/lib/auth/require-owner'

// Inside the page function, as the FIRST line after any existing auth:
await requireOwnerOrRedirect()
```

**Example — `app/(admin)/admin/turniere/page.tsx`** (add after existing `if (!user) redirect('/login')`):

```ts
import { requireOwnerOrRedirect } from '@/lib/auth/require-owner'

export default async function TurnierePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  await requireOwnerOrRedirect()   // ← ADD THIS LINE
  // ... rest of function unchanged
```

Apply the same pattern to all 22 files listed above. Note: `mitglieder/page.tsx` already fetches the caller profile — add `await requireOwnerOrRedirect()` right after `if (!user) redirect('/login')` before the profile fetch.

- [ ] **Step 2: TypeScript check**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add app/\(admin\)/admin/
git commit -m "feat(auth): add owner-only guards to restricted admin pages"
```

---

## Task 5: Create `app/actions/schedule-approval.ts`

**Files:**
- Create: `app/actions/schedule-approval.ts`
- Create: `app/actions/__tests__/schedule-approval.test.ts`

- [ ] **Step 1: Write the failing test**

```ts
// app/actions/__tests__/schedule-approval.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'

const mockSupabase = {
  from: vi.fn(),
  auth: { getUser: vi.fn() },
}

vi.mock('@/lib/supabase/server', () => ({
  createClient: () => Promise.resolve(mockSupabase),
}))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('@/lib/audit', () => ({ logAudit: vi.fn().mockResolvedValue(undefined) }))

import { approveSession, rejectSession } from '../schedule-approval'

const ownerUser = { data: { user: { id: 'owner-1' } }, error: null }
const coachUser = { data: { user: { id: 'coach-1' } }, error: null }

function makeChain(role: string, updateError: null | object = null) {
  const callerChain = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({ data: { role }, error: null }),
  }
  const updateChain = {
    update: vi.fn().mockReturnThis(),
    eq: vi.fn().mockResolvedValue({ error: updateError }),
  }
  mockSupabase.from
    .mockReturnValueOnce(callerChain)
    .mockReturnValueOnce(updateChain)
}

describe('approveSession', () => {
  beforeEach(() => vi.resetAllMocks())

  it('returns error when not authenticated', async () => {
    mockSupabase.auth.getUser.mockResolvedValue({ data: { user: null }, error: null })
    expect((await approveSession('id-1')).error).toBeTruthy()
  })

  it('returns error when caller is coach', async () => {
    mockSupabase.auth.getUser.mockResolvedValue(coachUser)
    makeChain('coach')
    expect((await approveSession('id-1')).error).toBeTruthy()
  })

  it('returns success when owner approves', async () => {
    mockSupabase.auth.getUser.mockResolvedValue(ownerUser)
    makeChain('owner')
    expect((await approveSession('id-1')).success).toBe(true)
  })
})

describe('rejectSession', () => {
  beforeEach(() => vi.resetAllMocks())

  it('returns error when caller is coach', async () => {
    mockSupabase.auth.getUser.mockResolvedValue(coachUser)
    makeChain('coach')
    expect((await rejectSession('id-1')).error).toBeTruthy()
  })

  it('returns success when owner rejects', async () => {
    mockSupabase.auth.getUser.mockResolvedValue(ownerUser)
    makeChain('owner')
    expect((await rejectSession('id-1')).success).toBe(true)
  })
})
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npx vitest run app/actions/__tests__/schedule-approval.test.ts
```

Expected: FAIL — `Cannot find module '../schedule-approval'`

- [ ] **Step 3: Create the action**

```ts
// app/actions/schedule-approval.ts
'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { assertOwner } from '@/lib/auth'
import { logAudit } from '@/lib/audit'

export async function approveSession(
  id: string,
): Promise<{ success?: true; error?: string }> {
  const auth = await assertOwner()
  if ('error' in auth) return { error: auth.error }

  const supabase = await createClient()
  const { error } = await supabase
    .from('class_sessions')
    .update({ status: 'approved' })
    .eq('id', id)

  if (error) return { error: `Freigabe fehlgeschlagen: ${error.message}` }

  revalidatePath('/')
  revalidatePath('/admin/klassen')
  await logAudit({ action: 'session.approved', targetType: 'class_session', targetId: id })
  return { success: true }
}

export async function rejectSession(
  id: string,
): Promise<{ success?: true; error?: string }> {
  const auth = await assertOwner()
  if ('error' in auth) return { error: auth.error }

  const supabase = await createClient()
  const { error } = await supabase
    .from('class_sessions')
    .update({ status: 'rejected' })
    .eq('id', id)

  if (error) return { error: `Ablehnung fehlgeschlagen: ${error.message}` }

  revalidatePath('/admin/klassen')
  await logAudit({ action: 'session.rejected', targetType: 'class_session', targetId: id })
  return { success: true }
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npx vitest run app/actions/__tests__/schedule-approval.test.ts
```

Expected: 5 passed

- [ ] **Step 5: Commit**

```bash
git add app/actions/schedule-approval.ts app/actions/__tests__/schedule-approval.test.ts
git commit -m "feat(sessions): add approveSession and rejectSession actions"
```

---

## Task 6: Modify `app/actions/sessions.ts` — status based on role

**Files:**
- Modify: `app/actions/sessions.ts`

- [ ] **Step 1: Update `upsertSession` to set status from role**

In `upsertSession`, after `const auth = await assertStaff()` / `if ('error' in auth) return ...`, add the status derivation and include it in the upsert payload:

```ts
// Add after "const supabase = await createClient()"
const sessionStatus = (auth.role === 'owner' || auth.role === 'developer')
  ? 'approved'
  : 'pending_approval'

// In the .upsert({...}) payload, add:
status: sessionStatus,
```

The full updated upsert payload:

```ts
const { data: session, error } = await supabase
  .from('class_sessions')
  .upsert({
    ...(parsed.data.id ? { id: parsed.data.id } : {}),
    class_type_id: parsed.data.class_type_id,
    coach_id: parsed.data.coach_id ?? null,
    starts_at: parsed.data.starts_at,
    ends_at: parsed.data.ends_at,
    capacity: parsed.data.capacity,
    location: parsed.data.location,
    status: sessionStatus,
  })
  .select()
  .single()
```

- [ ] **Step 2: Update `createRecurringSessions` to set status from role**

In `createRecurringSessions`, after `const auth = await assertStaff()` / `if ('error' in auth)`, add:

```ts
const sessionStatus = (auth.role === 'owner' || auth.role === 'developer')
  ? 'approved'
  : 'pending_approval'
```

Then in the `rows` mapping, add `status: sessionStatus`:

```ts
const rows = dates.map(date => ({
  class_type_id: parsed.data.class_type_id,
  coach_id:      parsed.data.coach_id ?? null,
  starts_at:     `${date}T${parsed.data.start_time}:00`,
  ends_at:       `${date}T${parsed.data.end_time}:00`,
  capacity:      parsed.data.capacity,
  location:      parsed.data.location,
  recurring_group_id: groupId,
  status:        sessionStatus,
}))
```

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 4: Commit**

```bash
git add app/actions/sessions.ts
git commit -m "feat(sessions): set pending_approval status for coach-created sessions"
```

---

## Task 7: Update `lib/schedule.ts` — filter approved only

**Files:**
- Modify: `lib/schedule.ts`

- [ ] **Step 1: Add status filter to public schedule query**

Find the `getWeekSchedule` query (around line 75). It currently has `.eq('cancelled', false)`. Add `.eq('status', 'approved')` after it:

```ts
const { data } = await supabase
  .from('class_sessions')
  .select(`
    id, starts_at, ends_at, coach_id,
    class_types(name, level, gi)
  `)
  .eq('cancelled', false)
  .eq('status', 'approved')      // ← ADD THIS LINE
  .gte('starts_at', queryStart.toISOString())
  .lte('starts_at', queryEnd.toISOString())
  .order('starts_at', { ascending: true })
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add lib/schedule.ts
git commit -m "feat(schedule): only show approved sessions on public landing page"
```

---

## Task 8: Update `AdminNav` — restrict coach nav + pending badge

**Files:**
- Modify: `components/admin/AdminNav.tsx`

- [ ] **Step 1: Add `pendingApprovals` prop and create `getCoachSidebarItems`**

At the top of the file, after the existing `getOpsItems` function, add:

```ts
function getCoachSidebarItems(lang: Lang): NavItem[] {
  const n = translations[lang].admin.nav
  return [
    { key: 'admin-dashboard', href: '/admin/dashboard', label: n.dashboard, Icon: LayoutDashboard },
    { key: 'admin-checkin',   href: '/admin/checkin',   label: n.checkin,   Icon: CheckSquare },
    { key: 'admin-klassen',   href: '/admin/klassen',   label: n.klassen,   Icon: CalendarDays },
    { key: 'admin-guertel',   href: '/admin/guertel',   label: n.guertel,   Icon: Award },
  ]
}
```

- [ ] **Step 2: Add `pendingApprovals` to `SidebarContentProps` interface**

Find the `SidebarContentProps` interface and add:

```ts
interface SidebarContentProps {
  role: Role
  roleBadge: string
  userName: string
  pathname: string
  onLogout: () => void
  currentLang: Lang
  navPrefs: NavPrefs
  pendingApprovals?: number   // ← ADD
}
```

- [ ] **Step 3: Update `SidebarContent` to use coach items and show pending badge**

In `SidebarContent`, replace the nav rendering section. Current code starts with `{gymConfig.mode === 'full' && (`. Replace with:

```tsx
{gymConfig.mode === 'full' && (
  <>
    {!isOwnerLevel ? (
      // Coach / Trainer: restricted nav
      <>
        <SectionLabel label={translations[currentLang].admin.sections?.ops ?? 'Training'} first />
        {getCoachSidebarItems(currentLang).map(({ key, href, label, Icon }) => (
          <div key={key} className="relative">
            <SidebarLink href={href} label={label} Icon={Icon} active={isActive(href)} />
            {key === 'admin-klassen' && pendingApprovals != null && pendingApprovals > 0 && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[9px] font-bold text-primary-foreground">
                {pendingApprovals}
              </span>
            )}
          </div>
        ))}
      </>
    ) : (
      // Owner / Developer: full nav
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
  </>
)}

{isOwnerLevel && (
  <>
    <SectionLabel label={s.content} first={gymConfig.mode !== 'full'} />
    {contentItems.map(({ key, ...item }) => (
      <SidebarLink key={key} {...item} active={isActive(item.href)} />
    ))}

    <SectionLabel label="System" />
    {einstellungenItems.map(({ key, ...item }) => (
      <SidebarLink key={key} {...item} active={isActive(item.href)} />
    ))}
  </>
)}

{role === 'developer' && (
  <>
    <SectionLabel label="Developer" />
    {devItems.map(({ key, ...item }) => (
      <SidebarLink key={key} {...item} active={isActive(item.href)} violet />
    ))}
  </>
)}
```

- [ ] **Step 4: Update `getCoachBottomTabs` for mobile**

```ts
function getCoachBottomTabs(lang: Lang): NavItem[] {
  const n = translations[lang].admin.nav
  return [
    { key: 'admin-dashboard', href: '/admin/dashboard', label: n.dashboard, Icon: LayoutDashboard },
    { key: 'admin-checkin',   href: '/admin/checkin',   label: n.checkin,   Icon: CheckSquare },
    { key: 'admin-klassen',   href: '/admin/klassen',   label: n.klassen,   Icon: CalendarDays },
    { key: 'admin-guertel',   href: '/admin/guertel',   label: n.guertel,   Icon: Award },
  ]
}
```

- [ ] **Step 5: Add `pendingApprovals` to the main `AdminNav` component props and pass through**

Find the main exported `AdminNav` component props interface and the internal usage:

```ts
// In the AdminNav props interface, add:
pendingApprovals?: number

// Pass it to SidebarContent:
<SidebarContent
  role={adminRole}
  roleBadge={roleBadge}
  userName={userName}
  pathname={pathname}
  onLogout={handleLogout}
  currentLang={currentLang}
  navPrefs={navPrefs}
  pendingApprovals={pendingApprovals}   // ← ADD
/>
```

- [ ] **Step 6: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 7: Commit**

```bash
git add components/admin/AdminNav.tsx
git commit -m "feat(nav): restrict coach nav to 4 items, add pending approvals badge"
```

---

## Task 9: Update admin layout — pass pending count

**Files:**
- Modify: `app/(admin)/admin/layout.tsx`

- [ ] **Step 1: Query pending approvals count and pass to AdminNav**

In `app/(admin)/admin/layout.tsx`, after fetching `profile`, add a query for pending sessions (only for owner/developer):

```ts
import { isOwnerLevel } from '@/lib/auth/roles'

// After getting profile and role:
let pendingApprovals = 0
if (isOwnerLevel(role)) {
  const { count } = await supabase
    .from('class_sessions')
    .select('id', { count: 'exact', head: true })
    .eq('status', 'pending_approval')
    .eq('cancelled', false)
  pendingApprovals = count ?? 0
}
```

Then pass it to `AdminNav`:

```tsx
<AdminNav
  role={adminRole}
  userName={displayName}
  currentLang={lang}
  navPrefs={navPrefs}
  pendingApprovals={pendingApprovals}   // ← ADD
/>
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add app/\(admin\)/admin/layout.tsx
git commit -m "feat(layout): pass pending approval count to AdminNav"
```

---

## Task 10: Create `ScheduleApprovalQueue` and update `/admin/klassen`

**Files:**
- Create: `components/admin/ScheduleApprovalQueue.tsx`
- Modify: `app/(admin)/admin/klassen/page.tsx`

- [ ] **Step 1: Create the ScheduleApprovalQueue component**

```tsx
// components/admin/ScheduleApprovalQueue.tsx
'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { approveSession, rejectSession } from '@/app/actions/schedule-approval'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'

export interface PendingSession {
  id: string
  starts_at: string
  ends_at: string
  class_type_name: string | null
  coach_name: string | null
}

interface Props {
  sessions: PendingSession[]
}

export function ScheduleApprovalQueue({ sessions }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  if (sessions.length === 0) {
    return (
      <div className="mb-8 border border-border bg-card p-4 text-sm text-muted-foreground">
        Keine ausstehenden Genehmigungen.
      </div>
    )
  }

  function act(id: string, action: 'approve' | 'reject') {
    setError(null)
    startTransition(async () => {
      const result = action === 'approve'
        ? await approveSession(id)
        : await rejectSession(id)
      if (result.error) { setError(result.error); return }
      router.refresh()
    })
  }

  return (
    <div className="mb-8">
      <p className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
        Ausstehende Genehmigungen ({sessions.length})
      </p>
      {error && <p className="mb-2 text-xs text-destructive">{error}</p>}
      <ul className="divide-y divide-border border border-border bg-card">
        {sessions.map(s => {
          const dt = new Date(s.starts_at)
          const label = format(dt, "EEE dd.MM. HH:mm", { locale: de })
          return (
            <li key={s.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-sm font-bold text-foreground">
                  {s.class_type_name ?? 'Unbekannt'}
                  <span className="ml-2 text-xs font-normal text-muted-foreground">{label}</span>
                </p>
                {s.coach_name && (
                  <p className="text-xs text-muted-foreground">Coach: {s.coach_name}</p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => act(s.id, 'approve')}
                  disabled={isPending}
                  className="bg-primary px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-primary-foreground disabled:opacity-50"
                >
                  Genehmigen
                </button>
                <button
                  onClick={() => act(s.id, 'reject')}
                  disabled={isPending}
                  className="border border-destructive px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-destructive disabled:opacity-50"
                >
                  Ablehnen
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
```

- [ ] **Step 2: Update `/admin/klassen/page.tsx` to include status + approval queue**

In `app/(admin)/admin/klassen/page.tsx`:

**a) Add imports at top:**
```ts
import { isOwnerLevel } from '@/lib/auth/roles'
import { ScheduleApprovalQueue, type PendingSession } from '@/components/admin/ScheduleApprovalQueue'
```

**b) Fetch caller profile role after auth check:**
```ts
const { data: { user } } = await supabase.auth.getUser()
if (!user) redirect('/login')

const { data: callerProfile } = await supabase
  .from('profiles')
  .select('role')
  .eq('id', user.id)
  .single()
const callerIsOwner = isOwnerLevel(callerProfile?.role)
```

**c) Add `status` to the sessions query select:**
```ts
supabase
  .from('class_sessions')
  .select(`
    id, starts_at, ends_at, cancelled, location, capacity, class_type_id, coach_id, status,
    class_types(name),
    bookings(id, status),
    profiles!class_sessions_coach_id_fkey(full_name)
  `)
  // ... rest unchanged
```

**d) Add pending sessions query (owner only, parallel):**
```ts
const [sessionsResult, classTypesResult, coachesResult, pendingResult] = await Promise.all([
  // ... existing three queries unchanged ...
  callerIsOwner
    ? supabase
        .from('class_sessions')
        .select(`
          id, starts_at, ends_at,
          class_types(name),
          profiles!class_sessions_coach_id_fkey(full_name)
        `)
        .eq('status', 'pending_approval')
        .eq('cancelled', false)
        .order('starts_at', { ascending: true })
    : Promise.resolve({ data: [] }),
])
```

**e) Map pending sessions to `PendingSession[]`:**
```ts
const pendingSessions: PendingSession[] = (pendingResult.data ?? []).map(s => {
  const ct = Array.isArray(s.class_types) ? s.class_types[0] : s.class_types
  const cp = Array.isArray(s.profiles) ? s.profiles[0] : s.profiles
  return {
    id: s.id,
    starts_at: s.starts_at,
    ends_at: s.ends_at,
    class_type_name: ct?.name ?? null,
    coach_name: cp?.full_name ?? null,
  }
})
```

**f) Add `status` to the mapped sessions array:**
```ts
return {
  id: s.id,
  starts_at: s.starts_at,
  // ... existing fields ...
  status: s.status ?? 'approved',   // ← ADD
}
```

**g) Render approval queue above SessionCalendar (owner only):**
```tsx
return (
  <div className="p-6 sm:p-8">
    <h1 className="mb-6 text-2xl font-black text-foreground">Training</h1>
    {callerIsOwner && (
      <ScheduleApprovalQueue sessions={pendingSessions} />
    )}
    <SessionCalendar initialSessions={sessions} classTypes={classTypes} coaches={coaches} />
  </div>
)
```

- [ ] **Step 3: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 4: Commit**

```bash
git add components/admin/ScheduleApprovalQueue.tsx app/\(admin\)/admin/klassen/page.tsx
git commit -m "feat(klassen): add owner approval queue for pending sessions"
```

---

## Task 11: Create `SubscriptionPanel` component

**Files:**
- Create: `components/admin/SubscriptionPanel.tsx`

- [ ] **Step 1: Create the component**

```tsx
// components/admin/SubscriptionPanel.tsx
'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { upsertSubscription, type Subscription, type SubscriptionInput } from '@/app/actions/subscriptions'
import { format } from 'date-fns'

const CATEGORY_LABELS: Record<string, string> = { adults: 'Erwachsene', students: 'Studenten', kids: 'Kinder' }
const PAYMENT_LABELS: Record<string, string> = { sepa: 'SEPA', bar: 'Bar', ueberweisung: 'Überweisung', karte: 'Karte' }
const STATUS_LABELS: Record<string, string> = { active: 'Aktiv', paused: 'Pausiert', cancelled: 'Gekündigt', expired: 'Abgelaufen' }

interface Props {
  profileId: string
  subscriptions: Subscription[]
}

const emptyForm: Omit<SubscriptionInput, 'profile_id'> = {
  category: 'adults',
  duration_months: 1,
  price_per_month: 0,
  start_date: new Date().toISOString().slice(0, 10),
  end_date: null,
  status: 'active',
  payment_method: null,
  notes: null,
}

export function SubscriptionPanel({ profileId, subscriptions }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState<string | null>(null)

  const current = subscriptions.find(s => s.status === 'active' || s.status === 'paused') ?? null
  const history = subscriptions.filter(s => s !== current)

  function quickUpdate(id: string, status: Subscription['status']) {
    setError(null)
    startTransition(async () => {
      const sub = subscriptions.find(s => s.id === id)!
      const result = await upsertSubscription({ ...sub, profile_id: profileId, status })
      if (result.error) { setError(result.error); return }
      router.refresh()
    })
  }

  function handleSave() {
    setError(null)
    startTransition(async () => {
      const result = await upsertSubscription({ ...form, profile_id: profileId })
      if (result.error) { setError(result.error); return }
      setShowForm(false)
      setForm(emptyForm)
      router.refresh()
    })
  }

  return (
    <div className="mt-8 border border-border bg-card p-6">
      <p className="mb-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Abonnement</p>
      {error && <p className="mb-3 text-xs text-destructive">{error}</p>}

      {current ? (
        <div className="mb-6">
          <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm mb-4">
            <span className="text-muted-foreground">Status</span>
            <span className="font-bold">{STATUS_LABELS[current.status]}</span>
            <span className="text-muted-foreground">Kategorie</span>
            <span>{CATEGORY_LABELS[current.category]}</span>
            <span className="text-muted-foreground">Laufzeit</span>
            <span>{current.duration_months} Monat{current.duration_months > 1 ? 'e' : ''}</span>
            <span className="text-muted-foreground">Preis / Monat</span>
            <span>€{current.price_per_month.toFixed(2)}</span>
            <span className="text-muted-foreground">Beginn</span>
            <span>{current.start_date}</span>
            <span className="text-muted-foreground">Ende</span>
            <span>{current.end_date ?? '—'}</span>
            <span className="text-muted-foreground">Zahlung</span>
            <span>{current.payment_method ? PAYMENT_LABELS[current.payment_method] : '—'}</span>
            {current.notes && (
              <>
                <span className="text-muted-foreground">Notiz</span>
                <span className="text-xs">{current.notes}</span>
              </>
            )}
          </div>
          <div className="flex gap-2">
            {current.status === 'active' && (
              <button
                onClick={() => quickUpdate(current.id, 'paused')}
                disabled={isPending}
                className="border border-border px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-foreground disabled:opacity-50"
              >
                Pausieren
              </button>
            )}
            {current.status === 'paused' && (
              <button
                onClick={() => quickUpdate(current.id, 'active')}
                disabled={isPending}
                className="bg-primary px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-primary-foreground disabled:opacity-50"
              >
                Reaktivieren
              </button>
            )}
            <button
              onClick={() => quickUpdate(current.id, 'cancelled')}
              disabled={isPending}
              className="border border-destructive px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-destructive disabled:opacity-50"
            >
              Kündigen
            </button>
          </div>
        </div>
      ) : (
        <p className="mb-4 text-sm text-muted-foreground">Kein aktives Abonnement.</p>
      )}

      {(!current || current.status === 'cancelled' || current.status === 'expired') && !showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="mb-6 bg-primary px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-primary-foreground"
        >
          Neues Abo anlegen
        </button>
      )}

      {showForm && (
        <div className="mb-6 border border-border p-4">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">Neues Abonnement</p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <label className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Kategorie</span>
              <select
                value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value as SubscriptionInput['category'] }))}
                className="border border-border bg-background p-2 text-sm"
              >
                <option value="adults">Erwachsene</option>
                <option value="students">Studenten</option>
                <option value="kids">Kinder</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Laufzeit</span>
              <select
                value={form.duration_months}
                onChange={e => setForm(f => ({ ...f, duration_months: Number(e.target.value) }))}
                className="border border-border bg-background p-2 text-sm"
              >
                <option value={1}>1 Monat</option>
                <option value={3}>3 Monate</option>
                <option value={6}>6 Monate</option>
                <option value={12}>12 Monate</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Preis / Monat (€)</span>
              <input
                type="number"
                min={0}
                step={0.01}
                value={form.price_per_month}
                onChange={e => setForm(f => ({ ...f, price_per_month: Number(e.target.value) }))}
                className="border border-border bg-background p-2 text-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Startdatum</span>
              <input
                type="date"
                value={form.start_date}
                onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))}
                className="border border-border bg-background p-2 text-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Zahlungsart</span>
              <select
                value={form.payment_method ?? ''}
                onChange={e => setForm(f => ({ ...f, payment_method: (e.target.value || null) as SubscriptionInput['payment_method'] }))}
                className="border border-border bg-background p-2 text-sm"
              >
                <option value="">—</option>
                <option value="sepa">SEPA</option>
                <option value="bar">Bar</option>
                <option value="ueberweisung">Überweisung</option>
                <option value="karte">Karte</option>
              </select>
            </label>
          </div>
          <label className="mt-3 flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Notiz (optional)</span>
            <textarea
              rows={2}
              maxLength={500}
              value={form.notes ?? ''}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value || null }))}
              className="border border-border bg-background p-2 text-sm"
            />
          </label>
          <div className="mt-3 flex gap-2">
            <button
              onClick={handleSave}
              disabled={isPending}
              className="bg-primary px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-primary-foreground disabled:opacity-50"
            >
              Speichern
            </button>
            <button
              onClick={() => { setShowForm(false); setForm(emptyForm) }}
              className="border border-border px-4 py-2 text-[11px] text-muted-foreground"
            >
              Abbrechen
            </button>
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">Verlauf</p>
          <ul className="divide-y divide-border border border-border">
            {history.map(s => (
              <li key={s.id} className="flex items-center justify-between px-4 py-2 text-sm">
                <span className="text-muted-foreground">
                  {CATEGORY_LABELS[s.category]} · {s.duration_months}M · {s.start_date}
                  {s.end_date ? ` → ${s.end_date}` : ''}
                </span>
                <span className={`text-[11px] font-bold uppercase ${s.status === 'cancelled' ? 'text-destructive' : 'text-muted-foreground'}`}>
                  {STATUS_LABELS[s.status]}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add components/admin/SubscriptionPanel.tsx
git commit -m "feat(subscriptions): add SubscriptionPanel component"
```

---

## Task 12: Create `/admin/mitglieder/[id]` page

**Files:**
- Create: `app/(admin)/admin/mitglieder/[id]/page.tsx`

- [ ] **Step 1: Create the member detail page**

```tsx
// app/(admin)/admin/mitglieder/[id]/page.tsx
import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { requireOwnerOrRedirect } from '@/lib/auth/require-owner'
import { getSubscriptionsForMember } from '@/app/actions/subscriptions'
import { SubscriptionPanel } from '@/components/admin/SubscriptionPanel'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Mitglied | Admin' }

export default async function MitgliedDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  await requireOwnerOrRedirect()

  const [{ data: profile }, subscriptions] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, full_name, email, phone, role, date_of_birth, created_at')
      .eq('id', id)
      .single(),
    getSubscriptionsForMember(id),
  ])

  if (!profile) notFound()

  return (
    <div className="p-6 sm:p-8">
      <a href="/admin/mitglieder" className="mb-4 inline-block text-xs text-muted-foreground hover:text-foreground">
        ← Mitglieder
      </a>
      <h1 className="mb-1 text-2xl font-black text-foreground">{profile.full_name}</h1>
      <p className="mb-6 text-sm text-muted-foreground">{profile.email}</p>

      <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm max-w-sm">
        {profile.phone && (
          <>
            <span className="text-muted-foreground">Telefon</span>
            <span>{profile.phone}</span>
          </>
        )}
        {profile.date_of_birth && (
          <>
            <span className="text-muted-foreground">Geburtstag</span>
            <span>{profile.date_of_birth}</span>
          </>
        )}
        <span className="text-muted-foreground">Rolle</span>
        <span className="capitalize">{profile.role}</span>
        <span className="text-muted-foreground">Mitglied seit</span>
        <span>{new Date(profile.created_at).toLocaleDateString('de-AT')}</span>
      </div>

      <SubscriptionPanel profileId={id} subscriptions={subscriptions} />
    </div>
  )
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 3: Commit**

```bash
git add app/\(admin\)/admin/mitglieder/
git commit -m "feat(mitglieder): add member detail page with subscription management"
```

---

## Task 13: Add subscription badges to `/admin/mitglieder` list

**Files:**
- Modify: `app/(admin)/admin/mitglieder/page.tsx`
- Modify: `components/admin/MemberTable.tsx`

- [ ] **Step 1: Add subscriptions query to mitglieder page**

In `app/(admin)/admin/mitglieder/page.tsx`, add subscriptions to the `Promise.all`:

```ts
const [ranksResult, beltsResult, attendancesResult, subscriptionsResult] = await Promise.all([
  // ... existing three queries unchanged ...
  memberIds.length > 0
    ? supabase
        .from('subscriptions')
        .select('profile_id, status')
        .in('profile_id', memberIds)
        .in('status', ['active', 'paused'])
    : Promise.resolve({ data: [], error: null }),
])

// Build a map: profileId → subscription status
const subStatusById = new Map<string, string>()
for (const sub of subscriptionsResult.data ?? []) {
  if (!subStatusById.has(sub.profile_id)) {
    subStatusById.set(sub.profile_id, sub.status)
  }
}
```

- [ ] **Step 2: Check `MemberTable` props to find where to add the badge**

```bash
grep -n "profile_id\|memberId\|href.*mitglieder\|full_name" components/admin/MemberTable.tsx | head -20
```

Find where member rows are rendered. Pass `subStatusById` to `MemberTable` as a new prop `subscriptionStatusById: Map<string, string>`, and render a badge inline next to the member name.

In `MemberTable.tsx`, add the prop and render:

```tsx
// In the props interface, add:
subscriptionStatusById?: Map<string, string>

// In the row rendering, after member name:
{subscriptionStatusById && (() => {
  const status = subscriptionStatusById.get(member.id)
  if (!status) return null
  const colors: Record<string, string> = {
    active: 'bg-green-500/15 text-green-700 dark:text-green-400',
    paused: 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-400',
  }
  const labels: Record<string, string> = { active: 'Aktiv', paused: 'Pausiert' }
  return (
    <span className={`ml-2 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${colors[status] ?? ''}`}>
      {labels[status] ?? status}
    </span>
  )
})()}
```

- [ ] **Step 3: Pass `subStatusById` to `MemberTable` in the page**

```tsx
<MemberTable
  // ... existing props ...
  subscriptionStatusById={subStatusById}
/>
```

- [ ] **Step 4: Add link to member detail page from MemberTable rows**

In `MemberTable.tsx`, wrap each member's name in a link to `/admin/mitglieder/[id]`:

```tsx
<a href={`/admin/mitglieder/${member.id}`} className="font-bold hover:text-primary">
  {member.full_name}
</a>
```

- [ ] **Step 5: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors

- [ ] **Step 6: Run full test suite**

```bash
npx vitest run components/ app/actions/__tests__/
```

Expected: all tests pass

- [ ] **Step 7: Final commit**

```bash
git add app/\(admin\)/admin/mitglieder/ components/admin/MemberTable.tsx
git commit -m "feat(mitglieder): add subscription status badges + link to member detail"
git push origin main
```

---

## Self-Review

**Spec coverage check:**
- ✅ Section 1 (DB migration) → Task 1 + 2
- ✅ Section 2a (`upsertSession` role-based status) → Task 6
- ✅ Section 2b (schedule filter) → Task 7
- ✅ Section 2c (AdminNav coach restriction) → Task 8
- ✅ Section 2d (server-side page guards) → Tasks 3 + 4
- ✅ Section 2e (approval queue) → Tasks 5 + 9 + 10
- ✅ Section 3a (subscription badges in list) → Task 13
- ✅ Section 3b (subscription detail + form) → Tasks 11 + 12
- ✅ Section 3c (no auto-expiry, YAGNI) → not implemented by design

**Type consistency check:**
- `PendingSession` defined in Task 10, used only in Task 10 ✅
- `SubscriptionInput` from `app/actions/subscriptions.ts` — used in Task 11 ✅
- `Subscription` type from `app/actions/subscriptions.ts` — used in Tasks 11, 12, 13 ✅
- `approveSession` / `rejectSession` defined in Task 5, tested in Task 5, used in Task 10 ✅
- `requireOwnerOrRedirect` defined in Task 3, used in Tasks 4 and 12 ✅
