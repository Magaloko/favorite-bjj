# Multi-Tenancy Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform `favorite-bjj` from a single-tenant app into a multi-tenant platform foundation, with `<slug>.favbjj.at` subdomain routing, `gym_id` on every table enforced by RLS, and Favorite BJJ migrated as the first tenant — all without breaking the live site.

**Architecture:** Single Supabase DB with `gym_id` on every domain table and RLS policies that gate access by `auth.gym_id()` (read from JWT). A Next.js middleware parses the request host, looks up the gym, and forwards `x-gym-id` to Server Components via headers. A new `getGymContext()` helper replaces the static `gym.config.ts`.

**Tech Stack:** Next.js 15 App Router, Supabase Postgres + Auth + Storage + RLS, Vitest, pgTAP, Playwright.

**Spec reference:** `docs/superpowers/specs/2026-04-26-multi-tenancy-foundation-design.md`

---

## Pre-Flight

Before starting any task:

- [ ] **Read the spec** end-to-end: `docs/superpowers/specs/2026-04-26-multi-tenancy-foundation-design.md`
- [ ] **Confirm Supabase project access**: `npx supabase status`
- [ ] **Pull latest types**: `npx supabase gen types typescript --linked > types/supabase.ts`
- [ ] **Verify all tests pass on main**: `npx vitest run` → 384 passing
- [ ] **Snapshot live data** (safety): create a Supabase manual backup via dashboard

---

## File Map

**New files**

```
middleware.ts                                         Next.js middleware: host → gym
lib/tenant-resolver.ts                                Pure host-parsing + gym lookup
lib/__tests__/tenant-resolver.test.ts
lib/gym-context.ts                                    getGymContext(): per-request gym
lib/__tests__/gym-context.test.ts
lib/rls/auth-helpers.sql                              auth.gym_id() and shared SQL helpers

supabase/migrations/20260427_01_gyms_foundation.sql
supabase/migrations/20260427_02_profiles_gym_id.sql
supabase/migrations/20260427_03_jwt_hook.sql
supabase/migrations/20260427_04_bookings_cluster_gym_id.sql
supabase/migrations/20260427_05_blog_cluster_gym_id.sql
supabase/migrations/20260427_06_training_cluster_gym_id.sql
supabase/migrations/20260427_07_admin_cluster_gym_id.sql
supabase/migrations/20260428_08_rls_rewrite_bookings.sql
supabase/migrations/20260428_09_rls_rewrite_blog.sql
supabase/migrations/20260428_10_rls_rewrite_training.sql
supabase/migrations/20260428_11_rls_rewrite_admin.sql
supabase/migrations/20260428_12_gym_settings_restructure.sql
supabase/migrations/20260428_13_storage_rls.sql

supabase/tests/rls/alpha_vs_beta.sql                  Cross-tenant isolation pgTAP suite

e2e/multi-tenant-isolation.spec.ts                    Playwright: 2-tenant data isolation
e2e/favorite-bjj-regression.spec.ts                   Playwright: existing flows still work
```

**Files modified** (in code-migration tasks; see those tasks for line-level detail)

```
app/layout.tsx                                        gymConfig → ctx.config (root metadata)
components/nav/configs/owner.ts                       gymConfig → ctx.config
components/nav/__tests__/AdminSidebar.test.tsx        update test fixture
components/public/DirectionsSection.tsx               gymConfig → ctx.config
components/public/Footer.tsx                          gymConfig → ctx.config
components/public/NavBar.tsx                          gymConfig → ctx.config
components/public/SchemaOrg.tsx                       hardcoded → ctx.config
lib/gym-settings.ts                                   id=1 → gym_id from context
gym.config.ts                                         DELETED at end of plan
```

**Files unchanged but reviewed for impact**

```
app/(public)/page.tsx                                 verify SSR with new context
app/(admin)/admin/einstellungen/page.tsx              gym_settings is now per-tenant
app/(admin)/admin/gym/page.tsx                        same
```

---

## Phase A — Foundation Tables

### Task 1: Create `gyms`, `reserved_slugs`, `platform_settings` tables

**Files:**
- Create: `supabase/migrations/20260427_01_gyms_foundation.sql`

- [ ] **Step 1: Write the migration**

```sql
-- supabase/migrations/20260427_01_gyms_foundation.sql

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

CREATE INDEX gyms_slug_active_idx ON gyms (slug) WHERE status = 'active';

CREATE TABLE reserved_slugs (
  slug TEXT PRIMARY KEY
);

INSERT INTO reserved_slugs (slug) VALUES
  ('app'),('admin'),('api'),('www'),('mail'),('ftp'),('blog'),
  ('static'),('assets'),('discover'),('help'),('support'),('docs'),
  ('status'),('cdn'),('public'),('private'),('auth'),('account');

CREATE TABLE platform_settings (
  id            INT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  apex_gym_id   UUID REFERENCES gyms(id),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

INSERT INTO platform_settings (id) VALUES (1);

-- Insert Favorite BJJ as the first tenant
INSERT INTO gyms (slug, name, sport, status, plan)
VALUES ('favbjj', 'Favorite Brazilian Jiu Jitsu', 'bjj', 'active', 'free')
RETURNING id;

-- Wire it as the apex tenant
UPDATE platform_settings
SET apex_gym_id = (SELECT id FROM gyms WHERE slug = 'favbjj'),
    updated_at  = now()
WHERE id = 1;

-- RLS for gyms table
ALTER TABLE gyms ENABLE ROW LEVEL SECURITY;
ALTER TABLE reserved_slugs ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_settings ENABLE ROW LEVEL SECURITY;

-- Public read for gyms.slug → enables tenant resolution before auth
CREATE POLICY gyms_public_read ON gyms FOR SELECT USING (status = 'active');
CREATE POLICY reserved_slugs_public_read ON reserved_slugs FOR SELECT USING (true);
CREATE POLICY platform_settings_public_read ON platform_settings FOR SELECT USING (true);
```

- [ ] **Step 2: Apply via Supabase CLI**

Run: `npx supabase db push`
Expected: `Applied migration 20260427_01_gyms_foundation`

- [ ] **Step 3: Verify**

Run via Supabase SQL editor or `psql`:

```sql
SELECT id, slug, name FROM gyms;
SELECT apex_gym_id FROM platform_settings WHERE id = 1;
SELECT count(*) FROM reserved_slugs;
```

Expected:
- One row in `gyms` with slug `favbjj`
- `apex_gym_id` matches that gym's id
- `reserved_slugs` count = 19

- [ ] **Step 4: Regenerate Supabase TypeScript types**

Run: `npx supabase gen types typescript --linked > types/supabase.ts`

Expected: file modified, contains `gyms`, `reserved_slugs`, `platform_settings` tables.

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations/20260427_01_gyms_foundation.sql types/supabase.ts
git commit -m "feat(multi-tenant): create gyms foundation tables + Favorite BJJ tenant"
```

---

### Task 2: Create `auth.gym_id()` helper function

**Files:**
- Create: `lib/rls/auth-helpers.sql`
- Create: `supabase/migrations/20260427_03_jwt_hook.sql`

(Note: numbered `_03` because Task 3 below installs the migration that depends on it; the file `lib/rls/auth-helpers.sql` is documentation/reference of what the migration installs.)

- [ ] **Step 1: Write the helper function migration**

```sql
-- supabase/migrations/20260427_03_jwt_hook.sql

-- Reads gym_id from JWT app_metadata first; falls back to profiles.gym_id
-- so existing sessions keep working until JWTs naturally rotate.
CREATE OR REPLACE FUNCTION auth.gym_id()
RETURNS UUID
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    NULLIF(auth.jwt() -> 'app_metadata' ->> 'gym_id', '')::uuid,
    (SELECT gym_id FROM public.profiles WHERE id = auth.uid())
  )
$$;

GRANT EXECUTE ON FUNCTION auth.gym_id() TO authenticated, anon;

COMMENT ON FUNCTION auth.gym_id() IS
  'Returns current user gym_id from JWT app_metadata, fallback to profiles table';
```

- [ ] **Step 2: Mirror as readable doc**

Copy the same SQL into `lib/rls/auth-helpers.sql` for engineers reading the codebase (not executed; just reference).

- [ ] **Step 3: Apply migration**

Run: `npx supabase db push`
Expected: `Applied migration 20260427_03_jwt_hook`

Note: This will fail if `profiles.gym_id` does not yet exist. We solve that ordering by making this migration's body conditional. Replace the function body with:

```sql
CREATE OR REPLACE FUNCTION auth.gym_id()
RETURNS UUID
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_gym_id UUID;
  v_has_column BOOLEAN;
BEGIN
  -- JWT path
  v_gym_id := NULLIF(auth.jwt() -> 'app_metadata' ->> 'gym_id', '')::uuid;
  IF v_gym_id IS NOT NULL THEN
    RETURN v_gym_id;
  END IF;

  -- Fallback path: only query profiles.gym_id if column exists yet
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'profiles' AND column_name = 'gym_id'
  ) INTO v_has_column;

  IF v_has_column THEN
    EXECUTE 'SELECT gym_id FROM public.profiles WHERE id = auth.uid()' INTO v_gym_id;
  END IF;

  RETURN v_gym_id;
END;
$$;
```

Re-apply if needed.

- [ ] **Step 4: Verify**

Run in SQL editor (no auth context, will return NULL):

```sql
SELECT auth.gym_id();
```

Expected: `NULL` (no JWT in raw SQL editor — that's correct).

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations/20260427_03_jwt_hook.sql lib/rls/auth-helpers.sql
git commit -m "feat(multi-tenant): add auth.gym_id() helper with JWT + fallback path"
```

---

## Phase B — Profiles + JWT

### Task 3: Add `gym_id` to `profiles` and backfill

**Files:**
- Create: `supabase/migrations/20260427_02_profiles_gym_id.sql`

