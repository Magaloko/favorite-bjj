# Learnings

---

## [LRN-20260419-001] best_practice

**Logged**: 2026-04-19T00:00:00Z
**Priority**: high
**Status**: resolved
**Area**: backend

### Summary
`as any` und `Record<string, unknown>` in Supabase-Actions maskierten echte Typfehler — Supabase-Client war bereits korrekt mit `Database` typisiert.

### Details
In `app/actions/members.ts`, `app/actions/admin.ts` und `app/actions/bookings.ts` wurden Supabase-Responses als `Record<string, unknown>` annotiert und alle Felder manuell gecastet (`s.id as string`, `s.cancelled as boolean` usw.). Ursache: `payload` war als `Record<string, unknown>` typisiert, was nicht zum `.update()`-Typ passte. Statt den Payload richtig zu typisieren, wurde `supabase.from('profiles') as any` verwendet.

Der Supabase-Client (`createServerClient<Database>`) hatte durchgehend korrekte Typinferenz — die Casts waren vollständig unnötig und verhinderten, dass TypeScript echte Fehler (z.B. falscher Feldtyp, nullable field) erkennen konnte.

### Suggested Action
- Payload-Typen explizit definieren (z.B. `{ full_name?: string; phone?: string | null }`) statt `Record<string, unknown>`
- `Record<string, unknown>` nie als `.map()`-Callback-Parameter verwenden wenn Supabase-Inferenz vorhanden
- Role-Narrowing mit `!== 'coach' && !== 'owner'` statt `!['coach','owner'].includes(role)` für echte TypeScript-Narrowing

### Resolution
- **Resolved**: 2026-04-19
- **Notes**: Alle `as any`, `Record<string, unknown>`, und redundante Notification-Casts entfernt. `tsc --noEmit` ohne Fehler.

### Metadata
- Source: conversation
- Related Files: app/actions/members.ts, app/actions/admin.ts, app/actions/bookings.ts
- Tags: supabase, typescript, type-safety, as-any
- Pattern-Key: harden.supabase-typed-payload

---

## [LRN-20260420-001] best_practice

**Logged**: 2026-04-20
**Priority**: critical
**Status**: resolved
**Area**: backend

### Summary
Generische Fehlermeldungen ("Speichern fehlgeschlagen.") + `as any` Casts verbargen echte Supabase-Fehler monatelang. Der tatsächliche Grund war: die `gym_settings` Tabelle existierte nie in der Produktions-DB (Migration nie ausgeführt).

### Details
**Ursachen-Kaskade:**
1. Migration `20260418_gym_settings.sql` wurde im Repo committet aber nie in Supabase ausgeführt
2. `(supabase.from('gym_settings') as any).update(...)` hat zur Compile-Zeit keinen Fehler produziert
3. Runtime-Fehler `Could not find the table 'public.gym_settings' in the schema cache` wurde von `if (error) return { error: 'Speichern fehlgeschlagen.' }` maskiert
4. User sah nur "Speichern fehlgeschlagen" — keine Möglichkeit, die Ursache zu diagnostizieren

### Suggested Action
**Regel für ALLE Server-Actions:**
```typescript
if (error) {
  console.error('[action-name] error:', error)  // server logs
  return { error: `Speichern fehlgeschlagen: ${error.message}` }  // user sees real cause
}
```

**Deployment-Checkliste nach jeder Migration:**
- Migration auf Supabase ausführen (nicht nur im Repo)
- Mit echtem Testuser ein Feature testen das die Tabelle nutzt

### Resolution
- **Resolved**: 2026-04-20
- **Notes**: Alle Actions haben jetzt echte Fehlermeldungen + `console.error` für Server-Logs. Migration wurde manuell im Supabase SQL Editor ausgeführt.

### Metadata
- Source: user_feedback
- Related Files: app/actions/gym-settings.ts, app/actions/bot-link.ts, app/actions/promotions.ts
- Tags: supabase, migrations, error-messages, debugging, as-any
- Pattern-Key: harden.error-message-transparency

---

## [LRN-20260421-001] best_practice

**Logged**: 2026-04-21
**Priority**: medium
**Status**: resolved
**Area**: infra

