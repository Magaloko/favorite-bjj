# Programme Page Redesign — Design Spec

**Goal:** Replace the hardcoded `/programme` page with a CMS-editable, visually strong discipline showcase — stacked full-width sections per programme, separate belt progressions for adult vs. kids, Wrestle Jitsu as its own sport with no belt system.

**Architecture:** Extend `class_types` table with 4 new marketing fields. Owner edits via the existing class type form in `/admin/einstellungen`. Public page queries DB and renders one `ProgrammeSection` per discipline ordered by `sort_order`.

**Tech Stack:** Next.js 15 App Router, Supabase PostgreSQL, Server Actions, Tailwind/inline styles matching existing design system (Archivo Narrow + JetBrains Mono + Newsreader, obsidian/crimson palette).

---

## Section 1: Database Migration

Add 4 columns to `class_types`:

```sql
ALTER TABLE class_types
  ADD COLUMN IF NOT EXISTS value_proposition TEXT,
  ADD COLUMN IF NOT EXISTS benefits JSONB NOT NULL DEFAULT '[]',
  ADD COLUMN IF NOT EXISTS sessions_per_week INT,
  ADD COLUMN IF NOT EXISTS sort_order INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discipline TEXT NOT NULL DEFAULT 'bjj'
    CHECK (discipline IN ('bjj', 'wrestle_jitsu', 'kids_bjj'));
```

- `value_proposition` — single sentence describing why this programme. Shown as the section lead in serif italic.
- `benefits` — JSON array of 3–4 short strings (e.g. `["Technik & Kontrolle", "Competition-Training", "Alle Niveaus"]`). Rendered as compact pills.
- `sessions_per_week` — integer displayed as `14 × WOCHE`. Nullable (shown only if set).
- `sort_order` — ascending order of sections on the public page.
- `discipline` — controls which belt system renders: `bjj` (adult 5-belt), `kids_bjj` (5-color kids system), `wrestle_jitsu` (no belt bar).

Existing columns `name`, `description`, `level`, `gi`, `image_url` are unchanged. The `gi` boolean still distinguishes Gi BJJ from No-Gi BJJ at the display level — both have `discipline = 'bjj'`.

`types/supabase.ts` must be updated to reflect the 5 new columns in `class_types.Row` and `class_types.Insert`.

---

## Section 2: Admin Editing

### 2a — Extend `ClassTypeForm` (or inline edit in `ClassTypeTable`)

Read `components/admin/ClassTypeTable.tsx` before editing to understand the existing form structure. Add 4 new fields to the existing class type edit UI:

| Field | UI Control | Notes |
|---|---|---|
| `discipline` | `<select>` | Options: `bjj` / `wrestle_jitsu` / `kids_bjj`. Set once at creation. |
| `value_proposition` | `<textarea rows={2}>` | Max ~200 chars. |
| `benefits` | Dynamic list | Add/remove text inputs. Serialised as JSON array on save. |
| `sessions_per_week` | `<input type="number">` | Optional. |
| `sort_order` | `<input type="number">` | Integer, default 0. |

### 2b — Update server action

`app/actions/class-types.ts` (or wherever `upsertClassType` lives) — add the 5 new fields to the upsert payload. Add `revalidatePath('/programme')` on success.

### 2c — Seed data (migration step)

After the migration, set initial values for the 4 existing class types via SQL:

```sql
-- Gi BJJ
UPDATE class_types SET discipline = 'bjj', sort_order = 1,
  value_proposition = 'Das klassische Jiu-Jitsu mit Kimono — technisch, strategisch, vollständig.',
  benefits = '["Technik & Kontrolle","Grip-Fighting","Competition-Training","Alle Niveaus"]',
  sessions_per_week = 14
WHERE gi = true AND level != 'kids';

-- No-Gi BJJ
UPDATE class_types SET discipline = 'bjj', sort_order = 2,
  value_proposition = 'Grappling ohne Kimono — explosiver, schneller, näher am MMA.',
  benefits = '["Submission Wrestling","Scrambles & Athletik","No-Uniform","Schneller Einstieg"]',
  sessions_per_week = 10
WHERE gi = false AND level != 'kids';

-- Kids
UPDATE class_types SET discipline = 'kids_bjj', sort_order = 4,
  value_proposition = 'Selbstverteidigung, Disziplin und Teamgeist — spielerisch für Kinder von 5–14.',
  benefits = '["5–14 Jahre","Sicherheit & Selbstvertrauen","Motorik & Fitness","Eigenes Gürtelsystem"]',
  sessions_per_week = 4
WHERE level = 'kids';

-- Wrestle Jitsu (match by name if no other distinguisher)
UPDATE class_types SET discipline = 'wrestle_jitsu', sort_order = 3,
  value_proposition = 'Takedowns, Clinch und Bodenkontrolle — das fehlende Fundament deines Grapplings.',
  benefits = '["Takedown-Technik","Clinch & Wrestling","Ergänzt Gi & No-Gi","Alle Levels"]',
  sessions_per_week = 6
WHERE name ILIKE '%wrestle%' OR name ILIKE '%wrestling%';
-- NOTE: If Wrestle Jitsu class type has a different name, adjust this WHERE clause.
```

---

## Section 3: Public Page

### 3a — `app/(public)/programme/page.tsx`

