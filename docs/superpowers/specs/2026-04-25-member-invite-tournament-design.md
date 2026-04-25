# Member Invite & Tournament Participation Design

**Goal:** Allow gym owners to create member profiles (name-only) with invite code + QR login, and track tournament participation with placement confirmation.

**Architecture:** Two connected subsystems — (1) invite-based member onboarding using Supabase admin API + magic links, (2) tournament roster + placement tracking with admin/member dual-entry and coach confirmation.

**Tech Stack:** Next.js 15 App Router, Supabase (service role for admin user creation, `auth.admin.generateLink` for magic links), `qrcode` npm package for QR generation, existing profiles + tournaments tables.

---

## Part 1: Member Invite System

### Data Model

Three new columns on `profiles`:

```sql
ALTER TABLE profiles
  ADD COLUMN invite_code      text UNIQUE,
  ADD COLUMN telegram_handle  text,
  ADD COLUMN whatsapp         text;
```

`invite_code` format: `FBJJ-XXXX` (4 random uppercase alphanumeric chars). Unique. Nullable — existing email-based members have no code.

Internal email convention: `member-{profile_id}@fbjj.internal` — stored as the Supabase auth user's email, never shown to the member.

### Member Creation Flow (Admin)

1. Owner visits `/admin/mitglieder` → clicks "Neues Mitglied"
2. Form: `full_name` (required), nothing else mandatory
3. Server action `createMemberWithInvite(name)` (service role):
   - Generates `profile_id = uuid()`
   - Creates Supabase auth user: `auth.admin.createUser({ email: 'member-{id}@fbjj.internal', email_confirm: true, user_metadata: { full_name: name } })`
   - Inserts into `profiles`: `{ id: auth_user.id, full_name: name, role: 'member', invite_code: generateCode() }`
4. Admin is redirected to member detail page showing the invite card

### Invite Card (Admin)

Component `MemberInvitePanel` shown in member detail:
- QR code image (encodes `https://{domain}/beitreten?c={invite_code}`)
- Text display of the code (e.g. `FBJJ-3X7K`)
- "Code neu generieren" button → `regenerateInviteCode(profileId)` → new random code, returns updated code
- QR generated client-side using `qrcode` package (canvas → data URL)

### Member Login Flow

Route: `app/(public)/beitreten/page.tsx`

- If `?c=CODE` present in URL: auto-submits the code
- Otherwise: shows a text input "Zugangscode eingeben" + submit button
- On submit → server action `claimInviteCode(code)`:
  1. Look up `profiles` where `invite_code = code`
  2. If not found: return error "Ungültiger Code"
  3. Get internal email from Supabase admin: `auth.admin.getUserById(profile.id)`
  4. Look up current auth email: `auth.admin.getUserById(profile.id)` → `user.email` (works for both internal email and post-upgrade real email)
  5. Generate magic link: `auth.admin.generateLink({ type: 'magiclink', email: user.email })`
  5. Return the magic link action URL
- Client redirects to magic link URL → Supabase auth callback → session → redirect to `/dashboard`

The invite code is NOT consumed after use — it stays valid until the owner regenerates it. This is intentional: member can re-login from any device as long as they have the current code.

### Re-login (New Device)

Owner clicks "Code neu generieren" in admin → new code stored → old code invalid immediately → owner shows new QR/code to member.

### Contact Linking (Member, `/konto`)

Member can add real contact info in `/konto` settings:
- **E-Mail**: `supabase.auth.updateUser({ email: newEmail })` — Supabase sends confirmation email to new address; on confirm, auth user's email is updated
- **Telegram**: free-text `@handle`, stored in `profiles.telegram_handle`
- **WhatsApp**: phone number, stored in `profiles.whatsapp`

These are contact fields — not auth methods. Email upgrade replaces the internal email with the real one, enabling standard Supabase password/magic-link login going forward.

---

## Part 2: Tournament Participation

### Data Model

New table `tournament_participants`:

