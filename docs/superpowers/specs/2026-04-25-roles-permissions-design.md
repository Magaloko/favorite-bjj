# Roles & Permissions — Implementation Design

**Goal:** Tighten role boundaries between Owner and Coach, add schedule approval workflow, and surface subscription management UI.

**Architecture:** Single `status` column on `class_sessions` gates public visibility; AdminNav + server-side page guards enforce Coach restrictions; existing `subscriptions` table gets a dedicated management UI.

**Tech Stack:** Next.js 15 App Router, Supabase (PostgreSQL), Server Actions, `lib/auth/roles.ts`

---

## Role Hierarchy (unchanged)

```
member < coach = trainer < owner < developer
```

| Role | Admin access |
|---|---|
| `member` | No admin panel |
| `coach` / `trainer` | Restricted: schedule (propose), check-in, notes, belt |
| `owner` | Full management |
| `developer` | Full management + /admin/developer |

---

## Section 1: Database Migration

**One migration — add `status` to `class_sessions`:**

```sql
ALTER TABLE class_sessions
  ADD COLUMN status TEXT NOT NULL DEFAULT 'approved'
  CHECK (status IN ('pending_approval', 'approved', 'rejected'));
```

- Existing sessions default to `'approved'` — no disruption, no data migration needed.
- `types/supabase.ts` must be updated to reflect the new column.

**No changes to `subscriptions` table** — already has `status: active | paused | cancelled | expired`, `payment_method`, `notes`, `start_date`, `end_date`.

---

## Section 2: Permission Layer

### 2a — `app/actions/sessions.ts` — `upsertSession`

Set `status` based on caller role:

```ts
const auth = await assertStaff()
if ('error' in auth) return { error: auth.error }

const status = (auth.role === 'owner' || auth.role === 'developer')
  ? 'approved'
  : 'pending_approval'
```

Pass `status` into the upsert payload. When an owner edits any session, it is always set to `'approved'`. When a coach edits an existing session (whether previously approved or rejected), it returns to `'pending_approval'` — the owner must re-approve.

Add a dedicated `approveSession(id: string)` and `rejectSession(id: string)` action — both `assertOwner`, update `status`, `revalidatePath('/')` on approve.

### 2b — `lib/schedule.ts` — public schedule query

Add filter so only approved sessions appear on the landing page:

```ts
.eq('status', 'approved')
```

### 2c — `components/admin/AdminNav.tsx` — Coach nav items

Coach (`coach` / `trainer`) sees only these nav items:

| Route | Label |
|---|---|
| `/admin` | Dashboard |
| `/admin/klassen` | Stundenplan (with pending badge) |
| `/admin/checkin` | Check-in |
| `/admin/guertel` | Gürtel-Promotions |

All other nav items are hidden when `!isOwnerLevel(role)` (covers both `coach` and `trainer`).

### 2d — Server-side page guards

Pages that coaches must not access — add `isOwnerLevel` guard at the top of each page component, redirecting to `/admin` if the role is insufficient:

- `/admin/mitglieder`
- `/admin/leads`
- `/admin/blog/*`
- `/admin/broadcast/*`
- `/admin/einstellungen/*`
- `/admin/gym`
- `/admin/hero`
- `/admin/turniere`
- `/admin/curriculum/*`
- `/admin/gruppen/*`
- `/admin/berichte/*`
- `/admin/audit`

Pattern:
```ts
const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
if (!isOwnerLevel(profile?.role)) redirect('/admin')
```

### 2e — Approval Queue — `/admin/klassen` (Owner)

New tab or section visible only to owner/developer within the existing `/admin/klassen` page:

- Query: `class_sessions WHERE status = 'pending_approval'` ordered by `starts_at ASC`
- Each row shows: class type name, assigned coach, date/time, ✓ Genehmigen / ✗ Ablehnen buttons
- **Approve:** calls `approveSession(id)` → `status = 'approved'`, `revalidatePath('/')` (landing page updates immediately)
- **Reject:** calls `rejectSession(id)` → `status = 'rejected'`
- Coach's view of `/admin/klassen` shows their own sessions with status labels: `Ausstehend` / `Genehmigt` / `Abgelehnt`
- Badge on nav item: count of `pending_approval` sessions (owner sees it as "needs review", coach sees it as "mine pending")

---

## Section 3: Subscription Management UI

All actions already exist (`upsertSubscription`, `deleteSubscription`) and are guarded by `assertOwner`.

### 3a — `/admin/mitglieder` — status badges

Add subscription status badge per member row. Query subscriptions in bulk alongside member list (single join). Badge colors:

| Status | Badge |
|---|---|
| `active` | green dot + "Aktiv" |
| `paused` | yellow dot + "Pausiert" |
| `cancelled` | red dot + "Gekündigt" |
| `expired` | gray dot + "Abgelaufen" |
| none | — (no badge) |

### 3b — `/admin/mitglieder/[id]` — Subscription tab

New "Abonnement" section (below member info):

**Current subscription** (if exists):
- Category (`adults` / `students` / `kids`)
- Duration in months
- Price per month
- Start date / End date
- Payment method (`SEPA` / `Bar` / `Überweisung` / `Karte`)
- Notes (free text, max 500 chars)
- Quick-action buttons based on current status:
  - `active` → [Pausieren] [Kündigen]
  - `paused` → [Reaktivieren] [Kündigen]
  - `cancelled` / `expired` → [Neues Abo anlegen]

**Subscription history** — read-only list of all past subscriptions for this member (ordered by `start_date DESC`).

**New subscription form** — triggered by button, inline form with:
- Category (select)
- Duration months (1 / 3 / 6 / 12)
- Price per month (number)
- Start date (date picker)
- Payment method (select, optional)
- Notes (textarea, optional)

On save: `upsertSubscription(data)` → `revalidatePath('/admin/mitglieder/[id]')`.

### 3c — No automatic expiry (YAGNI)

`status = 'expired'` is set manually by owner. A future cron job can automate this if needed.

---

## Files to Create

| File | Purpose |
|---|---|
| `app/actions/schedule-approval.ts` | `approveSession`, `rejectSession` server actions |
| `components/admin/ScheduleApprovalQueue.tsx` | Approval queue UI (owner only) |
| `components/admin/SubscriptionPanel.tsx` | Abo form + history for member detail |

## Files to Modify

| File | Change |
|---|---|
| `types/supabase.ts` | Add `status` to `class_sessions.Row` |
| `app/actions/sessions.ts` | Set `status` based on caller role |
| `lib/schedule.ts` | Add `.eq('status', 'approved')` filter |
| `components/admin/AdminNav.tsx` | Restrict coach nav items |
| `app/(admin)/admin/klassen/page.tsx` | Add approval queue section for owner |
| `app/(admin)/admin/mitglieder/page.tsx` | Add subscription status badges |
| `app/(admin)/admin/mitglieder/[id]/page.tsx` | **Create** — member detail page with SubscriptionPanel |
| All restricted admin pages | Add `isOwnerLevel` guard + redirect |