- [ ] **Step 1: Write the migration**

```sql
-- supabase/migrations/20260427_02_profiles_gym_id.sql

-- Add nullable column first
ALTER TABLE profiles ADD COLUMN gym_id UUID REFERENCES gyms(id);

-- Backfill: every existing profile belongs to Favorite BJJ
UPDATE profiles
SET gym_id = (SELECT id FROM gyms WHERE slug = 'favbjj')
WHERE gym_id IS NULL;

-- Now make NOT NULL
ALTER TABLE profiles ALTER COLUMN gym_id SET NOT NULL;

CREATE INDEX profiles_gym_id_idx ON profiles (gym_id);
```

- [ ] **Step 2: Apply**

Run: `npx supabase db push`
Expected: success, no rows null.

- [ ] **Step 3: Verify**

```sql
SELECT count(*) AS total, count(*) FILTER (WHERE gym_id IS NULL) AS null_count FROM profiles;
```

Expected: `null_count = 0`, `total > 0`.

- [ ] **Step 4: Regenerate types**

Run: `npx supabase gen types typescript --linked > types/supabase.ts`

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations/20260427_02_profiles_gym_id.sql types/supabase.ts
git commit -m "feat(multi-tenant): add gym_id to profiles, backfill to Favorite BJJ"
```

---

### Task 4: Install Supabase Auth Hook to embed `gym_id` in JWT

**Files:**
- Append to: `supabase/migrations/20260427_03_jwt_hook.sql`

- [ ] **Step 1: Append the auth hook function**

```sql
-- Append to supabase/migrations/20260427_03_jwt_hook.sql