### Summary
Supabase SQL Editor kann PL/pgSQL-Funktionen mit lokalen Variablen (`DECLARE` + `SELECT INTO`) in bestimmten Fällen fehlinterpretieren — Fehler: `relation "v_variable_name" does not exist`. Workaround: `LANGUAGE sql` mit CTEs statt `LANGUAGE plpgsql` nutzen wann immer möglich.

### Details
Beim Ausführen einer `LANGUAGE plpgsql` Funktion mit `DECLARE v_foo int; BEGIN SELECT ... INTO v_foo ...` wirft Supabase SQL Editor den Fehler `42P01: relation "v_foo" does not exist`. Die exakt gleiche Syntax funktioniert mit `book_class`, schlägt aber bei `promote_waitlist` fehl — vermutlich ein Parser-Edge-Case.

**Lösung:** Funktion in `LANGUAGE sql` neu schreiben mit CTEs (`WITH ... AS`). Das umgeht PL/pgSQL komplett und wird vom Editor zuverlässig geparst.

### Suggested Action
- Bei atomaren Multi-Step-Operationen zuerst `LANGUAGE sql` + CTEs versuchen
- PL/pgSQL nur wenn wirklich nötig (komplexe Logik, FOR UPDATE Locks, EXCEPTION Handling)
- Bei Supabase-Migration-Problemen: Syntax zuerst via MCP `execute_sql` gegen Test-DB validieren
- Dollar-Tag `$function$` statt `$$` verwenden (Supabase-Konvention)

### Resolution
- **Resolved**: 2026-04-21
- **Notes**: `promote_waitlist` von PL/pgSQL auf SQL-CTEs umgeschrieben. Nutzt `WITH promoted AS (UPDATE ... RETURNING)` für die Promotion und eine zweite CTE für die Positions-Dekrementierung. Atomarität bleibt erhalten (einzelne Transaktion).

### Metadata
- Source: user_feedback
- Related Files: supabase/migrations/20260421_promote_waitlist_rpc.sql
- Tags: supabase, plpgsql, sql-editor, migrations, parser-edge-case
- Pattern-Key: supabase.prefer-sql-over-plpgsql

---

## [LRN-20260421-002] project

**Logged**: 2026-04-21
**Priority**: high
**Status**: resolved
**Area**: backend

### Summary
Supabase Auth erstellt **kein** automatisches Profil in `public.profiles` — ohne Trigger oder Callback-Handler fehlen Profile komplett, und Users verschwinden aus allen Role-basierten Queries (`.eq('role', 'member')`).

### Details
AXISJJ-Bug-Report: Users `mbelgatto@gmail.com` und `nimmmeinauto@gmail.com` waren in Supabase Auth sichtbar, aber `/admin/mitglieder` zeigte 0 Mitglieder. Ursache:
1. AXISJJ hat keinen `on_auth_user_created`-Trigger
2. Auth-Callback versuchte nur Profil zu LESEN, nicht zu erstellen
3. Users mit Magic-Link-Signup landeten in `auth.users` ohne `profiles`-Eintrag
4. Alle Queries `.from('profiles').eq('role', 'member')` gaben 0 Ergebnisse zurück

### Suggested Action
Bei jedem Supabase-Projekt mit Auth: **einen von beiden Mechanismen** etablieren:

**Option A — DB-Trigger (robuster):**
```sql
CREATE FUNCTION handle_new_user() RETURNS trigger SECURITY DEFINER AS $$
BEGIN
  INSERT INTO profiles (id, full_name, email, role)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email,'@',1)), NEW.email, 'member');
  RETURN NEW;
END $$ LANGUAGE plpgsql;

CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
```

**Option B — Auth-Callback-Handler (flexibler, app-controlled):**
Im `/auth/callback/route.ts` nach erfolgreicher Session: Profil prüfen, anlegen falls fehlt.

### Resolution
- **Resolved**: 2026-04-21
- **Notes**: Option B gewählt (weniger DB-Magic). Auch Backfill-SQL für existierende orphan auth.users hinzugefügt.

