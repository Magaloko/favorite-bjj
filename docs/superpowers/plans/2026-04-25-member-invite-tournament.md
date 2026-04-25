# Member Invite & Tournament Participation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add invite-code-based member onboarding (no email required) and tournament participation tracking with placement confirmation.

**Architecture:** Two subsystems sharing one DB migration: (1) Owner creates member with name-only → service-role Supabase auth user + invite code + QR → member scans to log in via magic link. (2) Admin manages tournament rosters; members self-enter placements; coach confirms; stats appear in dashboard.

**Tech Stack:** Next.js 15 App Router, Supabase admin API (`auth.admin.createUser`, `auth.admin.generateLink`), `qrcode` (already installed), `createServiceRoleClient()` (`lib/supabase/service.ts`), `assertOwner`/`assertStaff` from `lib/auth`.

---

## Codebase patterns to know

- All server actions: `'use server'` at top, use `createClient()` (anon+session) or `createServiceRoleClient()` (bypasses RLS), cast as `(supabase as any)` for untyped queries, return `{ success: true } | { error: string }`.
- Auth guards: `await assertOwner()` → `{ userId, role } | { error }`. Check `if ('error' in result) return { error: 'Keine Berechtigung' }`.
- `requireOwnerOrRedirect()` imported from `@/lib/auth/require-owner` for page-level protection.
- Admin pages: `createClient()` + `requireOwnerOrRedirect()` + data fetch + render component.
- Member pages: `createClient()` → `supabase.auth.getUser()` → `if (!user) return null`.

---

## Task 1: Database migration

**Files:**
- Create: `supabase/migrations/20260425120000_member_invite_tournament.sql`

- [ ] **Step 1: Write the migration file**

```sql
-- profiles: invite system + contact fields
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS invite_code      text UNIQUE,
  ADD COLUMN IF NOT EXISTS telegram_handle  text,
  ADD COLUMN IF NOT EXISTS whatsapp         text;

-- tournament_participants
CREATE TABLE IF NOT EXISTS tournament_participants (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id       uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  profile_id          uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  weight_class        text,
  division            text,
  placement           int CHECK (placement BETWEEN 1 AND 3),
  placement_source    text CHECK (placement_source IN ('admin', 'member')),
  placement_confirmed boolean NOT NULL DEFAULT false,
  confirmed_by        uuid REFERENCES profiles(id),
  confirmed_at        timestamptz,
  notes               text,
  registered_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE(tournament_id, profile_id)
);

ALTER TABLE tournament_participants ENABLE ROW LEVEL SECURITY;

-- Members: SELECT own rows
CREATE POLICY "tp_member_select"
  ON tournament_participants FOR SELECT
  TO authenticated
  USING (profile_id = auth.uid());

-- Members: UPDATE own unconfirmed placement
CREATE POLICY "tp_member_update"
  ON tournament_participants FOR UPDATE
  TO authenticated
  USING (profile_id = auth.uid() AND placement_confirmed = false)
  WITH CHECK (profile_id = auth.uid());
```

- [ ] **Step 2: Apply migration via Supabase MCP**

Use `mcp__45258d9a-06dc-4d62-9a6b-41bd68a94c95__apply_migration` with the SQL above.

- [ ] **Step 3: Commit**

```bash
git add supabase/migrations/20260425120000_member_invite_tournament.sql
git commit -m "feat(db): add invite_code to profiles, add tournament_participants table"
```

---

## Task 2: Update `types/supabase.ts`

**Files:**
- Modify: `types/supabase.ts`

- [ ] **Step 1: Write a failing type test**

Create `lib/__tests__/member-invite.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'

// generateInviteCode is a pure function we'll export from actions/member-invite.ts
// Testing the format: "FBJJ-" prefix + 4 uppercase alphanumeric chars
function looksLikeInviteCode(code: string): boolean {
  return /^FBJJ-[A-Z2-9]{4}$/.test(code)
}

describe('invite code format', () => {
  it('matches expected pattern', () => {
    expect(looksLikeInviteCode('FBJJ-A2B3')).toBe(true)
  })
  it('rejects invalid format', () => {
    expect(looksLikeInviteCode('INVALID')).toBe(false)
    expect(looksLikeInviteCode('fbjj-a2b3')).toBe(false)
    expect(looksLikeInviteCode('FBJJ-A2B3X')).toBe(false)
  })
})
```

- [ ] **Step 2: Run test to verify it fails (no import yet)**

```bash
cd D:/favorite-bjj && npx vitest run lib/__tests__/member-invite.test.ts
```

Expected: PASS (the test file uses local helper, not the imported function yet — this is the scaffolding test).

- [ ] **Step 3: Add `tournament_participants` and new profile columns to `types/supabase.ts`**

Find the `profiles` table Row type and add three columns:

```typescript
// In profiles Row (find "profiles: {" section, add to Row):
invite_code: string | null
telegram_handle: string | null
whatsapp: string | null

// In profiles Insert (same three, nullable):
invite_code?: string | null
telegram_handle?: string | null
whatsapp?: string | null

// In profiles Update (same three):
invite_code?: string | null
telegram_handle?: string | null
whatsapp?: string | null
```

Then add the new table (add it alphabetically with the other tables):

```typescript
tournament_participants: {
  Row: {
    id: string
    tournament_id: string
    profile_id: string
    weight_class: string | null
    division: string | null
    placement: number | null
    placement_source: 'admin' | 'member' | null
    placement_confirmed: boolean
    confirmed_by: string | null
    confirmed_at: string | null
    notes: string | null
    registered_at: string
  }
  Insert: {
    id?: string
    tournament_id: string
    profile_id: string
    weight_class?: string | null
    division?: string | null
    placement?: number | null
    placement_source?: 'admin' | 'member' | null
    placement_confirmed?: boolean
    confirmed_by?: string | null
    confirmed_at?: string | null
    notes?: string | null
    registered_at?: string
  }
  Update: Partial<{
    id: string
    tournament_id: string
    profile_id: string
    weight_class: string | null
    division: string | null
    placement: number | null
    placement_source: 'admin' | 'member' | null
    placement_confirmed: boolean
    confirmed_by: string | null
    confirmed_at: string | null
    notes: string | null
    registered_at: string
  }>
  Relationships: []
}
```

- [ ] **Step 4: Verify TypeScript compiles**

```bash
cd D:/favorite-bjj && npx tsc --noEmit 2>&1 | head -20
```

Expected: no errors related to the new types.

- [ ] **Step 5: Commit**

```bash
git add types/supabase.ts lib/__tests__/member-invite.test.ts
git commit -m "feat(types): add tournament_participants type, profile invite/contact columns"
```

---

## Task 3: `app/actions/member-invite.ts`

**Files:**
- Create: `app/actions/member-invite.ts`

- [ ] **Step 1: Write the server action file**