-- Custom Access Token hook: embed gym_id and role into JWT app_metadata
CREATE OR REPLACE FUNCTION public.custom_access_token_hook(event jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_gym_id UUID;
  v_role TEXT;
  v_claims jsonb;
BEGIN
  v_claims := event -> 'claims';

  SELECT gym_id, role
  INTO v_gym_id, v_role
  FROM profiles
  WHERE id = (event ->> 'user_id')::uuid;

  IF v_gym_id IS NOT NULL THEN
    v_claims := jsonb_set(
      v_claims,
      '{app_metadata}',
      COALESCE(v_claims -> 'app_metadata', '{}'::jsonb)
        || jsonb_build_object('gym_id', v_gym_id::text, 'role', v_role)
    );
  END IF;

  RETURN jsonb_build_object('claims', v_claims);
END;
$$;

GRANT EXECUTE ON FUNCTION public.custom_access_token_hook(jsonb) TO supabase_auth_admin;

REVOKE EXECUTE ON FUNCTION public.custom_access_token_hook(jsonb) FROM authenticated, anon, public;
```

- [ ] **Step 2: Apply migration**

Run: `npx supabase db push`

- [ ] **Step 3: Enable the hook in Supabase dashboard**

Open: Supabase → Authentication → Hooks → Custom Access Token → Select function `custom_access_token_hook`. Enable.

- [ ] **Step 4: Verify**

Sign out, sign back in as an existing Favorite BJJ user, then in Supabase → Authentication → Users → click that user → "Raw user metadata" or decode the JWT at jwt.io. Expect `app_metadata.gym_id` and `app_metadata.role` present.

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations/20260427_03_jwt_hook.sql
git commit -m "feat(multi-tenant): JWT auth hook embeds gym_id + role"
```

---

## Phase C — Domain Tables: Add `gym_id`

Each migration in this phase: adds `gym_id` to a cluster of tables, backfills from Favorite BJJ, sets NOT NULL, indexes. RLS untouched in this phase (next phase rewrites all of it).

### Task 5: Bookings cluster — add `gym_id`

**Files:**
- Create: `supabase/migrations/20260427_04_bookings_cluster_gym_id.sql`

- [ ] **Step 1: Write the migration**

```sql
-- supabase/migrations/20260427_04_bookings_cluster_gym_id.sql

DO $$
DECLARE
  favbjj_id UUID := (SELECT id FROM gyms WHERE slug='favbjj');
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'bookings', 'class_types', 'sessions', 'schedule_overrides',
    'leads', 'member_invites', 'pricing_plans', 'discount_codes'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    EXECUTE format('ALTER TABLE %I ADD COLUMN gym_id UUID REFERENCES gyms(id)', tbl);
    EXECUTE format('UPDATE %I SET gym_id = $1 WHERE gym_id IS NULL', tbl) USING favbjj_id;
    EXECUTE format('ALTER TABLE %I ALTER COLUMN gym_id SET NOT NULL', tbl);
    EXECUTE format('CREATE INDEX %I ON %I (gym_id)', tbl || '_gym_id_idx', tbl);
  END LOOP;
END $$;
```

- [ ] **Step 2: Apply**

Run: `npx supabase db push`

- [ ] **Step 3: Verify**

```sql
SELECT table_name, count(*) AS row_count
FROM information_schema.columns c
JOIN (
  SELECT 'bookings' AS t UNION ALL SELECT 'class_types'
  UNION ALL SELECT 'sessions' UNION ALL SELECT 'schedule_overrides'
  UNION ALL SELECT 'leads' UNION ALL SELECT 'member_invites'
  UNION ALL SELECT 'pricing_plans' UNION ALL SELECT 'discount_codes'
) tbls ON c.table_name = tbls.t
WHERE c.column_name = 'gym_id' AND c.is_nullable = 'NO'
GROUP BY table_name;
```

Expected: 8 rows, all with the column present and NOT NULL.

- [ ] **Step 4: Regenerate types**

Run: `npx supabase gen types typescript --linked > types/supabase.ts`

- [ ] **Step 5: Run app tests as smoke test**

Run: `npx vitest run`
Expected: all 384 tests still pass (RLS unchanged, columns added are nullable from app perspective via existing inserts — but those inserts do not set `gym_id`!).

**If tests fail with NOT NULL errors:** that means an INSERT in app code does not set `gym_id`. Note which test fails — those are the inserts to update in Phase E. For this task, temporarily revert `SET NOT NULL` to `DROP NOT NULL` for any failing tables, then proceed. We'll re-tighten in Phase E once code is updated.

Workaround for the column constraint:

```sql
-- If a test fails, temporarily relax:
ALTER TABLE leads ALTER COLUMN gym_id DROP NOT NULL;
-- Then add a default:
ALTER TABLE leads ALTER COLUMN gym_id SET DEFAULT (SELECT id FROM gyms WHERE slug='favbjj');
```

Tighten back to NOT NULL + drop default in Task 19 (RLS rewrite for that cluster).

- [ ] **Step 6: Commit**

```bash
git add supabase/migrations/20260427_04_bookings_cluster_gym_id.sql types/supabase.ts
git commit -m "feat(multi-tenant): bookings cluster gym_id + backfill"
```

---

### Task 6: Blog cluster — add `gym_id`

**Files:**
- Create: `supabase/migrations/20260427_05_blog_cluster_gym_id.sql`

- [ ] **Step 1: Write the migration**

```sql
-- supabase/migrations/20260427_05_blog_cluster_gym_id.sql

DO $$
DECLARE
  favbjj_id UUID := (SELECT id FROM gyms WHERE slug='favbjj');
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'blog_posts', 'hero_slides', 'instagram_posts',
    'nav_pages', 'site_theme'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    EXECUTE format('ALTER TABLE %I ADD COLUMN gym_id UUID REFERENCES gyms(id) DEFAULT %L', tbl, favbjj_id);
    EXECUTE format('UPDATE %I SET gym_id = $1 WHERE gym_id IS NULL', tbl) USING favbjj_id;
    EXECUTE format('ALTER TABLE %I ALTER COLUMN gym_id SET NOT NULL', tbl);
    EXECUTE format('CREATE INDEX %I ON %I (gym_id)', tbl || '_gym_id_idx', tbl);
  END LOOP;
END $$;
```

Note: This time we set a DEFAULT during the ALTER. That avoids breaking app inserts. We'll drop the default in Phase E.

- [ ] **Step 2: Apply**

Run: `npx supabase db push`

- [ ] **Step 3: Verify**

```sql
SELECT table_name FROM information_schema.columns
WHERE column_name = 'gym_id'
  AND table_name IN ('blog_posts','hero_slides','instagram_posts','nav_pages','site_theme')
  AND is_nullable = 'NO';
```

Expected: 5 rows.

- [ ] **Step 4: Regenerate types and run tests**

```bash
npx supabase gen types typescript --linked > types/supabase.ts
npx vitest run
```

Expected: all tests pass.

- [ ] **Step 5: Commit**

```bash
git add supabase/migrations/20260427_05_blog_cluster_gym_id.sql types/supabase.ts
git commit -m "feat(multi-tenant): blog cluster gym_id + backfill"
```

---

### Task 7: Training cluster — add `gym_id`

**Files:**
- Create: `supabase/migrations/20260427_06_training_cluster_gym_id.sql`

- [ ] **Step 1: Write the migration**

```sql
-- supabase/migrations/20260427_06_training_cluster_gym_id.sql

DO $$
DECLARE
  favbjj_id UUID := (SELECT id FROM gyms WHERE slug='favbjj');
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'training_logs', 'training_reports',
    'curriculum', 'curriculum_sessions',
    'quizzes', 'quiz_tasks',
    'coach_profiles', 'coach_notes', 'session_notes',
    'badges', 'badge_assignments',
    'sparring_ratings'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    EXECUTE format('ALTER TABLE %I ADD COLUMN gym_id UUID REFERENCES gyms(id) DEFAULT %L', tbl, favbjj_id);
    EXECUTE format('UPDATE %I SET gym_id = $1 WHERE gym_id IS NULL', tbl) USING favbjj_id;
    EXECUTE format('ALTER TABLE %I ALTER COLUMN gym_id SET NOT NULL', tbl);
    EXECUTE format('CREATE INDEX %I ON %I (gym_id)', tbl || '_gym_id_idx', tbl);
  END LOOP;
END $$;
```

- [ ] **Step 2: Apply, verify, regenerate types, run tests**

Same pattern as Task 6.

```bash
npx supabase db push
npx supabase gen types typescript --linked > types/supabase.ts
npx vitest run
```

- [ ] **Step 3: Commit**

```bash
git add supabase/migrations/20260427_06_training_cluster_gym_id.sql types/supabase.ts
git commit -m "feat(multi-tenant): training cluster gym_id + backfill"
```

---

### Task 8: Admin cluster — add `gym_id`

**Files:**
- Create: `supabase/migrations/20260427_07_admin_cluster_gym_id.sql`

- [ ] **Step 1: Write the migration**

```sql
-- supabase/migrations/20260427_07_admin_cluster_gym_id.sql

DO $$
DECLARE
  favbjj_id UUID := (SELECT id FROM gyms WHERE slug='favbjj');
  tbl TEXT;
  tables TEXT[] := ARRAY[
    'audit_log', 'broadcasts', 'notifications', 'push_subscriptions',
    'notification_settings', 'gear', 'groups', 'group_members',
    'competitions', 'tournaments', 'tournament_entries',
    'gym_directions', 'timers', 'contract_settings'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    EXECUTE format('ALTER TABLE %I ADD COLUMN gym_id UUID REFERENCES gyms(id) DEFAULT %L', tbl, favbjj_id);
    EXECUTE format('UPDATE %I SET gym_id = $1 WHERE gym_id IS NULL', tbl) USING favbjj_id;
    EXECUTE format('ALTER TABLE %I ALTER COLUMN gym_id SET NOT NULL', tbl);
    EXECUTE format('CREATE INDEX %I ON %I (gym_id)', tbl || '_gym_id_idx', tbl);
  END LOOP;
END $$;
```

- [ ] **Step 2: Apply, verify, regenerate types, run tests**

```bash
npx supabase db push
npx supabase gen types typescript --linked > types/supabase.ts
npx vitest run
```

- [ ] **Step 3: Commit**

```bash
git add supabase/migrations/20260427_07_admin_cluster_gym_id.sql types/supabase.ts
git commit -m "feat(multi-tenant): admin cluster gym_id + backfill"
```

---

### Task 9: Restructure `gym_settings` table

**Files:**
- Create: `supabase/migrations/20260428_12_gym_settings_restructure.sql`
- Modify: `lib/gym-settings.ts:1-246`

- [ ] **Step 1: Write the migration**

```sql
-- supabase/migrations/20260428_12_gym_settings_restructure.sql

-- Add gym_id, point existing row to Favorite BJJ
ALTER TABLE gym_settings ADD COLUMN gym_id UUID REFERENCES gyms(id);
UPDATE gym_settings SET gym_id = (SELECT id FROM gyms WHERE slug='favbjj') WHERE id = 1;
ALTER TABLE gym_settings ALTER COLUMN gym_id SET NOT NULL;

-- Drop old PK on id, make gym_id the new PK
ALTER TABLE gym_settings DROP CONSTRAINT gym_settings_pkey;
ALTER TABLE gym_settings DROP COLUMN id;
ALTER TABLE gym_settings ADD PRIMARY KEY (gym_id);
```

- [ ] **Step 2: Apply**

Run: `npx supabase db push`

- [ ] **Step 3: Update `lib/gym-settings.ts`**

Open `lib/gym-settings.ts`. Find every `.eq('id', 1)` and replace with `.eq('gym_id', gymId)` where `gymId` is a parameter to each function.

Pattern: a function like

```ts
export async function getGymSettings(): Promise<GymSettings> {
  const supabase = await createClient()
  const { data } = await supabase.from('gym_settings').select('*').eq('id', 1).single()
  // ...
}
```

becomes

```ts
import { getCurrentGymId } from '@/lib/gym-context'

export async function getGymSettings(gymId?: string): Promise<GymSettings> {
  const id = gymId ?? await getCurrentGymId()
  const supabase = await createClient()
  const { data } = await supabase.from('gym_settings').select('*').eq('gym_id', id).single()
  // ...
}
```

(`getCurrentGymId` will exist after Task 12.)

- [ ] **Step 4: Run tests**

Run: `npx vitest run lib/__tests__/gym-settings.test.ts`
Expected: passes (since `getCurrentGymId()` returns Favorite BJJ in test fixtures — set up in Task 12).

If tests fail because `getCurrentGymId` doesn't exist yet, leave this task half-finished and come back after Task 12. Or hard-code `(SELECT id FROM gyms WHERE slug='favbjj')` as a temporary fallback.

- [ ] **Step 5: Regenerate types and commit**

```bash
npx supabase gen types typescript --linked > types/supabase.ts
git add supabase/migrations/20260428_12_gym_settings_restructure.sql lib/gym-settings.ts types/supabase.ts
git commit -m "feat(multi-tenant): gym_settings keyed by gym_id"
```

---

## Phase D — Tenant Resolution + Context

### Task 10: Build `tenant-resolver.ts` (pure host parsing)

**Files:**
- Create: `lib/tenant-resolver.ts`
- Create: `lib/__tests__/tenant-resolver.test.ts`

- [ ] **Step 1: Write the failing tests**

```ts
// lib/__tests__/tenant-resolver.test.ts
import { describe, it, expect } from 'vitest'
import { parseHost } from '@/lib/tenant-resolver'

describe('parseHost', () => {
  it('parses apex domain to apex marker', () => {
    expect(parseHost('favbjj.at')).toEqual({ kind: 'apex' })
  })

  it('treats www as apex', () => {
    expect(parseHost('www.favbjj.at')).toEqual({ kind: 'apex' })
  })

  it('parses subdomain to slug', () => {
    expect(parseHost('gracie.favbjj.at')).toEqual({ kind: 'slug', slug: 'gracie' })
  })

  it('parses multi-part domains correctly', () => {
    expect(parseHost('test-gym-1.favbjj.at')).toEqual({ kind: 'slug', slug: 'test-gym-1' })
  })

  it('rejects reserved subdomains', () => {
    expect(parseHost('app.favbjj.at')).toEqual({ kind: 'reserved', name: 'app' })
    expect(parseHost('api.favbjj.at')).toEqual({ kind: 'reserved', name: 'api' })
  })

  it('strips port from host', () => {
    expect(parseHost('favbjj.at:3000')).toEqual({ kind: 'apex' })
    expect(parseHost('gracie.favbjj.at:3000')).toEqual({ kind: 'slug', slug: 'gracie' })
  })

  it('handles localhost dev (apex)', () => {
    expect(parseHost('localhost:3000')).toEqual({ kind: 'apex' })
  })

  it('handles localhost dev (subdomain)', () => {
    expect(parseHost('gracie.localhost:3000')).toEqual({ kind: 'slug', slug: 'gracie' })
  })

  it('handles vercel preview deploys as apex', () => {
    expect(parseHost('favorite-bjj-git-feature-magaloko.vercel.app')).toEqual({ kind: 'apex' })
  })

  it('returns invalid for empty host', () => {
    expect(parseHost('')).toEqual({ kind: 'invalid' })
  })
})
```

- [ ] **Step 2: Run, verify failing**

Run: `npx vitest run lib/__tests__/tenant-resolver.test.ts`
Expected: all 10 fail with `Cannot find module '@/lib/tenant-resolver'`.

- [ ] **Step 3: Implement `tenant-resolver.ts`**

```ts
// lib/tenant-resolver.ts
import { createClient } from '@/lib/supabase/server'

export type ParsedHost =
  | { kind: 'apex' }
  | { kind: 'slug'; slug: string }
  | { kind: 'reserved'; name: string }
  | { kind: 'invalid' }

const ROOT_DOMAINS = ['favbjj.at', 'localhost'] as const
const RESERVED = new Set([
  'app', 'admin', 'api', 'www', 'mail', 'ftp', 'blog',
  'static', 'assets', 'discover', 'help', 'support', 'docs',
  'status', 'cdn', 'public', 'private', 'auth', 'account',
])
const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{1,30}[a-z0-9])?$/

export function parseHost(rawHost: string): ParsedHost {
  if (!rawHost) return { kind: 'invalid' }

  // Strip port
  const host = rawHost.split(':')[0].toLowerCase()

  // Vercel preview deploys (e.g. *.vercel.app) → treat as apex
  if (host.endsWith('.vercel.app')) return { kind: 'apex' }

  // Find matching root domain
  for (const root of ROOT_DOMAINS) {
    if (host === root) return { kind: 'apex' }
    if (host === `www.${root}`) return { kind: 'apex' }
    if (host.endsWith(`.${root}`)) {
      const slug = host.slice(0, host.length - root.length - 1)
      if (slug === 'www') return { kind: 'apex' }
      if (RESERVED.has(slug)) return { kind: 'reserved', name: slug }
      if (!SLUG_RE.test(slug)) return { kind: 'invalid' }
      return { kind: 'slug', slug }
    }
  }

  // Unknown root domain — treat as apex (safe default)
  return { kind: 'apex' }
}

export interface ResolvedTenant {
  id: string
  slug: string
  name: string
  status: 'active' | 'suspended' | 'deleted'
}

// 60-second cache to avoid hitting DB per asset request
const slugCache = new Map<string, { tenant: ResolvedTenant; expiresAt: number }>()
const CACHE_TTL_MS = 60_000

async function resolveBySlug(slug: string): Promise<ResolvedTenant | null> {
  const cached = slugCache.get(slug)
  if (cached && cached.expiresAt > Date.now()) return cached.tenant

  const supabase = await createClient()
  const { data } = await supabase
    .from('gyms')
    .select('id, slug, name, status')
    .eq('slug', slug)
    .eq('status', 'active')
    .single()

  if (!data) return null
  const tenant = data as ResolvedTenant
  slugCache.set(slug, { tenant, expiresAt: Date.now() + CACHE_TTL_MS })
  return tenant
}

async function resolveApex(): Promise<ResolvedTenant | null> {
  const cached = slugCache.get('__apex__')
  if (cached && cached.expiresAt > Date.now()) return cached.tenant

  const supabase = await createClient()
  const { data: settings } = await supabase
    .from('platform_settings')
    .select('apex_gym_id')
    .eq('id', 1)
    .single()

  if (!settings?.apex_gym_id) return null

  const { data: gym } = await supabase
    .from('gyms')
    .select('id, slug, name, status')
    .eq('id', settings.apex_gym_id)
    .single()

  if (!gym) return null
  const tenant = gym as ResolvedTenant
  slugCache.set('__apex__', { tenant, expiresAt: Date.now() + CACHE_TTL_MS })
  return tenant
}

export async function resolveTenant(host: string): Promise<ResolvedTenant | null> {
  const parsed = parseHost(host)
  if (parsed.kind === 'apex') return resolveApex()
  if (parsed.kind === 'slug') return resolveBySlug(parsed.slug)
  return null
}
```

- [ ] **Step 4: Run, verify passing**

Run: `npx vitest run lib/__tests__/tenant-resolver.test.ts`
Expected: 10 pass.

- [ ] **Step 5: Commit**

```bash
git add lib/tenant-resolver.ts lib/__tests__/tenant-resolver.test.ts
git commit -m "feat(multi-tenant): tenant-resolver with host parsing + cache"
```

---

### Task 11: Build Next.js middleware

**Files:**
- Create: `middleware.ts`

- [ ] **Step 1: Write the middleware**

```ts
// middleware.ts
import { NextResponse, type NextRequest } from 'next/server'
import { resolveTenant } from '@/lib/tenant-resolver'

export async function middleware(req: NextRequest) {
  const host = req.headers.get('host') ?? ''
  const tenant = await resolveTenant(host)

  if (!tenant) {
    // Unknown gym — show generic 404 page (later: gym-not-found landing)
    return new NextResponse('Gym not found', { status: 404 })
  }

  const res = NextResponse.next()
  res.headers.set('x-gym-id', tenant.id)
  res.headers.set('x-gym-slug', tenant.slug)
  res.headers.set('x-gym-name', tenant.name)
  return res
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/health|.*\\.(?:svg|png|jpg|jpeg|webp|ico|css|js)$).*)'],
}
```

- [ ] **Step 2: Test it locally**

Run: `npm run dev`
Open: `http://localhost:3000` (resolves to apex → Favorite BJJ)
Expected: existing landing page renders, no 404.

Open: `http://gracie.localhost:3000`
Expected: 404 "Gym not found" (Gracie tenant doesn't exist yet — correct).

- [ ] **Step 3: Manually create a test gym to verify subdomain works**

In Supabase SQL editor:

```sql
INSERT INTO gyms (slug, name, sport) VALUES ('testgym', 'Test Gym', 'bjj');
```

Open: `http://testgym.localhost:3000`
Expected: existing landing page renders (still using `gym.config.ts` for branding — context not yet wired).

Cleanup: `DELETE FROM gyms WHERE slug='testgym';`

- [ ] **Step 4: Commit**

```bash
git add middleware.ts
git commit -m "feat(multi-tenant): middleware resolves host to gym tenant"
```

---

### Task 12: Build `getGymContext()` helper

**Files:**
- Create: `lib/gym-context.ts`
- Create: `lib/__tests__/gym-context.test.ts`

- [ ] **Step 1: Write the failing tests**

```ts
// lib/__tests__/gym-context.test.ts
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { headers } from 'next/headers'
import { getGymContext, getCurrentGymId } from '@/lib/gym-context'

vi.mock('next/headers', () => ({
  headers: vi.fn(),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(async () => ({
    from: vi.fn((table: string) => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn(async () => {
            if (table === 'gyms') return { data: { id: 'g1', slug: 'favbjj', name: 'Favorite BJJ', sport: 'bjj', plan: 'free', status: 'active' } }
            if (table === 'gym_settings') return { data: { gym_id: 'g1', name: 'Favorite BJJ', /* ... */ } }
            if (table === 'site_theme') return { data: { gym_id: 'g1', /* ... */ } }
            return { data: null }
          }),
        })),
      })),
    })),
  })),
}))

describe('getGymContext', () => {
  beforeEach(() => vi.clearAllMocks())

  it('throws if x-gym-id header is absent', async () => {
    vi.mocked(headers).mockResolvedValue({ get: () => null } as any)
    await expect(getGymContext()).rejects.toThrow('No gym context')
  })

  it('returns context for valid gym_id header', async () => {
    vi.mocked(headers).mockResolvedValue({ get: (k: string) => (k === 'x-gym-id' ? 'g1' : null) } as any)
    const ctx = await getGymContext()
    expect(ctx.id).toBe('g1')
    expect(ctx.slug).toBe('favbjj')
  })
})

describe('getCurrentGymId', () => {
  it('returns the resolved gym id', async () => {
    vi.mocked(headers).mockResolvedValue({ get: (k: string) => (k === 'x-gym-id' ? 'g1' : null) } as any)
    expect(await getCurrentGymId()).toBe('g1')
  })
})
```

- [ ] **Step 2: Run, verify failing**

Run: `npx vitest run lib/__tests__/gym-context.test.ts`
Expected: fails with `Cannot find module '@/lib/gym-context'`.

- [ ] **Step 3: Implement `gym-context.ts`**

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
  status: 'active' | 'suspended' | 'deleted'
  config: {
    /** Path or URL to the small SVG/PNG icon used in nav */
    logoIcon: string
    /** Path or URL to the full logo (used in footer, etc.) */
    logo: string
    primaryColor: string
    secondaryColor: string
    instagram: string | null
    facebook: string | null
    whatsapp: string | null
  }
}

export async function getCurrentGymId(): Promise<string> {
  const h = await headers()
  const id = h.get('x-gym-id')
  if (!id) throw new Error('No gym context — middleware did not resolve a tenant')
  return id
}

export async function getGymContext(): Promise<GymContext> {
  const id = await getCurrentGymId()
  const supabase = await createClient()

  const { data: gym } = await supabase
    .from('gyms')
    .select('id, slug, name, sport, plan, status')
    .eq('id', id)
    .single()

  if (!gym) throw new Error(`Gym not found: ${id}`)

  // Pull settings + theme in parallel
  const [{ data: settings }, { data: theme }] = await Promise.all([
    supabase.from('gym_settings').select('*').eq('gym_id', id).single(),
    supabase.from('site_theme').select('*').eq('gym_id', id).single(),
  ])

  return {
    id: gym.id as string,
    slug: gym.slug as string,
    name: gym.name as string,
    sport: gym.sport as string,
    plan: (gym.plan as 'free' | 'pro') ?? 'free',
    status: (gym.status as 'active' | 'suspended' | 'deleted') ?? 'active',
    config: {
      logoIcon: (settings as { logo_icon?: string } | null)?.logo_icon ?? '/logo-icon.svg',
      logo: (settings as { logo?: string } | null)?.logo ?? '/logo.jpg',
      primaryColor: (theme as { primary?: string } | null)?.primary ?? '#E8000F',
      secondaryColor: (theme as { secondary?: string } | null)?.secondary ?? '#000000',
      instagram: (settings as { instagram_url?: string | null } | null)?.instagram_url ?? null,
      facebook: (settings as { facebook_url?: string | null } | null)?.facebook_url ?? null,
      whatsapp: (settings as { whatsapp_url?: string | null } | null)?.whatsapp_url ?? null,
    },
  }
}
```

Note: `gym_settings` may not yet have `logo`, `logo_icon`, `instagram_url`, etc. — those columns will need to be added. Check current schema. If missing, add a follow-up migration:

```sql
-- Append to supabase/migrations/20260428_12_gym_settings_restructure.sql (or new file)
ALTER TABLE gym_settings
  ADD COLUMN IF NOT EXISTS logo TEXT DEFAULT '/logo.jpg',
  ADD COLUMN IF NOT EXISTS logo_icon TEXT DEFAULT '/logo-icon.svg',
  ADD COLUMN IF NOT EXISTS instagram_url TEXT,
  ADD COLUMN IF NOT EXISTS facebook_url TEXT,
  ADD COLUMN IF NOT EXISTS whatsapp_url TEXT;
```

- [ ] **Step 4: Run, verify passing**

Run: `npx vitest run lib/__tests__/gym-context.test.ts`
Expected: 3 pass.

- [ ] **Step 5: Commit**

```bash
git add lib/gym-context.ts lib/__tests__/gym-context.test.ts
git commit -m "feat(multi-tenant): getGymContext() resolver + getCurrentGymId helper"
```

---

## Phase E — Code Migration: `gymConfig` → `getGymContext()`

### Task 13: Migrate `app/layout.tsx`

**Files:**
- Modify: `app/layout.tsx:1-110`

- [ ] **Step 1: Read current state**

Open `app/layout.tsx`. Locate every `gymConfig.X` reference.

Current uses (line numbers from current file):
- L41: `${gymConfig.name}` in title default
- L42: `${gymConfig.name}` in title template
- L44: `gymConfig.tagline`
- L45: `gymConfig.name` in keywords
- L50: `'Favorite BJJ'` in appleWebApp.title (hardcoded — fix while here)
- L54: `gymConfig.name` in og.siteName
- L55: `gymConfig.defaultLanguage` in og.locale
- L62: `gymConfig.name` in og.images.alt
- L83: `gymConfig.defaultLanguage` in html lang

- [ ] **Step 2: Convert `metadata` to `generateMetadata` (it must read context)**

Replace static `export const metadata` with:

```ts
import { getGymContext } from '@/lib/gym-context'

export async function generateMetadata(): Promise<Metadata> {
  const ctx = await getGymContext()
  return {
    metadataBase: new URL('https://favbjj.at'),
    title: {
      default: `${ctx.name} — Brazilian Jiu-Jitsu in Wien`,
      template: `%s | ${ctx.name}`,
    },
    description: 'Brazilian Jiu-Jitsu Academy', // tagline now lives in gym_settings
    keywords: ['BJJ Wien', 'Brazilian Jiu-Jitsu', ctx.name, 'Grappling Wien'],
    manifest: '/manifest.webmanifest',
    appleWebApp: {
      capable: true,
      statusBarStyle: 'black-translucent',
      title: ctx.name,
    },
    openGraph: {
      siteName: ctx.name,
      locale: 'de_AT',
      type: 'website',
      images: [{ url: '/api/og', width: 1200, height: 630, alt: ctx.name }],
    },
  }
}
```

- [ ] **Step 3: Update `RootLayout` to read context for `lang` attribute**

Inside `RootLayout`:

```ts
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const theme = await getSiteTheme()
  const ctx = await getGymContext()
  const dark = isDarkTheme(theme)
  return (
    <html lang="de" style={{ colorScheme: dark ? 'dark' : 'light' }}>
      {/* ...rest unchanged */}
    </html>
  )
}
```

(Remove the `gymConfig` import.)

- [ ] **Step 4: Build + run tests**

Run: `npm run build`
Expected: build succeeds.

Run: `npx vitest run`
Expected: 384+ pass.

- [ ] **Step 5: Commit**

```bash
git add app/layout.tsx
git commit -m "refactor(multi-tenant): app/layout.tsx reads from getGymContext()"
```

---

### Task 14: Migrate `components/public/NavBar.tsx`

**Files:**
- Modify: `components/public/NavBar.tsx`

- [ ] **Step 1: Convert NavBar to async server component or accept `ctx` prop**

NavBar is a client component (uses state for drawer). Pass `ctx` as a prop from the parent layout (which is server) instead of importing `gymConfig`.

Find the Server Component wrapper for NavBar. If NavBar is rendered directly from `(public)/layout.tsx`, modify that layout to pass `ctx`.

```tsx
// components/public/NavBar.tsx
import type { GymContext } from '@/lib/gym-context'