Replace the current hardcoded content with a DB query:

```ts
const { data: programmes } = await supabase
  .from('class_types')
  .select('id, name, description, value_proposition, benefits, sessions_per_week, sort_order, discipline, gi, image_url')
  .order('sort_order', { ascending: true })
```

Render a `<ProgrammeSection>` for each row. Page is a Server Component — no client JS needed.

### 3b — `components/public/ProgrammeSection.tsx`

Full-width discipline section. Props:

```ts
interface Props {
  programme: {
    id: string
    name: string
    description: string | null
    value_proposition: string | null
    benefits: string[]
    sessions_per_week: number | null
    discipline: 'bjj' | 'wrestle_jitsu' | 'kids_bjj'
    gi: boolean
    image_url: string | null
  }
  index: number  // for alternating bg
}
```

**Layout (top to bottom):**

1. **Discipline tag** — `font-mono`, 10px, uppercase, crimson, letter-spacing 0.18em. Gi BJJ shows `GI BRAZILIAN JIU-JITSU`, No-Gi shows `NO-GI SUBMISSION GRAPPLING`, Wrestle Jitsu shows `WRESTLE JITSU`, Kids shows `KIDS BJJ · 5–14 JAHRE`.
2. **Headline** — `programme.name` in Archivo Narrow 900, clamp(36px, 6vw, 80px), uppercase, chalk.
3. **Value proposition** — `programme.value_proposition` in Newsreader italic, 17–18px, muted. Hidden if null.
4. **Belt progression** — renders `<AdultBeltBar />` when `discipline === 'bjj'`, `<KidsBeltBar />` when `discipline === 'kids_bjj'`, nothing when `discipline === 'wrestle_jitsu'`. Wrestle Jitsu gets a left-border crimson accent instead (`border-left: 3px solid #dc2626`).
5. **Benefits pills** — flex row of `programme.benefits` strings, each in a small mono-uppercase pill (`border: 1px solid rgba(245,245,240,0.12)`, `px-3 py-1`, 10px, chalk).
6. **Stats row** — `{sessions_per_week} × WOCHE` in mono bold if set.
7. **CTA** — `Probetraining buchen →` button linking to `/trial`, crimson bg.

**Background alternation:** `index % 2 === 0 ? '#0a0a0a' : '#111110'`. Max-width container `1200px` centred, padding `80px 24px`.

**Wrestle Jitsu visual accent:** The entire section gets `border-left: 3px solid #dc2626` on a left-side decoration element to signal "different discipline."

### 3c — `components/public/AdultBeltBar.tsx`

Horizontal belt progression for Gi and No-Gi BJJ.

```ts
const ADULT_BELTS = [
  { name: 'Weiß',    color: '#e8e4d9' },
  { name: 'Blau',    color: '#1e3a5f' },
  { name: 'Lila',    color: '#4c1d95' },
  { name: 'Braun',   color: '#5a3a22' },
  { name: 'Schwarz', color: '#0a0a0a', border: '1px solid rgba(245,245,240,0.25)' },
]
```

Layout: 5 colored segments (`height: 8px`, `flex: 1`, `border-radius: 2px`) with belt names below in 9px mono uppercase muted. Crimson arrows (`→`) between segments.

### 3d — `components/public/KidsBeltBar.tsx`

Horizontal belt progression for Kids BJJ. Visually distinct — lighter palette, labeled "Gürtelweg Kinder."

```ts
const KIDS_BELTS = [
  { name: 'Weiß',   color: '#e8e4d9' },
  { name: 'Grau',   color: '#9ca3af' },
  { name: 'Gelb',   color: '#d4b800' },
  { name: 'Orange', color: '#f97316' },
  { name: 'Grün',   color: '#16a34a' },
]
```

Same structure as AdultBeltBar but labeled `GÜRTELWEG KINDER` above. This visually communicates that the kids system is entirely separate from the adult BJJ system.

---

## Files to Create

| File | Purpose |
|---|---|
| `components/public/ProgrammeSection.tsx` | Full-width discipline block |
| `components/public/AdultBeltBar.tsx` | Gi/No-Gi 5-belt progression |
| `components/public/KidsBeltBar.tsx` | Kids 5-color progression |

## Files to Modify

| File | Change |
|---|---|
| `types/supabase.ts` | Add 5 new columns to `class_types.Row` / `Insert` |
| `app/(public)/programme/page.tsx` | Replace hardcoded content with DB query + `ProgrammeSection` |
| `components/admin/ClassTypeTable.tsx` | Add 5 new fields to the edit form |
| `app/actions/class-types.ts` (verify filename at implementation) | Add new fields to upsert payload + `revalidatePath('/programme')` |

## Files Untouched

| File | Reason |
|---|---|
| `components/public/ProgramsGrid.tsx` | Still used on homepage — left alone |
| `app/(public)/page.tsx` | Homepage unchanged |

---

## Constraints

- No new DB tables. No new server actions (extend existing).
- No new admin pages (extend existing class type form).
- `ProgramsGrid.tsx` on the homepage is **not** updated — separate task if desired.
- Belt colors use existing CSS variables where possible (`--belt-white`, `--belt-blue`, `--belt-purple`, `--belt-brown`, `--belt-black`).
- Seed SQL is part of the migration task — owner can override values in admin.