### Metadata
- Source: user_feedback
- Related Files: app/auth/callback/route.ts, supabase/migrations/20260421_backfill_missing_profiles.sql
- Tags: supabase, auth, profiles, trigger, magic-link
- Pattern-Key: supabase.auto-create-profile

---

## [LRN-20260420-001] best_practice

**Logged**: 2026-04-20T00:00:00Z
**Priority**: high
**Status**: pending
**Area**: infra

### Summary
Vor Push auf `main` immer `git fetch` + Divergenz-Check — parallel gepushte Commits von anderem Gerät/Kollaborator führen sonst zu Rebase-Konflikten mitten im Deploy-Flow.

### Details
In dieser Session war `main` lokal auf f2fb740, Remote hatte zwischenzeitlich 5 neue Commits (PillNav-Variante, Admin-Berichte-Feature, Logo-Updates). Push wurde rejected, Rebase produzierte Konflikt in `NavBar.tsx`, und es war unklar ob die Remote-Arbeit vom User oder Kollaborator stammte.

Root-Cause: Session startete ohne `git fetch`. Tools wie `git status` zeigen nur den lokalen Stand — nicht was auf `origin/main` zwischenzeitlich dazugekommen ist.

### Suggested Action
- Bei Session-Start oder vor Commit/Push: `git fetch && git status -uno` laufen lassen
- Bei Divergenz vor Push: User fragen welche Seite gewinnt, NICHT stumm rebasen/überschreiben
- Vor `git reset --hard origin/main` immer lokale Commits als Branch sichern (`git branch backup-name <sha>`) — Stash reicht nicht für Commits
- Bei Cherry-Pick-Konflikt: `git checkout --theirs <file>` nimmt die Version aus dem gepickten Commit (nicht die aus dem aktuellen Branch)

### Metadata
- Source: conversation
- Related Files: -
- Tags: git, deploy, divergence, rebase, cherry-pick

---

## [LRN-20260426-001] best_practice

**Logged**: 2026-04-26T00:00:00Z
**Priority**: high
**Status**: resolved
**Area**: tests

### Summary
Vitest discovers and double-runs tests from `.claude/worktrees/` subdirectories — add `.claude` to the exclude list in `vitest.config.ts`.

### Details
When Claude Code creates a git worktree inside the repo root (`.claude/worktrees/<branch>/`), Vitest's default include glob (`**/*.test.{ts,tsx}`) matches test files in that subdirectory too. This causes duplicate test runs, and since the worktree files may be stale or have their own `node_modules`, tests often fail unexpectedly.

Secondary issue: `@testing-library/dom` must be installed explicitly — `@testing-library/react` lists it as a peer dep but doesn't always pull it in transitively when `node_modules` are partially shared between worktrees.

**Fix:**
```ts
// vitest.config.ts
test: {
  exclude: ['node_modules', '.claude', 'dist'],
}
```

### Suggested Action
Any project using Claude Code worktrees + Vitest should add `.claude` to the exclude list on first test run.

### Resolution
- **Resolved**: 2026-04-26
- **Notes**: Fix applied to `vitest.config.ts`. Also logged in project memory as `learning_vitest_worktree_discovery.md`.

### Metadata
- Source: conversation
- Related Files: vitest.config.ts
- Tags: vitest, worktrees, testing, claude-code
- Pattern-Key: infra.vitest-worktree-exclude

---

## [LRN-20260426-002] best_practice

**Logged**: 2026-04-26T00:00:00Z
**Priority**: high
**Status**: resolved
**Area**: backend

### Summary
Centralise all `gym_settings` table access behind `getGymSettings()` / `patchGymSettings()` helpers — eliminates `as any` casts and ensures every caller gets typed, consistent data.

### Details
Multiple Server Actions (`updateGymInfo`, `updateOpeningHours`, `updatePolicies`, `updateEnrollmentFee`, `getSiteTheme`, `updateSiteTheme`, contract-settings) all queried `gym_settings` directly with raw Supabase calls and `as any` casts. This:
- Scattered schema knowledge across many files
- Made it easy to forget fields (e.g. `contract_url`, `theme`)
- Prevented TypeScript from catching column-name typos or type mismatches