export interface NavBarProps {
  ctx: GymContext
}

export function NavBar({ ctx }: NavBarProps) {
  // replace: gymConfig.logoIcon → ctx.config.logoIcon
  // replace: gymConfig.name → ctx.name
  // ...
}
```

- [ ] **Step 2: Update parent layout to pass `ctx`**

Open `app/(public)/layout.tsx` (or wherever `<NavBar />` is rendered). Pass `ctx`:

```tsx
import { getGymContext } from '@/lib/gym-context'

export default async function PublicLayout({ children }) {
  const ctx = await getGymContext()
  return <>
    <NavBar ctx={ctx} />
    {children}
    <Footer ctx={ctx} />
  </>
}
```

- [ ] **Step 3: Update test**

Open `components/nav/__tests__/AdminSidebar.test.tsx`. Update fixture:

```tsx
const mockCtx = {
  id: 'g1', slug: 'favbjj', name: 'Favorite BJJ', sport: 'bjj',
  plan: 'free' as const, status: 'active' as const,
  config: { logoIcon: '/logo-icon.svg', logo: '/logo.jpg', primaryColor: '#E8000F', secondaryColor: '#000', instagram: null, facebook: null, whatsapp: null },
}
// pass to <NavBar ctx={mockCtx} />
```

- [ ] **Step 4: Run tests**

Run: `npx vitest run components/nav components/public`
Expected: pass.

- [ ] **Step 5: Commit**

```bash
git add components/public/NavBar.tsx app/\(public\)/layout.tsx components/nav/__tests__/AdminSidebar.test.tsx
git commit -m "refactor(multi-tenant): NavBar receives ctx via props"
```

---

### Task 15: Migrate Footer, DirectionsSection, owner nav, SchemaOrg

**Files:**
- Modify: `components/public/Footer.tsx`
- Modify: `components/public/DirectionsSection.tsx`
- Modify: `components/nav/configs/owner.ts`
- Modify: `components/public/SchemaOrg.tsx`

- [ ] **Step 1: Footer — add `ctx` prop**

```tsx
// components/public/Footer.tsx
import type { GymContext } from '@/lib/gym-context'