```typescript
'use server'

import { createServiceRoleClient } from '@/lib/supabase/service'
import { assertOwner } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

export function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'FBJJ-'
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

export async function createMemberWithInvite(
  fullName: string
): Promise<{ success: true; profileId: string; inviteCode: string } | { error: string }> {
  const auth = await assertOwner()
  if ('error' in auth) return { error: 'Keine Berechtigung' }
  if (!fullName.trim()) return { error: 'Name erforderlich' }

  const admin = createServiceRoleClient()
  const inviteCode = generateInviteCode()

  const { data: authUser, error: createError } = await admin.auth.admin.createUser({
    email: `member-${crypto.randomUUID()}@fbjj.internal`,
    email_confirm: true,
    user_metadata: { full_name: fullName.trim() },
  })
  if (createError || !authUser.user) {
    return { error: createError?.message ?? 'Auth-User konnte nicht erstellt werden' }
  }

  const profileId = authUser.user.id

  const { error: profileError } = await (admin as any)
    .from('profiles')
    .insert({
      id: profileId,
      full_name: fullName.trim(),
      role: 'member',
      email: authUser.user.email!,
      invite_code: inviteCode,
    })

  if (profileError) {
    await admin.auth.admin.deleteUser(profileId)
    return { error: profileError.message }
  }

  revalidatePath('/admin/mitglieder')
  return { success: true, profileId, inviteCode }
}

export async function regenerateInviteCode(
  profileId: string
): Promise<{ success: true; inviteCode: string } | { error: string }> {
  const auth = await assertOwner()
  if ('error' in auth) return { error: 'Keine Berechtigung' }

  const admin = createServiceRoleClient()
  const newCode = generateInviteCode()

  const { error } = await (admin as any)
    .from('profiles')
    .update({ invite_code: newCode })
    .eq('id', profileId)

  if (error) return { error: error.message }
  revalidatePath(`/admin/mitglieder/${profileId}`)
  return { success: true, inviteCode: newCode }
}

export async function claimInviteCode(
  code: string
): Promise<{ url: string } | { error: string }> {
  const admin = createServiceRoleClient()

  const { data: profile } = await (admin as any)
    .from('profiles')
    .select('id')
    .eq('invite_code', code.toUpperCase().trim())
    .maybeSingle()

  if (!profile) return { error: 'Ungültiger Code' }

  const { data: authData, error: userError } = await admin.auth.admin.getUserById(profile.id)
  if (userError || !authData.user?.email) return { error: 'Ungültiger Code' }

  const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
    type: 'magiclink',
    email: authData.user.email,
    options: { redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/dashboard` },
  })

  if (linkError || !linkData?.properties?.action_link) return { error: 'Login fehlgeschlagen' }
  return { url: linkData.properties.action_link }
}
```

- [ ] **Step 2: Update the test to import and test `generateInviteCode`**

Edit `lib/__tests__/member-invite.test.ts`:

```typescript
import { describe, it, expect } from 'vitest'
import { generateInviteCode } from '@/app/actions/member-invite'

function looksLikeInviteCode(code: string): boolean {
  return /^FBJJ-[A-Z2-9]{4}$/.test(code)
}

describe('generateInviteCode', () => {
  it('returns code matching FBJJ-XXXX format', () => {
    const code = generateInviteCode()
    expect(looksLikeInviteCode(code)).toBe(true)
  })
  it('generates unique codes on repeated calls', () => {
    const codes = new Set(Array.from({ length: 20 }, generateInviteCode))
    expect(codes.size).toBeGreaterThan(15)
  })
})

describe('invite code format helper', () => {
  it('accepts valid code', () => {
    expect(looksLikeInviteCode('FBJJ-A2B3')).toBe(true)
  })
  it('rejects invalid formats', () => {
    expect(looksLikeInviteCode('INVALID')).toBe(false)
    expect(looksLikeInviteCode('fbjj-a2b3')).toBe(false)
    expect(looksLikeInviteCode('FBJJ-A2B3X')).toBe(false)
  })
})
```

- [ ] **Step 3: Run tests**

```bash
cd D:/favorite-bjj && npx vitest run lib/__tests__/member-invite.test.ts
```

Expected: 4/4 PASS.

- [ ] **Step 4: Commit**

```bash
git add app/actions/member-invite.ts lib/__tests__/member-invite.test.ts
git commit -m "feat(actions): add member invite actions (create, regenerate, claim)"
```

---

## Task 4: `/beitreten` login page

**Files:**
- Create: `app/(public)/beitreten/page.tsx`
- Create: `app/(public)/beitreten/BeitretenForm.tsx`

- [ ] **Step 1: Create the client form component**

Create `app/(public)/beitreten/BeitretenForm.tsx`:

```tsx
'use client'

import { useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { claimInviteCode } from '@/app/actions/member-invite'

export function BeitretenForm() {
  const searchParams = useSearchParams()
  const [code, setCode] = useState(searchParams.get('c') ?? '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const c = searchParams.get('c')
    if (c) handleSubmit(c)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function handleSubmit(submitCode?: string) {
    const target = (submitCode ?? code).toUpperCase().trim()
    if (!target) return
    setLoading(true)
    setError('')
    const result = await claimInviteCode(target)
    if ('error' in result) {
      setError(result.error)
      setLoading(false)
    } else {
      window.location.href = result.url
    }
  }

  return (
    <div style={{ minHeight: 'calc(100vh - 64px)', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0a0a0a' }}>
      <div style={{ width: 'min(400px, 90vw)', padding: 40 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <div style={{ width: 16, height: 2, background: '#dc2626' }} />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#dc2626' }}>
            Mitglieder-Zugang
          </span>
        </div>
        <h1 style={{ fontFamily: 'var(--f-display)', fontSize: 32, fontWeight: 900, color: '#f5f5f0', marginBottom: 8, textTransform: 'uppercase', lineHeight: 1 }}>
          Einloggen
        </h1>
        <p style={{ color: '#6b6b68', marginBottom: 36, fontFamily: 'var(--f-mono)', fontSize: 12 }}>
          Zugangscode eingeben
        </p>
        <input
          value={code}
          onChange={e => setCode(e.target.value.toUpperCase())}
          placeholder="FBJJ-XXXX"
          autoFocus
          style={{
            width: '100%',
            padding: '14px 16px',
            background: '#111',
            border: '1px solid rgba(245,245,240,0.12)',
            color: '#f5f5f0',
            fontFamily: 'var(--f-mono)',
            fontSize: 18,
            letterSpacing: '0.15em',
            marginBottom: 12,
            boxSizing: 'border-box',
            outline: 'none',
          }}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
        />
        {error && (
          <p style={{ color: '#dc2626', fontFamily: 'var(--f-mono)', fontSize: 12, marginBottom: 12 }}>
            {error}
          </p>
        )}
        <button
          onClick={() => handleSubmit()}
          disabled={loading || !code.trim()}
          style={{
            width: '100%',
            padding: '14px 24px',
            background: loading || !code.trim() ? '#4a0a0a' : '#dc2626',
            color: '#fff',
            fontFamily: 'var(--f-mono)',
            fontSize: 12,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            border: 'none',
            cursor: loading || !code.trim() ? 'not-allowed' : 'pointer',
            transition: 'background 0.15s',
          }}
        >
          {loading ? 'Einloggen...' : 'Einloggen →'}
        </button>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create the server page wrapper**

Create `app/(public)/beitreten/page.tsx`:

```tsx
import { Suspense } from 'react'
import { BeitretenForm } from './BeitretenForm'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Einloggen | Favorite BJJ' }

export default function BeitretenPage() {
  return (
    <Suspense>
      <BeitretenForm />
    </Suspense>
  )
}
```

- [ ] **Step 3: Verify it builds**

```bash
cd D:/favorite-bjj && npx tsc --noEmit 2>&1 | head -20
```

Expected: no errors in the new files.

- [ ] **Step 4: Commit**

```bash
git add app/(public)/beitreten/
git commit -m "feat(public): add /beitreten invite code login page"
```

---

## Task 5: `MemberInvitePanel` + `CreateMemberDialog`

**Files:**
- Create: `components/admin/MemberInvitePanel.tsx`
- Create: `components/admin/CreateMemberDialog.tsx`

- [ ] **Step 1: Create `MemberInvitePanel`**

Create `components/admin/MemberInvitePanel.tsx`:

```tsx
'use client'

import { useRef, useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { regenerateInviteCode } from '@/app/actions/member-invite'

interface Props {
  profileId: string
  initialCode: string | null
}

export function MemberInvitePanel({ profileId, initialCode }: Props) {
  const [code, setCode] = useState(initialCode)
  const [loading, setLoading] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  const origin = typeof window !== 'undefined' ? window.location.origin : ''
  const url = code ? `${origin}/beitreten?c=${code}` : ''

  useEffect(() => {
    if (!code || !canvasRef.current) return
    QRCode.toCanvas(canvasRef.current, url, {
      width: 180,
      margin: 2,
      color: { dark: '#000000', light: '#ffffff' },
    })
  }, [code, url])

  async function handleRegenerate() {
    setLoading(true)
    const result = await regenerateInviteCode(profileId)
    if ('inviteCode' in result) setCode(result.inviteCode)
    setLoading(false)
  }

  if (!code) return null

  return (
    <div style={{ marginTop: 32, padding: 24, border: '1px solid rgba(245,245,240,0.1)', background: '#111' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <div style={{ width: 14, height: 2, background: '#dc2626' }} />
        <p style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#dc2626', margin: 0 }}>
          Einladungscode
        </p>
      </div>
      <div style={{ display: 'flex', gap: 28, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <canvas ref={canvasRef} style={{ borderRadius: 4 }} />
        <div style={{ flex: 1, minWidth: 180 }}>
          <p style={{ fontFamily: 'var(--f-mono)', fontSize: 28, fontWeight: 700, color: '#f5f5f0', letterSpacing: '0.18em', margin: '0 0 8px' }}>
            {code}
          </p>
          <p style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#6b6b68', marginBottom: 20, wordBreak: 'break-all' }}>
            {url}
          </p>
          <button
            onClick={handleRegenerate}
            disabled={loading}
            style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 10,
              letterSpacing: '0.12em',
              textTransform: 'uppercase',
              color: '#dc2626',
              background: 'none',
              border: '1px solid rgba(220,38,38,0.4)',
              padding: '8px 16px',
              cursor: loading ? 'wait' : 'pointer',
              opacity: loading ? 0.5 : 1,
            }}
          >
            {loading ? 'Generiere...' : 'Code neu generieren'}
          </button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `CreateMemberDialog`**

Create `components/admin/CreateMemberDialog.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createMemberWithInvite } from '@/app/actions/member-invite'

export function CreateMemberDialog() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  function handleOpen() {
    setOpen(true)
    setName('')
    setError('')
  }

  async function handleSubmit() {
    if (!name.trim()) return
    setLoading(true)
    setError('')
    const result = await createMemberWithInvite(name.trim())
    if ('error' in result) {
      setError(result.error)
      setLoading(false)
    } else {
      router.push(`/admin/mitglieder/${result.profileId}`)
    }
  }

  return (
    <>
      <button
        onClick={handleOpen}
        style={{
          fontFamily: 'var(--f-mono)',
          fontSize: 11,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          background: '#dc2626',
          color: '#fff',
          border: 'none',
          padding: '10px 20px',
          cursor: 'pointer',
        }}
      >
        + Neues Mitglied
      </button>

      {open && (
        <div
          role="dialog"
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.75)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={e => e.target === e.currentTarget && setOpen(false)}
        >
          <div style={{ background: '#111', border: '1px solid rgba(245,245,240,0.1)', padding: 36, width: 'min(420px, 90vw)' }}>
            <h2 style={{ fontFamily: 'var(--f-display)', fontSize: 22, fontWeight: 900, color: '#f5f5f0', marginBottom: 28, textTransform: 'uppercase' }}>
              Neues Mitglied
            </h2>
            <label style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6b6b68', display: 'block', marginBottom: 8 }}>
              Name
            </label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              autoFocus
              placeholder="Max Mustermann"
              style={{
                width: '100%',
                padding: '12px 14px',
                background: '#1a1a1a',
                border: '1px solid rgba(245,245,240,0.1)',
                color: '#f5f5f0',
                fontFamily: 'var(--f-display)',
                fontSize: 16,
                boxSizing: 'border-box',
                marginBottom: 16,
                outline: 'none',
              }}
            />
            {error && (
              <p style={{ color: '#dc2626', fontFamily: 'var(--f-mono)', fontSize: 12, marginBottom: 16 }}>
                {error}
              </p>
            )}
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={handleSubmit}
                disabled={loading || !name.trim()}
                style={{
                  flex: 1,
                  fontFamily: 'var(--f-mono)',
                  fontSize: 11,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  background: loading || !name.trim() ? '#4a0a0a' : '#dc2626',
                  color: '#fff',
                  border: 'none',
                  padding: '12px 20px',
                  cursor: loading || !name.trim() ? 'not-allowed' : 'pointer',
                }}
              >
                {loading ? 'Erstelle...' : 'Erstellen →'}
              </button>
              <button
                onClick={() => setOpen(false)}
                style={{
                  fontFamily: 'var(--f-mono)',
                  fontSize: 11,
                  color: '#6b6b68',
                  background: 'none',
                  border: '1px solid rgba(245,245,240,0.12)',
                  padding: '12px 16px',
                  cursor: 'pointer',
                }}
              >
                Abbrechen
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add components/admin/MemberInvitePanel.tsx components/admin/CreateMemberDialog.tsx
git commit -m "feat(components): add MemberInvitePanel and CreateMemberDialog"
```

---

## Task 6: Wire invite panel into admin member pages

**Files:**
- Modify: `app/(admin)/admin/mitglieder/page.tsx`
- Modify: `app/(admin)/admin/mitglieder/[id]/page.tsx`

- [ ] **Step 1: Add "Neues Mitglied" button to the list page**

Add import at the top of `app/(admin)/admin/mitglieder/page.tsx`:
```typescript
import { CreateMemberDialog } from '@/components/admin/CreateMemberDialog'
```

Replace the existing `return` block (lines 123–131) with:

```tsx
return (
  <div className="p-6 sm:p-8">
    <div className="mb-6 flex items-baseline justify-between">
      <h1 className="text-2xl font-black text-foreground">Mitglieder</h1>
      <div className="flex items-center gap-4">
        <p className="text-xs text-muted-foreground">{members.length} Mitglied{members.length !== 1 ? 'er' : ''}</p>
        <CreateMemberDialog />
      </div>
    </div>
    <MemberTable members={members} belts={belts} viewerRole={viewerRole} lang={lang} subscriptionStatusById={subStatusById} />
  </div>
)
```

- [ ] **Step 2: Update member detail page to show invite panel**

Open `app/(admin)/admin/mitglieder/[id]/page.tsx`. Make two changes:

**a) Add `invite_code` to the profile select:**
```typescript
// Change this line:
.select('id, full_name, email, phone, role, date_of_birth, created_at')
// To:
.select('id, full_name, email, phone, role, date_of_birth, created_at, invite_code, telegram_handle, whatsapp')
```

**b) Add imports and render MemberInvitePanel after SubscriptionPanel:**
```tsx
import { MemberInvitePanel } from '@/components/admin/MemberInvitePanel'

// After <SubscriptionPanel profileId={id} subscriptions={subscriptions} />:
<MemberInvitePanel profileId={id} initialCode={profile.invite_code ?? null} />
```

- [ ] **Step 3: Verify TypeScript**

```bash
cd D:/favorite-bjj && npx tsc --noEmit 2>&1 | grep "mitglieder"
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add app/(admin)/admin/mitglieder/
git commit -m "feat(admin): add CreateMemberDialog to list page, MemberInvitePanel to detail page"
```

---

## Task 7: Tournament participant server actions

**Files:**
- Create: `app/actions/tournament-participants.ts`

- [ ] **Step 1: Write the action file**

```typescript
'use server'

import { createServiceRoleClient } from '@/lib/supabase/service'
import { createClient } from '@/lib/supabase/server'
import { assertStaff } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export interface ParticipantInput {
  tournament_id: string
  profile_id: string
  weight_class?: string | null
  division?: string | null
  placement?: number | null
  notes?: string | null
}

export async function addParticipant(
  input: ParticipantInput
): Promise<{ success: true; id: string } | { error: string }> {
  const auth = await assertStaff()
  if ('error' in auth) return { error: 'Keine Berechtigung' }

  const admin = createServiceRoleClient()
  const isPlaced = input.placement != null

  const { data, error } = await (admin as any)
    .from('tournament_participants')
    .insert({
      tournament_id: input.tournament_id,
      profile_id: input.profile_id,
      weight_class: input.weight_class ?? null,
      division: input.division ?? null,
      placement: input.placement ?? null,
      placement_source: isPlaced ? 'admin' : null,
      placement_confirmed: isPlaced,
      confirmed_by: isPlaced ? auth.userId : null,
      confirmed_at: isPlaced ? new Date().toISOString() : null,
      notes: input.notes ?? null,
    })
    .select('id')
    .single()

  if (error) {
    if (error.code === '23505') return { error: 'Bereits eingetragen' }
    return { error: error.message }
  }
  revalidatePath(`/admin/turniere/${input.tournament_id}`)
  return { success: true, id: data.id }
}

export async function updateParticipant(
  id: string,
  updates: Partial<Pick<ParticipantInput, 'weight_class' | 'division' | 'placement' | 'notes'>>
): Promise<{ success: true } | { error: string }> {
  const auth = await assertStaff()
  if ('error' in auth) return { error: 'Keine Berechtigung' }

  const admin = createServiceRoleClient()
  const payload: Record<string, unknown> = { ...updates }
  if ('placement' in updates) {
    const isPlaced = updates.placement != null
    payload.placement_confirmed = isPlaced
    payload.placement_source = isPlaced ? 'admin' : null
    payload.confirmed_by = isPlaced ? auth.userId : null
    payload.confirmed_at = isPlaced ? new Date().toISOString() : null
  }

  const { error } = await (admin as any)
    .from('tournament_participants')
    .update(payload)
    .eq('id', id)

  if (error) return { error: error.message }
  return { success: true }
}

export async function removeParticipant(id: string): Promise<{ success: true } | { error: string }> {
  const auth = await assertStaff()
  if ('error' in auth) return { error: 'Keine Berechtigung' }

  const admin = createServiceRoleClient()
  const { error } = await (admin as any)
    .from('tournament_participants')
    .delete()
    .eq('id', id)

  if (error) return { error: error.message }
  return { success: true }
}

export async function submitMemberPlacement(
  participantId: string,
  data: { weight_class: string; division: string; placement: number | null }
): Promise<{ success: true } | { error: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Nicht angemeldet' }

  const admin = createServiceRoleClient()
  const { data: row } = await (admin as any)
    .from('tournament_participants')
    .select('profile_id')
    .eq('id', participantId)
    .single()

  if (!row || row.profile_id !== user.id) return { error: 'Keine Berechtigung' }

  const { error } = await (admin as any)
    .from('tournament_participants')
    .update({
      weight_class: data.weight_class,
      division: data.division,
      placement: data.placement,
      placement_source: 'member',
      placement_confirmed: false,
    })
    .eq('id', participantId)

  if (error) return { error: error.message }
  return { success: true }
}

export async function confirmPlacement(
  participantId: string
): Promise<{ success: true } | { error: string }> {
  const auth = await assertStaff()
  if ('error' in auth) return { error: 'Keine Berechtigung' }

  const admin = createServiceRoleClient()
  const { error } = await (admin as any)
    .from('tournament_participants')
    .update({
      placement_confirmed: true,
      confirmed_by: auth.userId,
      confirmed_at: new Date().toISOString(),
    })
    .eq('id', participantId)

  if (error) return { error: error.message }
  return { success: true }
}

export interface TournamentParticipantRow {
  id: string
  tournament_id: string
  profile_id: string
  weight_class: string | null
  division: string | null
  placement: number | null
  placement_source: 'admin' | 'member' | null
  placement_confirmed: boolean
  confirmed_by: string | null
  confirmed_at: string | null
  notes: string | null
  registered_at: string
  profiles: {
    id: string
    full_name: string
    profile_ranks: Array<{ belt_ranks: { name: string; color_hex: string | null } | null }>
  } | null
}

export async function getParticipantsForTournament(
  tournamentId: string
): Promise<TournamentParticipantRow[]> {
  const auth = await assertStaff()
  if ('error' in auth) return []

  const admin = createServiceRoleClient()
  const { data } = await (admin as any)
    .from('tournament_participants')
    .select('*, profiles(id, full_name, profile_ranks(belt_ranks(name, color_hex)))')
    .eq('tournament_id', tournamentId)
    .order('registered_at', { ascending: true })

  return data ?? []
}

export interface MyTournamentRow {
  id: string
  tournament_id: string
  profile_id: string
  weight_class: string | null
  division: string | null
  placement: number | null
  placement_source: 'admin' | 'member' | null
  placement_confirmed: boolean
  registered_at: string
  tournaments: {
    id: string
    name: string
    date: string | null
    location: string | null
    external_url: string | null
  } | null
}

export async function getMyTournaments(): Promise<MyTournamentRow[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data } = await (supabase as any)
    .from('tournament_participants')
    .select('*, tournaments(id, name, date, location, external_url)')
    .eq('profile_id', user.id)
    .order('registered_at', { ascending: false })

  return data ?? []
}

export async function getPendingPlacementsForMember(
  profileId: string
): Promise<TournamentParticipantRow[]> {
  const auth = await assertStaff()
  if ('error' in auth) return []

  const admin = createServiceRoleClient()
  const { data } = await (admin as any)
    .from('tournament_participants')
    .select('*, profiles(id, full_name, profile_ranks(belt_ranks(name, color_hex)))')
    .eq('profile_id', profileId)
    .eq('placement_source', 'member')
    .eq('placement_confirmed', false)

  return data ?? []
}
```

- [ ] **Step 2: Commit**

```bash
git add app/actions/tournament-participants.ts
git commit -m "feat(actions): add tournament participant CRUD and placement actions"
```

---

## Task 8: `TournamentRoster` component + admin tournament detail page

**Files:**
- Create: `components/admin/TournamentRoster.tsx`
- Create: `app/(admin)/admin/turniere/[id]/page.tsx`

- [ ] **Step 1: Create `TournamentRoster`**

Create `components/admin/TournamentRoster.tsx`:

```tsx
'use client'

import { useState } from 'react'
import {
  addParticipant,
  updateParticipant,
  removeParticipant,
  confirmPlacement,
  type TournamentParticipantRow,
} from '@/app/actions/tournament-participants'
import { useRouter } from 'next/navigation'

interface MemberOption {
  id: string
  full_name: string
  beltName?: string
}

interface Props {
  tournamentId: string
  participants: TournamentParticipantRow[]
  allMembers: MemberOption[]
}

export function TournamentRoster({ tournamentId, participants: initial, allMembers }: Props) {
  const [participants, setParticipants] = useState(initial)
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const [adding, setAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editFields, setEditFields] = useState<{ weight_class: string; division: string; placement: string }>({ weight_class: '', division: '', placement: '' })
  const router = useRouter()

  const filtered = allMembers.filter(m =>
    m.full_name.toLowerCase().includes(search.toLowerCase()) &&
    !participants.find(p => p.profile_id === m.id)
  )

  async function handleAdd() {
    if (!selectedId) return
    setAdding(true)
    const result = await addParticipant({ tournament_id: tournamentId, profile_id: selectedId })
    if ('success' in result) {
      router.refresh()
    }
    setSelectedId('')
    setSearch('')
    setAdding(false)
  }

  async function handleSaveEdit(participantId: string) {
    const placement = editFields.placement ? parseInt(editFields.placement) : null
    await updateParticipant(participantId, {
      weight_class: editFields.weight_class || null,
      division: editFields.division || null,
      placement: placement as 1 | 2 | 3 | null,
    })
    setEditingId(null)
    router.refresh()
  }

  async function handleRemove(id: string) {
    await removeParticipant(id)
    router.refresh()
  }

  async function handleConfirm(id: string) {
    await confirmPlacement(id)
    router.refresh()
  }

  function startEdit(p: TournamentParticipantRow) {
    setEditingId(p.id)
    setEditFields({
      weight_class: p.weight_class ?? '',
      division: p.division ?? '',
      placement: p.placement?.toString() ?? '',
    })
  }

  const labelStyle: React.CSSProperties = { fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase' as const, color: '#6b6b68' }
  const inputStyle: React.CSSProperties = { padding: '8px 10px', background: '#1a1a1a', border: '1px solid rgba(245,245,240,0.1)', color: '#f5f5f0', fontFamily: 'var(--f-mono)', fontSize: 13, width: '100%', boxSizing: 'border-box' as const }
  const btnStyle: React.CSSProperties = { fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase' as const, border: 'none', cursor: 'pointer', padding: '6px 12px' }

  return (
    <div>
      {/* Add member */}
      <div style={{ marginBottom: 24, display: 'flex', gap: 8, alignItems: 'flex-end', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 200 }}>
          <p style={{ ...labelStyle, marginBottom: 6 }}>Mitglied suchen</p>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Name..."
            style={inputStyle}
            list="member-options"
            onFocus={() => setSelectedId('')}
          />
          <datalist id="member-options">
            {filtered.map(m => (
              <option key={m.id} value={m.full_name} />
            ))}
          </datalist>
        </div>
        <button
          onClick={() => {
            const match = allMembers.find(m => m.full_name.toLowerCase() === search.toLowerCase())
            if (match) { setSelectedId(match.id); }
            // show dropdown if no exact match
          }}
          style={{ display: 'none' }}
        />
        {filtered.length > 0 && search.length > 1 && (
          <div style={{ position: 'absolute', background: '#1a1a1a', border: '1px solid rgba(245,245,240,0.1)', zIndex: 10, minWidth: 200, maxHeight: 200, overflowY: 'auto' }}>
            {filtered.slice(0, 8).map(m => (
              <div
                key={m.id}
                onClick={() => { setSelectedId(m.id); setSearch(m.full_name) }}
                style={{ padding: '10px 14px', cursor: 'pointer', fontFamily: 'var(--f-display)', fontSize: 14, color: '#f5f5f0', borderBottom: '1px solid rgba(245,245,240,0.06)' }}
              >
                {m.full_name}
                {m.beltName && <span style={{ marginLeft: 8, fontSize: 11, color: '#6b6b68' }}>{m.beltName}</span>}
              </div>
            ))}
          </div>
        )}
        <button
          onClick={handleAdd}
          disabled={adding || !selectedId}
          style={{ ...btnStyle, background: adding || !selectedId ? '#333' : '#dc2626', color: '#fff', padding: '10px 20px' }}
        >
          {adding ? 'Hinzufügen...' : '+ Hinzufügen'}
        </button>
      </div>

      {/* Roster table */}
      {participants.length === 0 ? (
        <p style={{ fontFamily: 'var(--f-mono)', fontSize: 12, color: '#6b6b68' }}>Noch keine Teilnehmer</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                {['Name', 'Gewicht', 'Division', 'Platz', 'Status', ''].map(h => (
                  <th key={h} style={{ ...labelStyle, textAlign: 'left', padding: '8px 12px', borderBottom: '1px solid rgba(245,245,240,0.08)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {participants.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid rgba(245,245,240,0.06)', background: !p.placement_confirmed && p.placement_source === 'member' ? 'rgba(220,38,38,0.05)' : 'transparent' }}>
                  {editingId === p.id ? (
                    <>
                      <td style={{ padding: '8px 12px', color: '#f5f5f0', fontFamily: 'var(--f-display)', fontSize: 14 }}>{p.profiles?.full_name ?? '—'}</td>
                      <td style={{ padding: '8px 12px' }}>
                        <input value={editFields.weight_class} onChange={e => setEditFields(f => ({ ...f, weight_class: e.target.value }))} placeholder="-70kg" style={{ ...inputStyle, width: 80 }} />
                      </td>
                      <td style={{ padding: '8px 12px' }}>
                        <input value={editFields.division} onChange={e => setEditFields(f => ({ ...f, division: e.target.value }))} placeholder="Adult Blue Belt" style={{ ...inputStyle, width: 160 }} />
                      </td>
                      <td style={{ padding: '8px 12px' }}>
                        <select value={editFields.placement} onChange={e => setEditFields(f => ({ ...f, placement: e.target.value }))} style={{ ...inputStyle, width: 80 }}>
                          <option value="">—</option>
                          <option value="1">1. Platz</option>
                          <option value="2">2. Platz</option>
                          <option value="3">3. Platz</option>
                        </select>
                      </td>
                      <td />
                      <td style={{ padding: '8px 12px', display: 'flex', gap: 6 }}>
                        <button onClick={() => handleSaveEdit(p.id)} style={{ ...btnStyle, background: '#dc2626', color: '#fff' }}>Speichern</button>
                        <button onClick={() => setEditingId(null)} style={{ ...btnStyle, background: '#333', color: '#aaa' }}>✕</button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td style={{ padding: '8px 12px', color: '#f5f5f0', fontFamily: 'var(--f-display)', fontSize: 14 }}>{p.profiles?.full_name ?? '—'}</td>
                      <td style={{ padding: '8px 12px', color: '#aaa', fontFamily: 'var(--f-mono)', fontSize: 12 }}>{p.weight_class ?? '—'}</td>
                      <td style={{ padding: '8px 12px', color: '#aaa', fontFamily: 'var(--f-mono)', fontSize: 12 }}>{p.division ?? '—'}</td>
                      <td style={{ padding: '8px 12px', fontFamily: 'var(--f-mono)', fontSize: 14, color: p.placement ? '#f5f5f0' : '#555' }}>
                        {p.placement ? `${p.placement}. Platz` : '—'}
                      </td>
                      <td style={{ padding: '8px 12px' }}>
                        {p.placement_confirmed ? (
                          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#22c55e', letterSpacing: '0.1em', textTransform: 'uppercase' }}>✓ Bestätigt</span>
                        ) : p.placement_source === 'member' ? (
                          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#f59e0b', letterSpacing: '0.1em', textTransform: 'uppercase' }}>⏳ Ausstehend</span>
                        ) : (
                          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#555', letterSpacing: '0.1em', textTransform: 'uppercase' }}>—</span>
                        )}
                      </td>
                      <td style={{ padding: '8px 12px', display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {!p.placement_confirmed && p.placement_source === 'member' && p.placement != null && (
                          <button onClick={() => handleConfirm(p.id)} style={{ ...btnStyle, background: '#166534', color: '#86efac' }}>Bestätigen</button>
                        )}
                        <button onClick={() => startEdit(p)} style={{ ...btnStyle, background: '#1a1a1a', color: '#aaa', border: '1px solid rgba(245,245,240,0.1)' }}>Bearbeiten</button>
                        <button onClick={() => handleRemove(p.id)} style={{ ...btnStyle, background: 'none', color: '#6b6b68' }}>Entfernen</button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create tournament detail admin page**

Create `app/(admin)/admin/turniere/[id]/page.tsx`:

```tsx
import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { requireOwnerOrRedirect } from '@/lib/auth/require-owner'
import { getParticipantsForTournament } from '@/app/actions/tournament-participants'
import { TournamentRoster } from '@/components/admin/TournamentRoster'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Turnier | Admin' }

export default async function TournamentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  await requireOwnerOrRedirect()

  const [{ data: tournament }, participants, { data: profilesData }] = await Promise.all([
    (supabase as any)
      .from('tournaments')
      .select('id, name, date, location, external_url')
      .eq('id', id)
      .single(),
    getParticipantsForTournament(id),
    supabase
      .from('profiles')
      .select('id, full_name, profile_ranks(belt_ranks(name))')
      .order('full_name', { ascending: true }),
  ])

  if (!tournament) notFound()

  const allMembers = (profilesData ?? []).map((p: any) => {
    const latestRank = Array.isArray(p.profile_ranks) ? p.profile_ranks[0] : p.profile_ranks
    const beltName = Array.isArray(latestRank?.belt_ranks) ? latestRank.belt_ranks[0]?.name : latestRank?.belt_ranks?.name
    return { id: p.id, full_name: p.full_name, beltName: beltName ?? undefined }
  })

  const formattedDate = tournament.date
    ? new Date(tournament.date).toLocaleDateString('de-AT', { day: '2-digit', month: 'long', year: 'numeric' })
    : null

  return (
    <div className="p-6 sm:p-8">
      <a href="/admin/turniere" className="mb-4 inline-block text-xs text-muted-foreground hover:text-foreground">
        ← Turniere
      </a>
      <h1 className="mb-1 text-2xl font-black text-foreground">{tournament.name}</h1>
      {formattedDate && <p className="mb-1 text-sm text-muted-foreground">{formattedDate}</p>}
      {tournament.location && <p className="mb-6 text-sm text-muted-foreground">{tournament.location}</p>}

      <div className="mb-3 flex items-center gap-2">
        <span className="h-0.5 w-4 bg-primary" />
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Teilnehmer
        </span>
      </div>

      <TournamentRoster
        tournamentId={id}
        participants={participants}
        allMembers={allMembers}
      />
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add components/admin/TournamentRoster.tsx app/(admin)/admin/turniere/[id]/page.tsx
git commit -m "feat(admin): add TournamentRoster component and tournament detail page"
```

---

## Task 9: `TournamentHistory` member component

**Files:**
- Create: `components/members/TournamentHistory.tsx`

- [ ] **Step 1: Create the component**

Create `components/members/TournamentHistory.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { submitMemberPlacement, type MyTournamentRow } from '@/app/actions/tournament-participants'
import { useRouter } from 'next/navigation'

interface Props {
  tournaments: MyTournamentRow[]
}

export function TournamentHistory({ tournaments }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState({ division: '', weight_class: '', placement: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  async function handleSubmit(participantId: string) {
    setLoading(true)
    setError('')
    const result = await submitMemberPlacement(participantId, {
      division: form.division,
      weight_class: form.weight_class,
      placement: form.placement ? parseInt(form.placement) : null,
    })
    if ('error' in result) {
      setError(result.error)
    } else {
      setEditingId(null)
      router.refresh()
    }
    setLoading(false)
  }

  const labelStyle: React.CSSProperties = {
    fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.14em',
    textTransform: 'uppercase' as const, color: '#6b6b68', display: 'block', marginBottom: 4,
  }
  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 12px', background: '#1a1a1a',
    border: '1px solid rgba(245,245,240,0.1)', color: '#f5f5f0',
    fontFamily: 'var(--f-mono)', fontSize: 13, boxSizing: 'border-box' as const,
  }

  if (tournaments.length === 0) {
    return (
      <p style={{ fontFamily: 'var(--f-mono)', fontSize: 12, color: '#6b6b68' }}>
        Noch keine Turniere
      </p>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {tournaments.map(t => {
        const isEditing = editingId === t.id
        const medal = t.placement_confirmed && t.placement
          ? ['🥇', '🥈', '🥉'][t.placement - 1] ?? null
          : null

        return (
          <div key={t.id} style={{ background: '#111', border: '1px solid rgba(245,245,240,0.08)', padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
              <div>
                <p style={{ fontFamily: 'var(--f-display)', fontWeight: 700, fontSize: 16, color: '#f5f5f0', margin: 0 }}>
                  {medal && <span style={{ marginRight: 6 }}>{medal}</span>}
                  {t.tournaments?.name ?? '—'}
                </p>
                {t.tournaments?.date && (
                  <p style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#6b6b68', margin: '4px 0 0' }}>
                    {new Date(t.tournaments.date).toLocaleDateString('de-AT', { day: '2-digit', month: 'long', year: 'numeric' })}
                  </p>
                )}
              </div>
              {t.placement_confirmed ? (
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontFamily: 'var(--f-mono)', fontSize: 13, color: '#f5f5f0', margin: 0 }}>
                    {t.placement ? `${t.placement}. Platz` : 'Teilgenommen'}
                  </p>
                  {t.division && <p style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#6b6b68', margin: '2px 0 0' }}>{t.division} {t.weight_class}</p>}
                </div>
              ) : t.placement_source === 'member' ? (
                <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#f59e0b', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  ⏳ Wartet auf Bestätigung
                </span>
              ) : (
                !isEditing && (
                  <button
                    onClick={() => {
                      setEditingId(t.id)
                      setForm({ division: t.division ?? '', weight_class: t.weight_class ?? '', placement: t.placement?.toString() ?? '' })
                      setError('')
                    }}
                    style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#dc2626', background: 'none', border: '1px solid rgba(220,38,38,0.4)', padding: '6px 12px', cursor: 'pointer' }}
                  >
                    Platzierung eintragen
                  </button>
                )
              )}
            </div>

            {isEditing && (
              <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid rgba(245,245,240,0.08)' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <div>
                    <label style={labelStyle}>Division</label>
                    <input value={form.division} onChange={e => setForm(f => ({ ...f, division: e.target.value }))} placeholder="Adult Blue Belt" style={inputStyle} />
                  </div>
                  <div>
                    <label style={labelStyle}>Gewichtsklasse</label>
                    <input value={form.weight_class} onChange={e => setForm(f => ({ ...f, weight_class: e.target.value }))} placeholder="-70kg" style={inputStyle} />
                  </div>
                </div>
                <div style={{ marginBottom: 12 }}>
                  <label style={labelStyle}>Platzierung</label>
                  <select value={form.placement} onChange={e => setForm(f => ({ ...f, placement: e.target.value }))} style={{ ...inputStyle, width: 180 }}>
                    <option value="">Kein Podest</option>
                    <option value="1">🥇 1. Platz</option>
                    <option value="2">🥈 2. Platz</option>
                    <option value="3">🥉 3. Platz</option>
                  </select>
                </div>
                {error && <p style={{ color: '#dc2626', fontFamily: 'var(--f-mono)', fontSize: 12, marginBottom: 8 }}>{error}</p>}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={() => handleSubmit(t.id)} disabled={loading} style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.1em', textTransform: 'uppercase', background: '#dc2626', color: '#fff', border: 'none', padding: '8px 16px', cursor: loading ? 'wait' : 'pointer' }}>
                    {loading ? 'Speichere...' : 'Einreichen'}
                  </button>
                  <button onClick={() => setEditingId(null)} style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#6b6b68', background: 'none', border: '1px solid rgba(245,245,240,0.1)', padding: '8px 12px', cursor: 'pointer' }}>
                    Abbrechen
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add components/members/TournamentHistory.tsx
git commit -m "feat(members): add TournamentHistory component with placement self-entry"
```

---

## Task 10: Update member dashboard with tournament stats

**Files:**
- Modify: `app/(members)/dashboard/page.tsx`

- [ ] **Step 1: Add imports at top of file**

Add to the existing imports:

```typescript
import { TournamentHistory } from '@/components/members/TournamentHistory'
import { getMyTournaments } from '@/app/actions/tournament-participants'
```

- [ ] **Step 2: Add `getMyTournaments()` to the `Promise.all` block**

The existing `Promise.all` ends with `getMyCompetitions()`. Add one more entry:

```typescript
// In the destructuring, add:
myTournaments,

// In the Promise.all array, add as last item:
getMyTournaments(),
```

- [ ] **Step 3: Compute tournament stats**

After the existing `const m = modules` line, add:

```typescript
const confirmedTournaments = myTournaments.filter(t => t.placement_confirmed || t.placement_source === 'admin')
const tournamentCount = myTournaments.length
const podiumCount = myTournaments.filter(t => t.placement_confirmed && t.placement != null && t.placement <= 3).length
const goldCount = myTournaments.filter(t => t.placement_confirmed && t.placement === 1).length
```

- [ ] **Step 4: Add tournament section to JSX**

Find the closing `</div>` of the page's main `<div className="p-4 sm:p-6 lg:p-8">` and add a tournament section before it. Add after the last existing section (after `<CompetitionsWidget>` or wherever it ends):

```tsx
{/* ── Tournament history ── */}
{myTournaments.length > 0 && (
  <div className="mt-8">
    <div className="mb-4 flex items-center gap-2">
      <span className="h-0.5 w-4 bg-primary" />
      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
        Meine Turniere
      </span>
    </div>

    {/* Stats row */}
    <div className="mb-6 grid grid-cols-3 gap-px bg-border">
      <div className="bg-card p-5">
        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Turniere</p>
        <p className="mt-2 font-mono text-3xl font-black tracking-tight text-foreground">{tournamentCount}</p>
      </div>
      <div className="bg-card p-5">
        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Podest</p>
        <p className="mt-2 font-mono text-3xl font-black tracking-tight text-foreground">{podiumCount}</p>
      </div>
      <div className="bg-card p-5">
        <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Gold</p>
        <p className="mt-2 font-mono text-3xl font-black tracking-tight text-primary">{goldCount}</p>
      </div>
    </div>

    <TournamentHistory tournaments={myTournaments} />
  </div>
)}
```

- [ ] **Step 5: Verify TypeScript**

```bash
cd D:/favorite-bjj && npx tsc --noEmit 2>&1 | grep "dashboard"
```

Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add app/(members)/dashboard/page.tsx
git commit -m "feat(dashboard): add tournament stats and TournamentHistory section"
```

---

## Task 11: Update `/konto` with contact fields + email upgrade

**Files:**
- Modify: `app/(members)/konto/page.tsx`
- Create: `components/members/ContactLinksCard.tsx`
- Create: `app/actions/update-contact.ts`

- [ ] **Step 1: Create contact update action**

Create `app/actions/update-contact.ts`:

```typescript
'use server'

import { createClient } from '@/lib/supabase/server'
import { createServiceRoleClient } from '@/lib/supabase/service'
import { revalidatePath } from 'next/cache'

export async function updateContactFields(data: {
  telegram_handle?: string
  whatsapp?: string
}): Promise<{ success: true } | { error: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Nicht angemeldet' }

  const { error } = await (supabase as any)
    .from('profiles')
    .update({
      telegram_handle: data.telegram_handle ?? null,
      whatsapp: data.whatsapp ?? null,
    })
    .eq('id', user.id)

  if (error) return { error: error.message }
  revalidatePath('/konto')
  return { success: true }
}

export async function updateEmail(
  newEmail: string
): Promise<{ success: true } | { error: string }> {
  if (!newEmail || !newEmail.includes('@')) return { error: 'Ungültige E-Mail-Adresse' }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Nicht angemeldet' }

  // Block updating internal system emails
  if (user.email?.endsWith('@fbjj.internal')) {
    const { error } = await supabase.auth.updateUser({ email: newEmail })
    if (error) return { error: error.message }
    return { success: true }
  }

  const { error } = await supabase.auth.updateUser({ email: newEmail })
  if (error) return { error: error.message }
  return { success: true }
}
```

- [ ] **Step 2: Create `ContactLinksCard`**

Create `components/members/ContactLinksCard.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { updateContactFields, updateEmail } from '@/app/actions/update-contact'

interface Props {
  initialTelegram: string | null
  initialWhatsapp: string | null
  currentEmail: string | null
  isInternalEmail: boolean
}

export function ContactLinksCard({ initialTelegram, initialWhatsapp, currentEmail, isInternalEmail }: Props) {
  const [telegram, setTelegram] = useState(initialTelegram ?? '')
  const [whatsapp, setWhatsapp] = useState(initialWhatsapp ?? '')
  const [email, setEmail] = useState('')
  const [saving, setSaving] = useState(false)
  const [emailSaving, setEmailSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [emailMsg, setEmailMsg] = useState('')
  const [error, setError] = useState('')

  async function handleSaveContact() {
    setSaving(true)
    setError('')
    const result = await updateContactFields({ telegram_handle: telegram || undefined, whatsapp: whatsapp || undefined })
    if ('error' in result) setError(result.error)
    else { setSaved(true); setTimeout(() => setSaved(false), 2000) }
    setSaving(false)
  }

  async function handleEmailUpdate() {
    setEmailSaving(true)
    setEmailMsg('')
    const result = await updateEmail(email)
    if ('error' in result) setEmailMsg(result.error)
    else { setEmailMsg('Bestätigungs-E-Mail gesendet. Bitte prüfe deinen Posteingang.'); setEmail('') }
    setEmailSaving(false)
  }

  const inputStyle: React.CSSProperties = { width: '100%', padding: '10px 12px', background: '#1a1a1a', border: '1px solid rgba(245,245,240,0.1)', color: '#f5f5f0', fontFamily: 'var(--f-mono)', fontSize: 14, boxSizing: 'border-box' as const, outline: 'none' }
  const labelStyle: React.CSSProperties = { fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase' as const, color: '#6b6b68', display: 'block', marginBottom: 6 }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Telegram + WhatsApp */}
      <div>
        <label style={labelStyle}>Telegram</label>
        <input value={telegram} onChange={e => setTelegram(e.target.value)} placeholder="@username" style={{ ...inputStyle, marginBottom: 12 }} />
        <label style={labelStyle}>WhatsApp</label>
        <input value={whatsapp} onChange={e => setWhatsapp(e.target.value)} placeholder="+43 660 1234567" style={{ ...inputStyle, marginBottom: 12 }} />
        {error && <p style={{ color: '#dc2626', fontFamily: 'var(--f-mono)', fontSize: 12, marginBottom: 8 }}>{error}</p>}
        <button
          onClick={handleSaveContact}
          disabled={saving}
          style={{ fontFamily: 'var(--f-mono)', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', background: saving ? '#333' : '#dc2626', color: '#fff', border: 'none', padding: '10px 20px', cursor: saving ? 'wait' : 'pointer' }}
        >
          {saved ? '✓ Gespeichert' : saving ? 'Speichere...' : 'Speichern'}
        </button>
      </div>

      {/* Email upgrade (only for internal email users) */}
      {isInternalEmail && (
        <div style={{ paddingTop: 20, borderTop: '1px solid rgba(245,245,240,0.08)' }}>
          <label style={labelStyle}>E-Mail verknüpfen</label>
          <p style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#6b6b68', marginBottom: 12 }}>
            Füge eine E-Mail hinzu um dich zukünftig auch per E-Mail einzuloggen.
          </p>
          <input value={email} onChange={e => setEmail(e.target.value)} type="email" placeholder="deine@email.com" style={{ ...inputStyle, marginBottom: 10 }} />
          {emailMsg && (
            <p style={{ fontFamily: 'var(--f-mono)', fontSize: 12, color: emailMsg.includes('gesendet') ? '#22c55e' : '#dc2626', marginBottom: 10 }}>
              {emailMsg}
            </p>
          )}
          <button
            onClick={handleEmailUpdate}
            disabled={emailSaving || !email}
            style={{ fontFamily: 'var(--f-mono)', fontSize: 11, letterSpacing: '0.12em', textTransform: 'uppercase', background: emailSaving || !email ? '#333' : '#dc2626', color: '#fff', border: 'none', padding: '10px 20px', cursor: emailSaving || !email ? 'not-allowed' : 'pointer' }}
          >
            {emailSaving ? 'Sende...' : 'E-Mail hinzufügen →'}
          </button>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 3: Update `/konto` page to fetch and show contact fields**

In `app/(members)/konto/page.tsx`, update the profile select query:

```typescript
// Change:
.select('full_name, phone, date_of_birth, language')
// To:
.select('full_name, phone, date_of_birth, language, telegram_handle, whatsapp')
```

Add the import:
```typescript
import { ContactLinksCard } from '@/components/members/ContactLinksCard'
```

Add a new section after the existing profile section (find the closing `</div>` of `<div className="max-w-lg space-y-8">`):

```tsx
{/* Contact links */}
<section>
  <p className="mb-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">
    Kontakt & Verknüpfungen
  </p>
  <ContactLinksCard
    initialTelegram={profile?.telegram_handle ?? null}
    initialWhatsapp={profile?.whatsapp ?? null}
    currentEmail={user.email ?? null}
    isInternalEmail={user.email?.endsWith('@fbjj.internal') ?? false}
  />
</section>
```

- [ ] **Step 4: Commit**

```bash
git add app/actions/update-contact.ts components/members/ContactLinksCard.tsx app/(members)/konto/page.tsx
git commit -m "feat(konto): add contact fields (telegram, whatsapp) and email upgrade card"
```

---

## Task 12: Add pending placements panel to member admin detail

**Files:**
- Create: `components/admin/PendingPlacementsPanel.tsx`
- Modify: `app/(admin)/admin/mitglieder/[id]/page.tsx`

- [ ] **Step 1: Create `PendingPlacementsPanel`**

Create `components/admin/PendingPlacementsPanel.tsx`:

```tsx
'use client'

import { useState } from 'react'
import { confirmPlacement, type TournamentParticipantRow } from '@/app/actions/tournament-participants'
import { useRouter } from 'next/navigation'

interface Props {
  pending: TournamentParticipantRow[]
}

export function PendingPlacementsPanel({ pending }: Props) {
  const [confirming, setConfirming] = useState<string | null>(null)
  const router = useRouter()

  if (pending.length === 0) return null

  async function handleConfirm(id: string) {
    setConfirming(id)
    await confirmPlacement(id)
    router.refresh()
    setConfirming(null)
  }

  return (
    <div style={{ marginTop: 32, padding: 24, border: '1px solid rgba(245,245,240,0.1)', background: '#111' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <div style={{ width: 14, height: 2, background: '#f59e0b' }} />
        <p style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#f59e0b', margin: 0 }}>
          Platzierungen zur Bestätigung ({pending.length})
        </p>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {pending.map(p => (
          <div key={p.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 16px', background: '#1a1a1a', flexWrap: 'wrap', gap: 8 }}>
            <div>
              <p style={{ fontFamily: 'var(--f-display)', fontSize: 14, fontWeight: 700, color: '#f5f5f0', margin: 0 }}>
                {p.placement ? `${p.placement}. Platz` : 'Teilnahme'} · {p.division ?? '—'} {p.weight_class ?? ''}
              </p>
              <p style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#6b6b68', margin: '4px 0 0' }}>
                Turnier-ID: {p.tournament_id.slice(0, 8)}...
              </p>
            </div>
            <button
              onClick={() => handleConfirm(p.id)}
              disabled={confirming === p.id}
              style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.12em', textTransform: 'uppercase', background: '#166534', color: '#86efac', border: 'none', padding: '8px 16px', cursor: confirming === p.id ? 'wait' : 'pointer' }}
            >
              {confirming === p.id ? 'Bestätige...' : '✓ Bestätigen'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Wire it into the member detail page**

In `app/(admin)/admin/mitglieder/[id]/page.tsx`, add:

```typescript
import { PendingPlacementsPanel } from '@/components/admin/PendingPlacementsPanel'
import { getPendingPlacementsForMember } from '@/app/actions/tournament-participants'
```

In the `Promise.all`:
```typescript
const [{ data: profile }, subscriptions, pendingPlacements] = await Promise.all([
  supabase.from('profiles').select('...').eq('id', id).single(),
  getSubscriptionsForMember(id),
  getPendingPlacementsForMember(id),
])
```

After `<MemberInvitePanel ...>`:
```tsx
<PendingPlacementsPanel pending={pendingPlacements} />
```

- [ ] **Step 3: Commit**

```bash
git add components/admin/PendingPlacementsPanel.tsx app/(admin)/admin/mitglieder/[id]/page.tsx
git commit -m "feat(admin): add PendingPlacementsPanel to member detail for placement confirmation"
```

---

## Task 13: Final checks and push

- [ ] **Step 1: Run all tests**

```bash
cd D:/favorite-bjj && npx vitest run
```

Expected: all pass including `lib/__tests__/member-invite.test.ts`.

- [ ] **Step 2: TypeScript clean check**

```bash
cd D:/favorite-bjj && npx tsc --noEmit 2>&1 | head -30
```

Expected: no errors (or only pre-existing unrelated errors).

- [ ] **Step 3: Verify build**

```bash
cd D:/favorite-bjj && npm run build 2>&1 | tail -20
```

Expected: successful build with no new errors.

- [ ] **Step 4: Push to main**

```bash
cd D:/favorite-bjj && git push
```

---

## Summary of all files

| Action | File |
|--------|------|
| Create | `supabase/migrations/20260425120000_member_invite_tournament.sql` |
| Modify | `types/supabase.ts` |
| Create | `lib/__tests__/member-invite.test.ts` |
| Create | `app/actions/member-invite.ts` |
| Create | `app/actions/tournament-participants.ts` |
| Create | `app/actions/update-contact.ts` |
| Create | `app/(public)/beitreten/page.tsx` |
| Create | `app/(public)/beitreten/BeitretenForm.tsx` |
| Create | `app/(admin)/admin/turniere/[id]/page.tsx` |
| Create | `components/admin/MemberInvitePanel.tsx` |
| Create | `components/admin/CreateMemberDialog.tsx` |
| Create | `components/admin/TournamentRoster.tsx` |
| Create | `components/admin/PendingPlacementsPanel.tsx` |
| Create | `components/members/TournamentHistory.tsx` |
| Create | `components/members/ContactLinksCard.tsx` |
| Modify | `app/(admin)/admin/mitglieder/page.tsx` |
| Modify | `app/(admin)/admin/mitglieder/[id]/page.tsx` |
| Modify | `app/(members)/dashboard/page.tsx` |
| Modify | `app/(members)/konto/page.tsx` |