After refactor, every read goes through `getGymSettings()` and every partial update through `patchGymSettings(serializePatch({...}))`. All `eslint-disable any` casts in gym_settings queries are gone.

### Suggested Action
For any multi-writer Supabase table: create a typed getter + a `patchXxx(partial)` helper that wraps `.update()`. Callers pass only what they need; the helper handles serialization and error logging.

### Resolution
- **Resolved**: 2026-04-26
- **Commit**: `0d1fc90` refactor(gym-settings): unify DB access through getGymSettings/patchGymSettings

### Metadata
- Source: conversation
- Related Files: app/actions/gym-settings.ts, app/(admin)/admin/einstellungen/page.tsx
- Tags: supabase, typescript, refactor, data-access-layer, as-any
- Pattern-Key: harden.supabase-typed-payload
- See Also: LRN-20260419-001

---

## [LRN-20260426-003] correction

**Logged**: 2026-04-26T19:00:00Z
**Priority**: medium
**Status**: resolved
**Area**: frontend

### Summary
NavBar design: logo + "Favoriten Jiu Jitsu" left-aligned in a single link — NOT a centered split wordmark.

### Details
During the landing page redesign the NavBar was implemented with a 3-column layout:
- Left: icon-only SVG
- Center: absolutely-positioned "FAVORITE" (outline stroke) + "JIU JITSU ACADEMY" (crimson, tiny)
- Right: nav links

User corrected this — the intended design is:
- Left: solid black box containing the logo icon + "FAVORITEN JIU JITSU" in mono uppercase directly beside it (single `<Link>`)
- Right: nav links (unchanged)

The gym name shown in the navbar is **"Favoriten Jiu Jitsu"** (not "Favorite BJJ" / "Favorite Brazilian Jiu Jitsu").

### Suggested Action
If NavBar is redesigned again: keep logo + gym name **left-aligned** as a single clickable block with solid black background behind the icon.

### Resolution
- **Resolved**: 2026-04-26
- **Commit**: `3b1ef49` feat(navbar): left-align black-box logo + Favoriten Jiu Jitsu wordmark

### Metadata
- Source: user_feedback
- Related Files: components/public/NavBar.tsx
- Tags: navbar, design, logo, layout
- Pattern-Key: design.navbar-left-logo

---

## [LRN-20260426-004] best_practice

**Logged**: 2026-04-26T19:00:00Z
**Priority**: medium
**Status**: resolved
**Area**: infra

### Summary
Next.js lazy-rendered sections appear blank white in screenshots taken immediately after scrolling — wait ≥ 2s before capturing.

### Details
When doing a browser-based visual health check by scrolling through a long Next.js page and taking screenshots immediately after each scroll, sections that use lazy loading appear as a solid off-white blank rectangle (`#fafaf8`). This is not a bug — the browser hasn't painted the content yet.

**Fix:** Insert a 2-second `wait` action before the screenshot after a large scroll.

`get_page_text` is immune to this — it reads from the DOM regardless of paint state and is the most reliable way to verify whether sections are actually rendering content.

### Suggested Action
For scroll-based visual QA:
1. Use `get_page_text` first to confirm all expected content is in the DOM
2. Use screenshots + 2s wait for visual spot-checks of specific sections
3. Treat blank white screenshots as timing artifacts until confirmed otherwise

### Resolution
- **Resolved**: 2026-04-26
- **Notes**: Confirmed by waiting 2s and capturing TrialCTA + footer.

### Metadata
- Source: conversation
- Tags: browser-testing, screenshots, lazy-loading, next.js, visual-qa
- Pattern-Key: testing.screenshot-lazy-load-timing

---

## [LRN-20260501-005] best_practice

**Logged**: 2026-05-01T17:30:00Z
**Priority**: high
**Status**: resolved
**Area**: backend

### Summary
Supabase Dashboard SQL Editor runs as a role without `auth` schema permissions. Migrations that reference `auth.users` (FK) or create functions in `auth.*` schema fail with `42501: permission denied for schema auth`.

### Details
When applying migrations via Dashboard SQL Editor (rather than `supabase db push` with proper service-role auth):
- `REFERENCES auth.users(id)` in `CREATE TABLE` → permission denied
- `CREATE FUNCTION auth.gym_id()` → permission denied
- Solution: keep all custom code in `public` schema. Drop FKs to auth.users when not strictly needed (use plain UUID column with comment).