export function Footer({ ctx }: { ctx: GymContext }) {
  // replace gymConfig.logo → ctx.config.logo
  // replace gymConfig.name → ctx.name
  // replace gymConfig.social.instagram → ctx.config.instagram
  // ...
}
```

- [ ] **Step 2: DirectionsSection — add `ctx` prop**

Same pattern.

- [ ] **Step 3: SchemaOrg — generate from `ctx`**

Replace hardcoded LOCAL_BUSINESS object with one built from `ctx`:

```tsx
import type { GymContext } from '@/lib/gym-context'

export function SchemaOrg({ ctx }: { ctx: GymContext }) {
  const localBusiness = {
    '@context': 'https://schema.org',
    '@type': 'SportsClub',
    name: ctx.name,
    url: `https://${ctx.slug === 'favbjj' ? 'favbjj.at' : `${ctx.slug}.favbjj.at`}`,
    sameAs: [ctx.config.instagram, ctx.config.facebook].filter(Boolean),
    // ... pull rest from ctx.settings if available
  }
  return (
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness) }} />
  )
}
```

- [ ] **Step 4: `components/nav/configs/owner.ts`**

Find the `gymConfig` reference. Change the function shape from a static object export to a function that accepts `ctx`:

```ts
import type { GymContext } from '@/lib/gym-context'

export function ownerNavConfig(ctx: GymContext) {
  return {
    label: ctx.name,
    // ...
  }
}
```

Update its caller to pass `ctx`.

- [ ] **Step 5: Pass `ctx` from `app/(public)/page.tsx` and other Server Component callers**

```tsx
// app/(public)/page.tsx
import { getGymContext } from '@/lib/gym-context'

export default async function HomePage() {
  const ctx = await getGymContext()
  // ...existing supabase calls
  return (
    <>
      <SchemaOrg ctx={ctx} />
      {/* ...rest, passing ctx where needed */}
    </>
  )
}
```

- [ ] **Step 6: Run tests + build**

```bash
npx vitest run
npm run build
```

Expected: pass.

- [ ] **Step 7: Verify zero remaining imports**

```bash
grep -r "from '@/gym.config'" app/ components/ lib/ --include="*.ts" --include="*.tsx"
grep -r "import gymConfig" app/ components/ lib/ --include="*.ts" --include="*.tsx"
```

Expected: zero results from each.

- [ ] **Step 8: Commit**

```bash
git add components/public/Footer.tsx components/public/DirectionsSection.tsx components/public/SchemaOrg.tsx components/nav/configs/owner.ts app/\(public\)/page.tsx app/\(public\)/layout.tsx
git commit -m "refactor(multi-tenant): all gymConfig consumers migrated to getGymContext()"
```

---

### Task 16: Delete `gym.config.ts` and `lib/gym-config.ts`

**Files:**
- Delete: `gym.config.ts`
- Delete: `lib/gym-config.ts`

- [ ] **Step 1: Final grep — verify no remaining imports**

```bash
grep -r "gym.config\|gym-config\|gymConfig" app/ components/ lib/ --include="*.ts" --include="*.tsx" | grep -v gym-context | grep -v gym-settings
```

Expected: empty output.

- [ ] **Step 2: Delete files**

```bash
rm gym.config.ts lib/gym-config.ts
```

- [ ] **Step 3: Run tests + build**

```bash
npx vitest run
npm run build
```

Expected: all green.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "refactor(multi-tenant): delete static gym.config.ts (replaced by getGymContext)"
```

---

## Phase F — RLS Rewrite

For each cluster: drop existing RLS policies, recreate with `gym_id = auth.gym_id()` plus the existing role logic preserved as the inner clause.

### Task 17: RLS rewrite — bookings cluster

**Files:**
- Create: `supabase/migrations/20260428_08_rls_rewrite_bookings.sql`

- [ ] **Step 1: Inventory existing policies**

In Supabase SQL editor:

```sql
SELECT schemaname, tablename, policyname, cmd, qual, with_check
FROM pg_policies
WHERE tablename IN ('bookings','class_types','sessions','schedule_overrides','leads','member_invites','pricing_plans','discount_codes')
ORDER BY tablename, policyname;
```

Save the output as a comment block at the top of the migration file. This is the rollback reference.

- [ ] **Step 2: Write the migration**

