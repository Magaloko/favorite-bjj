# Multi-Tenancy Foundation — Design Spec

**Status**: Draft
**Date**: 2026-04-26
**Phase**: 1 of 5 (see "Roadmap" at bottom)

---

## Goal

Transform `favorite-bjj` from a single-gym app into a multi-tenant platform where every gym lives at its own subdomain (`<gym-slug>.favbjj.at`) with isolated data, branding, and members. Existing Favorite BJJ data and apex domain stay untouched.

This phase delivers **the infrastructure only**. No public gym signup, no Stripe, no member-facing gym discovery. Those come in later phases.

## Non-Goals (deferred to later phases)

- Gym self-signup / onboarding wizard (Phase 2)
- Public gym directory / discovery (Phase 3)
- Stripe billing & paid-plan feature gating (Phase 4)
- Platform super-admin UI (Phase 5)
- Multi-gym membership for one user (Phase 3)
- Custom domains per gym (Phase 4)

---

## Architecture Overview

### Tenant Identification

| Domain | Routes to |
|--------|-----------|
| `favbjj.at` (apex) | Favorite BJJ gym (preserves SEO) |
| `www.favbjj.at` | Redirect to apex |
| `<slug>.favbjj.at` | Tenant `<slug>` (e.g., `gracie.favbjj.at`) |
| `app.favbjj.at` | Reserved for platform admin (Phase 5) |
| `api.favbjj.at` | Reserved |

**Slug rules**: `[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])?`, reserved list: `app`, `admin`, `api`, `www`, `mail`, `ftp`, `blog`, `static`, `assets`, `discover`, `help`, `support`, `docs`, `status`, `cdn`, `_*`.

### Tenant Resolution

A `middleware.ts` at the project root parses the host from the request, looks up the gym by slug or apex match, and writes the resolved gym onto a request header (`x-gym-id`, `x-gym-slug`). Server Components read this via a `getGymContext()` helper that the existing `gym.config.ts` consumers migrate to.

For the apex (`favbjj.at`), the middleware resolves to the Favorite BJJ tenant by a fixed `apex_gym_id` setting in a new `platform_settings` table.

### Data Isolation

Single Supabase database. Every domain table gains a `gym_id UUID NOT NULL` column with a foreign key to a new `gyms` table. RLS policies are rewritten so:

- **Read**: only rows where `gym_id = current_user_gym_id()`
- **Write**: only into rows where `gym_id = current_user_gym_id()`
- **Storage**: bucket paths prefixed with `<gym_id>/` and RLS policies enforce path matches

A SQL helper `auth.gym_id()` returns the JWT-embedded gym id of the current user.

---

## Database Schema Changes

### New Tables

```sql
-- The tenant root
CREATE TABLE gyms (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug         TEXT UNIQUE NOT NULL CHECK (slug ~ '^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])?$'),
  name         TEXT NOT NULL,
  sport        TEXT NOT NULL DEFAULT 'bjj',
  status       TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','deleted')),
  plan         TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free','pro')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_by   UUID REFERENCES auth.users(id)
);

CREATE INDEX gyms_slug_idx ON gyms (slug) WHERE status = 'active';

-- Reserved-slug guard (data, not just regex)
CREATE TABLE reserved_slugs (
  slug TEXT PRIMARY KEY
);
INSERT INTO reserved_slugs (slug) VALUES
  ('app'),('admin'),('api'),('www'),('mail'),('ftp'),('blog'),
  ('static'),('assets'),('discover'),('help'),('support'),('docs'),
  ('status'),('cdn');

-- Platform-wide settings (apex gym, feature flags, etc.)
CREATE TABLE platform_settings (
  id            INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  apex_gym_id   UUID REFERENCES gyms(id),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
```

### Existing Tables: `gym_id` Column

Add `gym_id UUID NOT NULL REFERENCES gyms(id)` to every domain table that holds gym-scoped data:

```
profiles, bookings, class_types, sessions, schedule_overrides,
blog_posts, hero_slides, coach_profiles, coach_notes, training_logs,
training_reports, curriculum, curriculum_sessions, quizzes, quiz_tasks,
groups, group_members, sparring_ratings, audit_log, broadcasts,
discount_codes, leads, push_subscriptions, notification_settings,
notifications, pricing_plans, competitions, tournaments, tournament_entries,
member_invites, gear, session_notes, badges, badge_assignments,
nav_pages, site_theme, gym_directions, timers, gym_settings,
contract_settings, instagram_posts
```