```sql
CREATE TABLE tournament_participants (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tournament_id       uuid NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
  profile_id          uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  weight_class        text,                        -- e.g. "-70kg"
  division            text,                        -- e.g. "Adult Blue Belt"
  placement           int,                         -- 1, 2, 3 or null = no podium
  placement_source    text CHECK (placement_source IN ('admin', 'member')),
  placement_confirmed boolean NOT NULL DEFAULT false,
  confirmed_by        uuid REFERENCES profiles(id),
  confirmed_at        timestamptz,
  notes               text,
  registered_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE(tournament_id, profile_id)
);
```

RLS: anon = no access; authenticated member = SELECT own rows + INSERT/UPDATE own placement (when `placement_source = 'member'`); coach/owner = full access.

### Admin: Tournament Roster

In `/admin/turniere/[id]` — new "Teilnehmer" tab:

- Member picker: searchable dropdown, shows name + current belt rank
- Add member → row in table with: Name, Division (text input), Gewicht (text input), Platzierung (number 1–3 or empty), Bestätigt (checkbox)
- Admin-entered placements are auto-confirmed (`placement_confirmed = true`, `placement_source = 'admin'`)
- "Teilnehmer entfernen" removes the row

Component: `TournamentRoster`

### Member: Tournament Self-Entry

In member dashboard (`/dashboard`) — new "Meine Turniere" section:

- Lists all tournaments where `profile_id = me`, sorted by date desc
- For each entry: tournament name, date, division, weight class, placement (if confirmed)
- "Platzierung eintragen" button (visible when `placement` is null):
  - Opens inline form: Division, Gewichtsklasse, Platz (1/2/3/kein Podest)
  - Submit → `submitMemberPlacement(participantId, data)` → sets `placement_source = 'member'`, `placement_confirmed = false`
  - Shows "Wartet auf Bestätigung" badge

Component: `TournamentHistory`

### Coach Confirmation

In `/admin/mitglieder/[id]` — member detail page shows pending placements with "Bestätigen" button:
- Sets `placement_confirmed = true`, `confirmed_by = coach.id`, `confirmed_at = now()`

Also: admin tournament roster shows unconfirmed member entries highlighted.

### Dashboard Statistics

In `/dashboard` — "Turnier-Statistiken" card (only confirmed placements count):

| Stat | Calculation |
|------|-------------|
| Turniere gesamt | COUNT all participant rows |
| Podestplätze | COUNT where placement IN (1,2,3) AND confirmed |
| Goldmedaillen | COUNT where placement = 1 AND confirmed |
| Letzte Teilnahme | MAX registered_at |

---

## Files

### New Files

| File | Purpose |
|------|---------|
| `app/actions/member-invite.ts` | `createMemberWithInvite`, `regenerateInviteCode`, `claimInviteCode` |
| `app/actions/tournament-participants.ts` | `addParticipant`, `updateParticipant`, `removeParticipant`, `submitMemberPlacement`, `confirmPlacement` |
| `app/(public)/beitreten/page.tsx` | Code entry page + QR redirect |
| `components/admin/MemberInvitePanel.tsx` | QR code display + regenerate |
| `components/admin/TournamentRoster.tsx` | Member picker + placement table for admin |
| `components/members/TournamentHistory.tsx` | Member's tournament list + self-entry form |
| `supabase/migrations/YYYYMMDD_member_invite_tournament.sql` | DB migration |

### Modified Files

| File | Change |
|------|--------|
| `app/(admin)/admin/mitglieder/page.tsx` | "Neues Mitglied" button → invite flow |
| `app/(admin)/admin/mitglieder/[id]/page.tsx` | Show MemberInvitePanel + pending placements |
| `app/(admin)/admin/turniere/[id]/page.tsx` | Add TournamentRoster tab |
| `app/(members)/dashboard/page.tsx` | Add TournamentHistory + stats card |
| `app/(members)/konto/page.tsx` | Add telegram/whatsapp fields + email upgrade |
| `types/supabase.ts` | Add tournament_participants, profiles new columns |

---

## Error Handling

- Invalid invite code: show "Ungültiger Code" on `/beitreten`, no further info (security)
- Duplicate participant: `UNIQUE(tournament_id, profile_id)` constraint → show "Bereits eingetragen"
- Email update: Supabase sends confirmation — member sees "Bestätigungs-E-Mail gesendet"
- Placement self-entry: member cannot confirm own placement (coach only)