```sql
-- supabase/migrations/20260428_08_rls_rewrite_bookings.sql

-- Bookings cluster: drop all existing policies, recreate with tenant clause.
-- Each table keeps its existing role-based logic, AND-ed with auth.gym_id() = gym_id.

DO $$
DECLARE
  tbl TEXT;
  pol record;
  tables TEXT[] := ARRAY[
    'bookings','class_types','sessions','schedule_overrides',
    'leads','member_invites','pricing_plans','discount_codes'
  ];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    -- Drop existing policies
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = tbl AND schemaname = 'public' LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON %I', pol.policyname, tbl);
    END LOOP;
  END LOOP;
END $$;

-- Recreate per-table. Below is the pattern; expand for each table according to its
-- role rules. Keep what was there, AND with the tenant clause.

-- bookings: members read own bookings of own gym; admins/coaches read all of own gym
CREATE POLICY bookings_tenant_member_select ON bookings FOR SELECT
  USING (gym_id = auth.gym_id() AND (
    auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','coach','owner','trainer'))
  ));

CREATE POLICY bookings_tenant_member_write ON bookings FOR ALL
  USING (gym_id = auth.gym_id() AND (
    auth.uid() = user_id
    OR EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','coach','owner','trainer'))
  ))
  WITH CHECK (gym_id = auth.gym_id());

-- class_types: public read of own gym; admin write
CREATE POLICY class_types_tenant_public_read ON class_types FOR SELECT
  USING (gym_id = auth.gym_id());

CREATE POLICY class_types_tenant_admin_write ON class_types FOR ALL
  USING (gym_id = auth.gym_id() AND EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','owner')
  ))
  WITH CHECK (gym_id = auth.gym_id());

-- sessions: read all of own gym, admin/coach write
CREATE POLICY sessions_tenant_read ON sessions FOR SELECT
  USING (gym_id = auth.gym_id());

CREATE POLICY sessions_tenant_admin_write ON sessions FOR ALL
  USING (gym_id = auth.gym_id() AND EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','coach','owner','trainer')
  ))
  WITH CHECK (gym_id = auth.gym_id());

-- schedule_overrides: same as sessions
CREATE POLICY schedule_overrides_tenant_read ON schedule_overrides FOR SELECT
  USING (gym_id = auth.gym_id());

CREATE POLICY schedule_overrides_tenant_admin_write ON schedule_overrides FOR ALL
  USING (gym_id = auth.gym_id() AND EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','coach','owner','trainer')
  ))
  WITH CHECK (gym_id = auth.gym_id());

-- leads: anon insert (public form), admin read of own gym
CREATE POLICY leads_anon_insert ON leads FOR INSERT TO anon
  WITH CHECK (true);  -- gym_id auto-set via DEFAULT or middleware-aware insert

CREATE POLICY leads_tenant_admin_read ON leads FOR SELECT
  USING (gym_id = auth.gym_id() AND EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','owner')
  ));

-- member_invites: admin only, own gym
CREATE POLICY member_invites_tenant_admin ON member_invites FOR ALL
  USING (gym_id = auth.gym_id() AND EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','owner')
  ))
  WITH CHECK (gym_id = auth.gym_id());

-- pricing_plans: public read of own gym, admin write
CREATE POLICY pricing_plans_public_read ON pricing_plans FOR SELECT
  USING (gym_id = auth.gym_id());

CREATE POLICY pricing_plans_tenant_admin_write ON pricing_plans FOR ALL
  USING (gym_id = auth.gym_id() AND EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','owner')
  ))
  WITH CHECK (gym_id = auth.gym_id());

-- discount_codes: admin-only own gym
CREATE POLICY discount_codes_tenant_admin ON discount_codes FOR ALL
  USING (gym_id = auth.gym_id() AND EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','owner')
  ))
  WITH CHECK (gym_id = auth.gym_id());

-- Now drop the temporary DEFAULT we set earlier
ALTER TABLE leads ALTER COLUMN gym_id DROP DEFAULT;
ALTER TABLE bookings ALTER COLUMN gym_id DROP DEFAULT;
ALTER TABLE class_types ALTER COLUMN gym_id DROP DEFAULT;
ALTER TABLE sessions ALTER COLUMN gym_id DROP DEFAULT;
ALTER TABLE schedule_overrides ALTER COLUMN gym_id DROP DEFAULT;
ALTER TABLE member_invites ALTER COLUMN gym_id DROP DEFAULT;
ALTER TABLE pricing_plans ALTER COLUMN gym_id DROP DEFAULT;
ALTER TABLE discount_codes ALTER COLUMN gym_id DROP DEFAULT;
```

- [ ] **Step 3: Apply**

Run: `npx supabase db push`

- [ ] **Step 4: Smoke test as Favorite BJJ user**

Sign in as an existing FavBJJ admin. Check:
- Admin → Mitglieder loads (members visible)
- Admin → Klassen loads
- Admin → Leads loads
- Member → Buchen loads schedule
- Member → Mein Training loads bookings

Expected: same data as before, no permission errors.

- [ ] **Step 5: Run app tests**

Run: `npx vitest run`

Expected: all pass. If a test fails because it inserts a row without `gym_id`, update that test/action to include `gym_id: ctx.id`.

- [ ] **Step 6: Commit**

```bash
git add supabase/migrations/20260428_08_rls_rewrite_bookings.sql
git commit -m "feat(multi-tenant): RLS rewrite for bookings cluster (tenant isolation)"
```

---

### Task 18: RLS rewrite — blog cluster

**Files:**
- Create: `supabase/migrations/20260428_09_rls_rewrite_blog.sql`

- [ ] **Step 1: Inventory + write migration**

Same pattern as Task 17 for tables:
`blog_posts, hero_slides, instagram_posts, nav_pages, site_theme`.

```sql
-- supabase/migrations/20260428_09_rls_rewrite_blog.sql

DO $$
DECLARE
  tbl TEXT;
  pol record;
  tables TEXT[] := ARRAY['blog_posts','hero_slides','instagram_posts','nav_pages','site_theme'];
BEGIN
  FOREACH tbl IN ARRAY tables LOOP
    FOR pol IN SELECT policyname FROM pg_policies WHERE tablename = tbl AND schemaname='public' LOOP
      EXECUTE format('DROP POLICY IF EXISTS %I ON %I', pol.policyname, tbl);
    END LOOP;
  END LOOP;
END $$;

-- blog_posts: anon reads published of own gym, admin manages own gym
CREATE POLICY blog_posts_anon_read_published ON blog_posts FOR SELECT TO anon
  USING (gym_id = auth.gym_id() AND status = 'published');
CREATE POLICY blog_posts_authed_read ON blog_posts FOR SELECT TO authenticated
  USING (gym_id = auth.gym_id());
CREATE POLICY blog_posts_admin_write ON blog_posts FOR ALL TO authenticated
  USING (gym_id = auth.gym_id() AND EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','owner')
  ))
  WITH CHECK (gym_id = auth.gym_id());

-- hero_slides: anon read active of own gym, admin manages
CREATE POLICY hero_slides_anon_read ON hero_slides FOR SELECT TO anon
  USING (gym_id = auth.gym_id() AND active = true);
CREATE POLICY hero_slides_admin_write ON hero_slides FOR ALL TO authenticated
  USING (gym_id = auth.gym_id() AND EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','owner')
  ))
  WITH CHECK (gym_id = auth.gym_id());

-- instagram_posts: anon read active of own gym
CREATE POLICY instagram_posts_anon_read ON instagram_posts FOR SELECT TO anon
  USING (gym_id = auth.gym_id());
CREATE POLICY instagram_posts_admin_write ON instagram_posts FOR ALL TO authenticated
  USING (gym_id = auth.gym_id() AND EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','owner')
  ))
  WITH CHECK (gym_id = auth.gym_id());

-- nav_pages: public read of own gym, admin write
CREATE POLICY nav_pages_public_read ON nav_pages FOR SELECT
  USING (gym_id = auth.gym_id());
CREATE POLICY nav_pages_admin_write ON nav_pages FOR ALL TO authenticated
  USING (gym_id = auth.gym_id() AND EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','owner')
  ))
  WITH CHECK (gym_id = auth.gym_id());

-- site_theme: public read of own gym, admin write
CREATE POLICY site_theme_public_read ON site_theme FOR SELECT
  USING (gym_id = auth.gym_id());
CREATE POLICY site_theme_admin_write ON site_theme FOR ALL TO authenticated
  USING (gym_id = auth.gym_id() AND EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','owner')
  ))
  WITH CHECK (gym_id = auth.gym_id());

-- Drop temporary DEFAULTs
ALTER TABLE blog_posts ALTER COLUMN gym_id DROP DEFAULT;
ALTER TABLE hero_slides ALTER COLUMN gym_id DROP DEFAULT;
ALTER TABLE instagram_posts ALTER COLUMN gym_id DROP DEFAULT;
ALTER TABLE nav_pages ALTER COLUMN gym_id DROP DEFAULT;
ALTER TABLE site_theme ALTER COLUMN gym_id DROP DEFAULT;
```

- [ ] **Step 2: Apply, smoke-test, run tests, commit**

Same pattern as Task 17.

```bash
npx supabase db push
# Smoke: visit /blog, /admin/blog, /admin/hero
npx vitest run
git add supabase/migrations/20260428_09_rls_rewrite_blog.sql
git commit -m "feat(multi-tenant): RLS rewrite for blog cluster (tenant isolation)"
```

---

### Task 19: RLS rewrite — training cluster

**Files:**
- Create: `supabase/migrations/20260428_10_rls_rewrite_training.sql`

- [ ] **Step 1: Write the migration**

Tables: `training_logs, training_reports, curriculum, curriculum_sessions, quizzes, quiz_tasks, coach_profiles, coach_notes, session_notes, badges, badge_assignments, sparring_ratings`.

For each, drop existing policies, recreate with the tenant clause AND-ed into the existing role logic.

Pattern (per table):

```sql
-- training_logs: members see/write own log, coaches see members of own gym
CREATE POLICY training_logs_member_self ON training_logs FOR ALL
  USING (gym_id = auth.gym_id() AND user_id = auth.uid())
  WITH CHECK (gym_id = auth.gym_id() AND user_id = auth.uid());

CREATE POLICY training_logs_coach_read ON training_logs FOR SELECT
  USING (gym_id = auth.gym_id() AND EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','coach','owner','trainer')
  ));
```