### Suggested Action
For multi-tenant migrations runnable via Dashboard:
- Custom functions live in `public.*`, not `auth.*`
- FK to `auth.users` only via `supabase db push` (privileged) or omit entirely
- RLS policies reference `public.current_gym_id()` not `auth.gym_id()`

### Metadata
- Source: error
- Related Files: supabase/migrations/20260427_01_gyms_foundation.sql, lib/rls/auth-helpers.sql
- Tags: supabase, rls, multi-tenant, migrations

---

## [LRN-20260501-006] best_practice

**Logged**: 2026-05-01T17:30:00Z
**Priority**: medium
**Status**: resolved
**Area**: backend

### Summary
Migrations applied via Supabase Dashboard SQL Editor are NOT transactional across statements — partial failures leave the DB in inconsistent state. Always make migrations idempotent (`IF NOT EXISTS`, column-existence checks) so re-running is safe.

### Details
First attempt at `20260427_01_gyms_foundation.sql` failed at the `auth.users` FK reference. The earlier `CREATE TABLE gyms` succeeded and was committed. Re-run failed with `relation "gyms" already exists`.

Fix patterns for multi-tenant migrations:
- Wrap in `DO $$ ... END $$` blocks with column-existence checks
- Use `to_regclass('public.tbl') IS NULL` to skip non-existent tables
- Use `IF NOT EXISTS` on CREATE INDEX/TABLE
- For PK changes: verify constraint exists before DROP
- Provide explicit cleanup SQL (`DROP TABLE IF EXISTS ... CASCADE`) to user as fallback

### Metadata
- Source: error
- Related Files: supabase/migrations/20260427_05_*..09_*.sql
- Tags: supabase, idempotent, migrations

---

## [LRN-20260501-007] correction

**Logged**: 2026-05-01T17:30:00Z
**Priority**: high
**Status**: resolved
**Area**: backend

### Summary
When adding multi-tenant support to existing app, Next.js middleware must NOT be replaced wholesale — it likely contains auth/role guards that need preservation. Merge tenant resolution into existing middleware at the top, then preserve auth flow unchanged.

### Details
Original implementer subagent prompt instructed creating a fresh `middleware.ts`. Subagent correctly refused — existing `middleware.ts` had 109 lines of Supabase SSR auth, role guards, and white-label redirects.

Pattern that works:
1. Resolve tenant FIRST (before any DB queries that need RLS context)
2. 404 if tenant not found
3. Stamp `x-gym-id`/`slug`/`name` on `supabaseResponse`
4. Re-stamp inside `cookies.setAll` callback (it reassigns supabaseResponse)
5. Preserve all existing auth/redirect logic untouched

### Metadata
- Source: subagent feedback
- Related Files: middleware.ts
- Tags: nextjs, middleware, multi-tenant, supabase-ssr

---

## [LRN-20260501-008] knowledge_gap

**Logged**: 2026-05-01T17:30:00Z
**Priority**: medium
**Status**: resolved
**Area**: backend

### Summary
After applying Supabase migrations without `supabase gen types`, `types/supabase.ts` is stale and TypeScript build breaks with "table not assignable" errors. Project pattern: cast `(supabase as any).from(newTable)` until types regenerated.

### Details
We applied 9 migrations adding the `gyms` table, `gym_id` columns, etc. Without Docker we can't run `supabase gen types typescript --linked` in the worktree. TypeScript build fails:
> Argument of type '"gyms"' is not assignable to parameter of type '"profiles" | "class_sessions" | ...'

Workaround pattern (matches existing codebase, see `app/(public)/page.tsx:52`):
```ts
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const { data } = await (supabase as any).from('gyms').select(...)
```

Long-term: regenerate types in CI or document manual regen step. For now, the cast is acceptable — it isolates to specific call sites, doesn't propagate.

### Metadata
- Source: build error
- Related Files: lib/gym-context.ts, lib/gym-settings.ts, app/(public)/page.tsx
- Tags: supabase, typescript, types-stale