(See migration sequence below — we don't do this in one giant ALTER. We do it table-by-table.)

The existing `gym_settings` table changes from a single-row `id=1` pattern to `gym_id UUID PRIMARY KEY REFERENCES gyms(id)` — one row per gym, no more `id=1`.

### `profiles` Special Case

`profiles.gym_id` defines which gym a user belongs to. Set on signup. In Phase 1 a user belongs to exactly one gym (Phase 3 expands this to multi-gym via a separate `memberships` join table).

### JWT Claims

A Supabase Auth Hook (Postgres function on the `before_user_created`/login flow) embeds `gym_id` and `role` from `profiles` into the JWT app metadata, so RLS policies can read it via `auth.jwt() -> 'app_metadata' -> 'gym_id'`.

```sql
CREATE OR REPLACE FUNCTION auth.gym_id() RETURNS UUID AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'gym_id')::uuid,
    (SELECT gym_id FROM profiles WHERE id = auth.uid())
  )
$$ LANGUAGE SQL STABLE;
```

### RLS Policy Pattern

Every gym-scoped table gets a policy of this shape (replacing existing per-table policies):

```sql
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

CREATE POLICY bookings_tenant_select ON bookings
  FOR SELECT USING (gym_id = auth.gym_id());

CREATE POLICY bookings_tenant_write ON bookings
  FOR ALL USING (gym_id = auth.gym_id())
  WITH CHECK (gym_id = auth.gym_id());
```

Existing role-based clauses (admin/coach/member) AND with the tenant clause — the tenant clause is the outer constraint, role still controls what within the tenant they can do.

### Storage Bucket Layout

Buckets: `gym-assets` (public), `gym-private` (private). Path convention:

```
<bucket>/<gym_id>/<rest-of-path>
```

Storage RLS:

```sql
CREATE POLICY gym_assets_tenant ON storage.objects
  FOR ALL TO authenticated
  USING (bucket_id IN ('gym-assets','gym-private')
         AND (storage.foldername(name))[1] = auth.gym_id()::text);
```

---

## Code Changes

### 1. `gym.config.ts` → `gymContext`

The static `gym.config.ts` (one hardcoded object) is replaced by a per-request resolver. Build a typed `GymContext` and wire it through Server Components.

```ts
// lib/gym-context.ts
import { headers } from 'next/headers'
import { createClient } from '@/lib/supabase/server'

export interface GymContext {
  id: string
  slug: string
  name: string
  sport: string
  plan: 'free' | 'pro'
  settings: GymSettings   // existing type, now per-gym
  theme: SiteTheme
  config: GymConfig       // logo, logoIcon, social, features — all from DB
}

export async function getGymContext(): Promise<GymContext> {
  const h = await headers()
  const gymId = h.get('x-gym-id')
  if (!gymId) throw new Error('No gym context — middleware did not resolve a tenant')
  // ...load gym + settings + theme in one query
}
```

Replace every `import gymConfig from '@/gym.config'` (currently used in 30+ files) with `const ctx = await getGymContext()` and `ctx.config.*`.

### 2. Middleware

```ts
// middleware.ts
import { NextResponse, type NextRequest } from 'next/server'
import { resolveTenant } from '@/lib/tenant-resolver'

export async function middleware(req: NextRequest) {
  const host = req.headers.get('host') ?? ''
  const tenant = await resolveTenant(host)
  if (!tenant) return new NextResponse('Gym not found', { status: 404 })

  const res = NextResponse.next()
  res.headers.set('x-gym-id', tenant.id)
  res.headers.set('x-gym-slug', tenant.slug)
  return res
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/health).*)'],
}
```

`resolveTenant()` parses the host:
- `<slug>.favbjj.at` → look up `gyms` by slug
- `favbjj.at` / `www.favbjj.at` → return `platform_settings.apex_gym_id`
- localhost / preview deploys → support a `?gym=<slug>` query param fallback for dev

Cache the slug→gym lookup in a short-lived in-memory map (60s TTL) — middleware runs on every request and we don't want a DB hit per asset.

### 3. Auth Flow

- **Signup**: `signUp()` requires `gym_id` parameter. Set into `app_metadata` so JWT carries it.
- **Login**: unchanged — JWT already has the claim.
- **Existing Favorite BJJ users**: backfill all `profiles.gym_id = <favbjj-uuid>` and trigger a re-issue of JWTs (forced re-login on next visit, or rotate via Supabase).

### 4. Server Action Pattern

Every server action that reads/writes data already uses `createClient()` (Supabase server client). With RLS enforcing `gym_id`, server actions don't need explicit gym filtering for reads. For writes that don't naturally include `gym_id`, derive it from `getGymContext()` server-side. Never trust a `gym_id` from the client.

### 5. Storage Uploads

Update every upload helper (logo, hero slides, blog images, contract PDFs, class type images) to prefix the path with the resolved `gym_id`.

---

## Migration Strategy

The app must keep working at every step. We do this in **6 sequenced migrations**, each one shippable on its own.

### Migration 1: Foundation Tables

- Create `gyms`, `reserved_slugs`, `platform_settings`
- Insert Favorite BJJ row: `INSERT INTO gyms (slug, name, ...) VALUES ('favbjj', 'Favorite BJJ', ...) RETURNING id`
- Set `platform_settings.apex_gym_id = <favbjj-uuid>`
- Create `auth.gym_id()` function (still falls back to `profiles.gym_id`)

### Migration 2: Profiles + JWT

- Add `profiles.gym_id UUID` (nullable initially)
- Backfill: `UPDATE profiles SET gym_id = <favbjj-uuid>`
- Make `gym_id NOT NULL`
- Add Supabase auth hook to embed `gym_id` in JWT
- Do NOT force logout. The `auth.gym_id()` fallback to `profiles.gym_id` covers existing sessions. New JWTs (next login or token refresh) carry the claim natively. Within a few hours of normal usage everyone has rotated.

### Migration 3: Domain Tables — Add Column

For each gym-scoped table: `ALTER TABLE x ADD COLUMN gym_id UUID;` (nullable). Backfill all rows to Favorite BJJ. Tighten to `NOT NULL`. Add index `(gym_id)`.

This is mechanical, batched. Group by feature area (bookings cluster, blog cluster, training cluster, etc.) — one PR per cluster.

### Migration 4: Rewrite RLS

Drop existing RLS policies, recreate with `gym_id = auth.gym_id()` AS THE OUTER CLAUSE plus the existing role-based AND clauses inside.

Per cluster, before the policies are switched: a smoke-test SQL block that verifies admin/coach/member access still works for Favorite BJJ data.

### Migration 5: `gym_settings` Restructure

`gym_settings` currently is `id=1`. Convert:

```sql
ALTER TABLE gym_settings DROP CONSTRAINT gym_settings_pkey;
ALTER TABLE gym_settings ADD COLUMN gym_id UUID REFERENCES gyms(id);
UPDATE gym_settings SET gym_id = (SELECT id FROM gyms WHERE slug='favbjj');
ALTER TABLE gym_settings ALTER COLUMN gym_id SET NOT NULL;
ALTER TABLE gym_settings ADD PRIMARY KEY (gym_id);
ALTER TABLE gym_settings DROP COLUMN id;
```

Update `lib/gym-settings.ts` to query by `gym_id` from context.

### Migration 6: Middleware + `gymContext` Cutover

- Ship `middleware.ts`
- Ship `lib/gym-context.ts`
- File-by-file migration: replace `gymConfig.X` with `ctx.config.X`
- Keep `gym.config.ts` as a fallback for unmigrated files (logs a warning), then delete when grep returns 0 hits
- Smoke test: log into Favorite BJJ, verify all admin/member pages still work

---

## Backwards Compatibility During Rollout

- **Existing Favorite BJJ URL** (`favbjj.at`): unchanged. Apex resolution returns Favorite BJJ.
- **Existing user sessions**: `auth.gym_id()` fallback to `profiles.gym_id` keeps RLS working before JWTs rotate.
- **Existing data**: zero loss — every row backfilled to Favorite BJJ.
- **Public pages**: still SSR Favorite BJJ content. SEO meta tags unchanged. Schema.org JSON-LD reads from gym context, but for the apex it returns identical data.
- **Static `gym.config.ts`**: kept as a typed fallback during file-by-file migration. Removed at the end of Phase 1.

---

## Testing Strategy

### Unit / Integration

- `tenant-resolver`: parametric tests for host parsing — apex, subdomain, www, localhost dev fallback, reserved slugs, unknown slugs.
- `getGymContext`: mocked headers, asserts the right gym is returned.
- `auth.gym_id()` SQL function: pgTAP tests covering JWT-present and JWT-absent paths.
- Every existing server-action test gets a `gym_id` parameter in fixtures.

### RLS Tests

Add a `supabase/tests/rls/` suite that creates two test gyms (`alpha`, `beta`) with users in each, then asserts:
- User in `alpha` cannot SELECT `beta`'s rows in any table
- User in `alpha` cannot INSERT a row with `gym_id = beta`
- Storage paths under `beta/...` are not readable by `alpha` users

### E2E

Two Playwright scenarios:
1. **Favorite BJJ flow**: visit `favbjj.at`, sign in as existing member, view dashboard — same as today.
2. **Two-tenant isolation**: spin up a second gym fixture (`testgym`), sign in as testgym admin on `testgym.localhost:3000`, verify they cannot see Favorite BJJ data anywhere.

### Manual QA Gate

Before flipping production: a 1-week soak on a Vercel preview branch with `*.preview.favbjj.at` wildcard pointed at it, where the Favorite BJJ team uses the app normally and reports any breakage.

---

## DNS / Deployment

- Add wildcard DNS: `*.favbjj.at CNAME cname.vercel-dns.com`
- Add Vercel domain: `*.favbjj.at` and `favbjj.at`
- TLS: Vercel provisions wildcard cert automatically
- Local dev: edit `/etc/hosts` (or use `vercel dev` with a `.localhost` wildcard) — `favbjj.localhost`, `gracie.localhost` resolve to 127.0.0.1; middleware handles `*.localhost` the same way as `*.favbjj.at`

---

## File Structure (new)

```
lib/
  gym-context.ts          # getGymContext() + GymContext type
  tenant-resolver.ts      # host → gym lookup with caching
  rls/
    helpers.sql           # auth.gym_id() and shared bits

middleware.ts             # tenant resolution

supabase/migrations/
  20260427_gyms_foundation.sql
  20260427_profiles_gym_id.sql
  20260427_domain_tables_gym_id_part1.sql   # bookings cluster
  20260427_domain_tables_gym_id_part2.sql   # blog cluster
  20260427_domain_tables_gym_id_part3.sql   # training cluster
  20260427_domain_tables_gym_id_part4.sql   # admin cluster
  20260428_rls_rewrite.sql
  20260428_gym_settings_restructure.sql

supabase/tests/rls/
  alpha_vs_beta.sql

docs/superpowers/specs/
  2026-04-26-multi-tenancy-foundation-design.md   (this file)
```

---

## Open Decisions That Don't Block This Spec

- **Plan-feature matrix** (which features are free vs pro): defer to Phase 4 with Stripe.
- **Custom domain support**: Phase 4 (paid feature). Architecture already supports it via `gyms.custom_domain` column added later.
- **Multi-gym membership** (one user, multiple gyms): Phase 3.
- **Per-gym email templates / sending domain**: Phase 2 (onboarding) — they ship together.

---

## Roadmap Recap

| Phase | Spec | Depends on |
|-------|------|-----------|
| **1. Multi-Tenancy Foundation** (this spec) | Subdomain routing, `gym_id` everywhere, RLS, Favorite BJJ migrated | — |
| 2. Gym Onboarding | Signup wizard, gym creation flow, branding setup | Phase 1 |
| 3. Member Discovery + Multi-Gym | Public gym directory, member can join gyms, `memberships` table | Phase 1 |
| 4. Stripe + Plan Gating + Custom Domains | Paid plans, feature flags, BYO domain | Phase 1 |
| 5. Platform Super-Admin | Admin UI to manage all gyms, suspend, support | Phase 1 |

---

## Success Criteria (Phase 1 done = …)

1. `favbjj.at` continues to work identically to today (zero regression for Favorite BJJ).
2. A second gym manually inserted via SQL is reachable at `<slug>.favbjj.at` with isolated data.
3. RLS test suite proves no cross-tenant data leakage on any table.
4. Zero references to `gym.config.ts` remain in the codebase.
5. Middleware adds < 30 ms p95 latency over baseline.