(Apply the same pattern to all 12 tables, preserving each table's existing role logic.)

End with:

```sql
ALTER TABLE training_logs ALTER COLUMN gym_id DROP DEFAULT;
-- ...for all 12 tables
```

- [ ] **Step 2: Apply, smoke-test, run tests, commit**

```bash
npx supabase db push
# Smoke: /admin/curriculum, /admin/coach, /mein-training
npx vitest run
git add supabase/migrations/20260428_10_rls_rewrite_training.sql
git commit -m "feat(multi-tenant): RLS rewrite for training cluster"
```

---

### Task 20: RLS rewrite — admin cluster

**Files:**
- Create: `supabase/migrations/20260428_11_rls_rewrite_admin.sql`

- [ ] **Step 1: Write the migration**

Tables: `audit_log, broadcasts, notifications, push_subscriptions, notification_settings, gear, groups, group_members, competitions, tournaments, tournament_entries, gym_directions, timers, contract_settings, gym_settings`.

Pattern: gym_id-gated, role-gated.

```sql
-- gym_settings: public read of own gym (needed for theme, hero), admin write
CREATE POLICY gym_settings_public_read ON gym_settings FOR SELECT
  USING (gym_id = auth.gym_id());
CREATE POLICY gym_settings_admin_write ON gym_settings FOR ALL TO authenticated
  USING (gym_id = auth.gym_id() AND EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','owner')
  ))
  WITH CHECK (gym_id = auth.gym_id());

-- audit_log: admin-only own gym
CREATE POLICY audit_log_admin ON audit_log FOR ALL TO authenticated
  USING (gym_id = auth.gym_id() AND EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin','owner')
  ))
  WITH CHECK (gym_id = auth.gym_id());

-- ...same for all 14 tables
```

End with `ALTER TABLE ... DROP DEFAULT;` for each.

- [ ] **Step 2: Apply, smoke-test, run tests, commit**

```bash
npx supabase db push
# Smoke: /admin/audit, /admin/broadcast, /admin/turniere, /admin/gym, /admin/einstellungen
npx vitest run
git add supabase/migrations/20260428_11_rls_rewrite_admin.sql
git commit -m "feat(multi-tenant): RLS rewrite for admin cluster"
```

---

### Task 21: RLS rewrite — profiles

**Files:**
- Create: `supabase/migrations/20260428_11b_rls_rewrite_profiles.sql`

- [ ] **Step 1: Write the migration**

```sql
-- supabase/migrations/20260428_11b_rls_rewrite_profiles.sql

DO $$
DECLARE pol record;
BEGIN
  FOR pol IN SELECT policyname FROM pg_policies WHERE tablename='profiles' AND schemaname='public' LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON profiles', pol.policyname);
  END LOOP;
END $$;

-- Each user always sees own profile (across gyms — needed for switching later)
CREATE POLICY profiles_self ON profiles FOR ALL
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Members in same gym can see each other (role-checks below limit further)
CREATE POLICY profiles_same_gym_read ON profiles FOR SELECT
  USING (gym_id = auth.gym_id());

-- Admins manage profiles in their gym
CREATE POLICY profiles_admin_manage ON profiles FOR ALL TO authenticated
  USING (gym_id = auth.gym_id() AND EXISTS (
    SELECT 1 FROM profiles p WHERE p.id = auth.uid() AND p.role IN ('admin','owner')
  ))
  WITH CHECK (gym_id = auth.gym_id());
```

- [ ] **Step 2: Apply, smoke-test, run tests, commit**

```bash
npx supabase db push
# Smoke: log in, log out, sign up new test user → profile auto-created
npx vitest run
git add supabase/migrations/20260428_11b_rls_rewrite_profiles.sql
git commit -m "feat(multi-tenant): RLS rewrite for profiles"
```

---

## Phase G — Storage RLS

### Task 22: Storage bucket policies + path migration

**Files:**
- Create: `supabase/migrations/20260428_13_storage_rls.sql`
- Modify: any file uploading to storage (search `from('storage').upload`)

- [ ] **Step 1: Write the migration**

```sql
-- supabase/migrations/20260428_13_storage_rls.sql

-- Drop existing storage policies (snapshot first via pg_policies query if needed)
DO $$
DECLARE pol record;
BEGIN
  FOR pol IN SELECT policyname FROM pg_policies WHERE schemaname='storage' AND tablename='objects' LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON storage.objects', pol.policyname);
  END LOOP;
END $$;

-- Tenant-scoped: object path must start with the user's gym_id
CREATE POLICY storage_tenant_read ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id IN ('gym-assets','gym-private')
    AND (storage.foldername(name))[1] = auth.gym_id()::text
  );

CREATE POLICY storage_tenant_write ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id IN ('gym-assets','gym-private')
    AND (storage.foldername(name))[1] = auth.gym_id()::text
  );

CREATE POLICY storage_tenant_update ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id IN ('gym-assets','gym-private')
    AND (storage.foldername(name))[1] = auth.gym_id()::text
  );

CREATE POLICY storage_tenant_delete ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id IN ('gym-assets','gym-private')
    AND (storage.foldername(name))[1] = auth.gym_id()::text
  );

-- Public read for gym-assets (logos, hero images, blog images)
CREATE POLICY storage_assets_public_read ON storage.objects FOR SELECT TO anon
  USING (bucket_id = 'gym-assets');
```

- [ ] **Step 2: Migrate existing storage paths**

For Favorite BJJ existing files: rename paths from `<file>` to `<favbjj-uuid>/<file>`.

```sql
-- Migrate existing object paths
UPDATE storage.objects
SET name = (SELECT id FROM gyms WHERE slug='favbjj') || '/' || name
WHERE bucket_id IN ('gym-assets','gym-private')
  AND (storage.foldername(name))[1] != (SELECT id FROM gyms WHERE slug='favbjj')::text;
```

- [ ] **Step 3: Update upload code**

Find all upload sites:

```bash
grep -r "\.upload(" --include="*.ts" --include="*.tsx" app/ lib/
```

For each, prefix the path with `${ctx.id}/`:

```ts
const ctx = await getGymContext()
const path = `${ctx.id}/${origPath}`
await supabase.storage.from('gym-assets').upload(path, file)
```

- [ ] **Step 4: Smoke-test**

Upload a logo from admin → settings. Verify new file appears under `<gym_id>/...`.

- [ ] **Step 5: Run tests**

Run: `npx vitest run`

- [ ] **Step 6: Commit**

```bash
git add supabase/migrations/20260428_13_storage_rls.sql
# plus any code files modified
git commit -m "feat(multi-tenant): storage tenant isolation by gym_id path prefix"
```

---

## Phase H — RLS Test Suite

### Task 23: pgTAP cross-tenant isolation tests

**Files:**
- Create: `supabase/tests/rls/alpha_vs_beta.sql`

- [ ] **Step 1: Write the test**

```sql
-- supabase/tests/rls/alpha_vs_beta.sql
-- Run with: psql -f supabase/tests/rls/alpha_vs_beta.sql $DATABASE_URL

BEGIN;

SELECT plan(12);

-- Setup: create two gyms, two users, one row of test data each
INSERT INTO gyms (id, slug, name, sport)
VALUES ('11111111-1111-1111-1111-111111111111', 'alpha', 'Alpha BJJ', 'bjj'),
       ('22222222-2222-2222-2222-222222222222', 'beta',  'Beta BJJ',  'bjj');

INSERT INTO profiles (id, gym_id, role)
VALUES ('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '11111111-1111-1111-1111-111111111111', 'admin'),
       ('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '22222222-2222-2222-2222-222222222222', 'admin');

-- Insert blog post for each gym
INSERT INTO blog_posts (id, gym_id, slug, title, content, status)
VALUES (gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'alpha-post', 'Alpha', 'a', 'published'),
       (gen_random_uuid(), '22222222-2222-2222-2222-222222222222', 'beta-post',  'Beta',  'b', 'published');

-- Become Alpha admin
SET request.jwt.claim.sub TO 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa';
SET request.jwt.claims TO '{"sub":"aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa","app_metadata":{"gym_id":"11111111-1111-1111-1111-111111111111","role":"admin"}}';
SET role authenticated;

SELECT is( (SELECT count(*)::int FROM blog_posts), 1, 'Alpha admin sees only own gym blog_posts');
SELECT is( (SELECT count(*)::int FROM gym_settings), 1, 'Alpha admin sees only own gym_settings');
SELECT throws_ok(
  $$INSERT INTO blog_posts (gym_id, slug, title, content) VALUES ('22222222-2222-2222-2222-222222222222','x','X','x')$$,
  '42501',
  'new row violates row-level security policy for table "blog_posts"',
  'Alpha admin cannot INSERT into Beta'
);

-- Become Beta admin
RESET role;
SET request.jwt.claim.sub TO 'bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb';
SET request.jwt.claims TO '{"sub":"bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb","app_metadata":{"gym_id":"22222222-2222-2222-2222-222222222222","role":"admin"}}';
SET role authenticated;

SELECT is( (SELECT count(*)::int FROM blog_posts), 1, 'Beta admin sees only own gym blog_posts');
SELECT is( (SELECT count(*)::int FROM gym_settings), 1, 'Beta admin sees only own gym_settings');

-- Symmetric isolation across more tables
SELECT is( (SELECT count(*)::int FROM bookings), 0, 'Beta sees no Alpha bookings');
SELECT is( (SELECT count(*)::int FROM class_types), 0, 'Beta sees no Alpha class_types');
SELECT is( (SELECT count(*)::int FROM hero_slides), 0, 'Beta sees no Alpha hero_slides');
SELECT is( (SELECT count(*)::int FROM training_logs), 0, 'Beta sees no Alpha training_logs');
SELECT is( (SELECT count(*)::int FROM audit_log), 0, 'Beta sees no Alpha audit_log');
SELECT is( (SELECT count(*)::int FROM groups), 0, 'Beta sees no Alpha groups');
SELECT is( (SELECT count(*)::int FROM tournaments), 0, 'Beta sees no Alpha tournaments');

SELECT * FROM finish();
ROLLBACK;
```

- [ ] **Step 2: Run the test**

```bash
psql $DATABASE_URL -f supabase/tests/rls/alpha_vs_beta.sql
```

Expected: `1..12` followed by 12 `ok` lines, ending with `# All tests passed`.

If pgTAP isn't installed:

```sql
CREATE EXTENSION IF NOT EXISTS pgtap;
```

- [ ] **Step 3: Commit**

```bash
git add supabase/tests/rls/alpha_vs_beta.sql
git commit -m "test(multi-tenant): pgTAP cross-tenant isolation suite (12 assertions)"
```

---

## Phase I — E2E Tests

### Task 24: Playwright — Favorite BJJ regression

**Files:**
- Create: `e2e/favorite-bjj-regression.spec.ts`

- [ ] **Step 1: Write the spec**

```ts
// e2e/favorite-bjj-regression.spec.ts
import { test, expect } from '@playwright/test'

test.describe('Favorite BJJ — apex domain regression', () => {
  test('homepage renders with FavBJJ branding', async ({ page }) => {
    await page.goto('http://localhost:3000')
    await expect(page).toHaveTitle(/Favorite Brazilian Jiu Jitsu/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Brazilian Jiu-Jitsu Wien')
  })

  test('schedule loads from DB', async ({ page }) => {
    await page.goto('http://localhost:3000')
    await expect(page.locator('[data-testid="schedule-widget"]')).toBeVisible()
  })

  test('blog page loads', async ({ page }) => {
    await page.goto('http://localhost:3000/blog')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('BJJ Blog Wien')
  })

  test('preise page loads with pricing cards', async ({ page }) => {
    await page.goto('http://localhost:3000/preise')
    await expect(page.locator('[data-testid="pricing-card"]')).toHaveCount(3)
  })

  test('schema.org JSON-LD includes Favorite BJJ name', async ({ page }) => {
    await page.goto('http://localhost:3000')
    const ld = await page.locator('script[type="application/ld+json"]').first().textContent()
    expect(ld).toContain('Favorite Brazilian Jiu Jitsu')
  })
})
```

- [ ] **Step 2: Add data-testid attributes if missing**

If a selector finds 0 elements, add the corresponding `data-testid="..."` to the matching component (`ScheduleWidget`, `PricingCard`).

- [ ] **Step 3: Run**

```bash
npm run dev   # in one terminal
npx playwright test e2e/favorite-bjj-regression.spec.ts
```

Expected: 5 pass.

- [ ] **Step 4: Commit**

```bash
git add e2e/favorite-bjj-regression.spec.ts
git commit -m "test(multi-tenant): playwright regression for Favorite BJJ apex"
```

---

### Task 25: Playwright — two-tenant isolation

**Files:**
- Create: `e2e/multi-tenant-isolation.spec.ts`
- Create: `e2e/fixtures/seed-tenants.sql`

- [ ] **Step 1: Write the seed file**

```sql
-- e2e/fixtures/seed-tenants.sql
INSERT INTO gyms (id, slug, name, sport) VALUES
  ('33333333-3333-3333-3333-333333333333', 'e2e-alpha', 'E2E Alpha Gym', 'bjj'),
  ('44444444-4444-4444-4444-444444444444', 'e2e-beta',  'E2E Beta Gym',  'bjj')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO gym_settings (gym_id, name) VALUES
  ('33333333-3333-3333-3333-333333333333', 'E2E Alpha Gym'),
  ('44444444-4444-4444-4444-444444444444', 'E2E Beta Gym')
ON CONFLICT (gym_id) DO NOTHING;

INSERT INTO blog_posts (gym_id, slug, title, content, status) VALUES
  ('33333333-3333-3333-3333-333333333333', 'alpha-secret', 'Alpha Secret', 'A', 'published'),
  ('44444444-4444-4444-4444-444444444444', 'beta-secret',  'Beta Secret',  'B', 'published');
```

- [ ] **Step 2: Write the spec**

```ts
// e2e/multi-tenant-isolation.spec.ts
import { test, expect } from '@playwright/test'
import { execSync } from 'node:child_process'

test.describe('Multi-tenant isolation', () => {
  test.beforeAll(() => {
    execSync('psql $DATABASE_URL -f e2e/fixtures/seed-tenants.sql', { stdio: 'inherit' })
  })

  test.afterAll(() => {
    execSync(`psql $DATABASE_URL -c "DELETE FROM gyms WHERE slug LIKE 'e2e-%'"`, { stdio: 'inherit' })
  })

  test('alpha subdomain shows alpha gym name', async ({ page }) => {
    await page.goto('http://e2e-alpha.localhost:3000')
    await expect(page.locator('header')).toContainText('E2E Alpha Gym')
  })

  test('alpha subdomain blog shows only alpha posts', async ({ page }) => {
    await page.goto('http://e2e-alpha.localhost:3000/blog')
    await expect(page.locator('article')).toContainText('Alpha Secret')
    await expect(page.locator('article')).not.toContainText('Beta Secret')
  })

  test('beta subdomain shows beta gym name', async ({ page }) => {
    await page.goto('http://e2e-beta.localhost:3000')
    await expect(page.locator('header')).toContainText('E2E Beta Gym')
  })

  test('beta subdomain blog shows only beta posts', async ({ page }) => {
    await page.goto('http://e2e-beta.localhost:3000/blog')
    await expect(page.locator('article')).toContainText('Beta Secret')
    await expect(page.locator('article')).not.toContainText('Alpha Secret')
  })

  test('apex still shows Favorite BJJ', async ({ page }) => {
    await page.goto('http://localhost:3000')
    await expect(page.locator('header')).toContainText('Favorite')
  })

  test('unknown subdomain returns 404', async ({ page }) => {
    const res = await page.goto('http://nonexistent.localhost:3000')
    expect(res?.status()).toBe(404)
  })
})
```

- [ ] **Step 3: Add `*.localhost` to local dev**

Most modern OSes resolve `*.localhost` to 127.0.0.1 automatically. If not on Windows: edit `C:\Windows\System32\drivers\etc\hosts`:

```
127.0.0.1 e2e-alpha.localhost
127.0.0.1 e2e-beta.localhost
127.0.0.1 nonexistent.localhost
```

- [ ] **Step 4: Run**

```bash
npm run dev
npx playwright test e2e/multi-tenant-isolation.spec.ts
```

Expected: 6 pass.

- [ ] **Step 5: Commit**

```bash
git add e2e/multi-tenant-isolation.spec.ts e2e/fixtures/seed-tenants.sql
git commit -m "test(multi-tenant): playwright two-tenant isolation suite"
```

---

## Phase J — Deployment

### Task 26: DNS + Vercel domain config

**Files:**
- Modify: `vercel.json` or Vercel dashboard

- [ ] **Step 1: Add wildcard DNS at registrar**

At the DNS provider for `favbjj.at`:

```
Type: CNAME
Name: *
Value: cname.vercel-dns.com
TTL: 3600
```

(Apex `favbjj.at` — keep the existing A/ALIAS record.)

- [ ] **Step 2: Add domain in Vercel dashboard**

Vercel project → Settings → Domains → Add `*.favbjj.at`. Vercel auto-provisions a wildcard cert.

Verify domains list includes:
- `favbjj.at` ✓
- `www.favbjj.at` (redirects to apex)
- `*.favbjj.at` ✓ wildcard

- [ ] **Step 3: Verify wildcard cert provisioned**

```bash
curl -sI https://test123.favbjj.at | head -1
```

Expected: not a cert error. (Will return 404 from middleware if no `test123` gym exists — that's OK, the cert resolved.)

- [ ] **Step 4: Commit + push to deploy**

If anything in the repo changed (e.g., `vercel.json`):

```bash
git add vercel.json
git commit -m "ops(multi-tenant): add wildcard *.favbjj.at to Vercel project"
git push origin main
```

Otherwise skip.

---

### Task 27: Final verification + cleanup

- [ ] **Step 1: Production smoke test**

Visit `https://favbjj.at`:
- Homepage loads
- Header logo + "Favoriten Jiu Jitsu" wordmark
- Schedule widget loads
- Blog index loads
- /preise loads
- Sign in as existing member → dashboard loads

Visit `https://nonexistent.favbjj.at`:
- 404

- [ ] **Step 2: Verify no `gym.config.ts` references remain**

```bash
grep -r "gym.config\|gymConfig\|gym-config" --include="*.ts" --include="*.tsx" app/ components/ lib/ | grep -v gym-context | grep -v gym-settings
```

Expected: empty output.

- [ ] **Step 3: Run full test suite one last time**

```bash
npx vitest run
psql $DATABASE_URL -f supabase/tests/rls/alpha_vs_beta.sql
npx playwright test
```

Expected: all green.

- [ ] **Step 4: Update README**

Add section:

```markdown
## Multi-Tenancy

This app is a multi-tenant platform. Each gym lives at `<slug>.favbjj.at` with isolated
data via Supabase RLS. The apex `favbjj.at` resolves to Favorite BJJ as the platform's
host gym (configured in `platform_settings.apex_gym_id`).

To create a new gym (Phase 1, manual):

```sql
INSERT INTO gyms (slug, name, sport) VALUES ('your-slug', 'Your Gym Name', 'bjj');
INSERT INTO gym_settings (gym_id) VALUES ((SELECT id FROM gyms WHERE slug='your-slug'));
```

Phase 2 will add a self-service signup flow.
```

- [ ] **Step 5: Final commit**

```bash
git add README.md
git commit -m "docs(multi-tenant): add multi-tenancy section to README"
git push origin main
```

---

## Done

Phase 1 complete when:

1. ✅ `favbjj.at` works exactly as before
2. ✅ A second gym (manually inserted) is reachable at its subdomain with isolated data
3. ✅ Cross-tenant RLS test (12 assertions) passes
4. ✅ Two-tenant Playwright spec (6 assertions) passes
5. ✅ Zero references to `gym.config.ts` in the codebase
6. ✅ All migrations live in production

Next phase: **Phase 2 — Gym Onboarding** (separate spec + plan).
