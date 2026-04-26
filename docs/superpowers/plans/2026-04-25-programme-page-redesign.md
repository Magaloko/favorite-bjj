# Programme Page Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the hardcoded `/programme` page with a DB-driven, CMS-editable discipline showcase — stacked full-width sections with separate belt progressions for Gi/No-Gi (adult) vs. Kids, Wrestle Jitsu as its own sport.

**Architecture:** Extend `class_types` table with 5 marketing fields (`value_proposition`, `benefits`, `sessions_per_week`, `sort_order`, `discipline`). Owner edits via the existing admin class type form. Public page queries DB and renders `ProgrammeSection` per discipline.

**Tech Stack:** Next.js 15 App Router, Supabase PostgreSQL, Zod, inline styles matching existing design tokens (Archivo Narrow, JetBrains Mono, Newsreader; `#0a0a0a`/`#dc2626` palette).

---

## File Structure

**Create:**
- `components/public/AdultBeltBar.tsx` — 5-segment horizontal belt bar for Gi/No-Gi BJJ
- `components/public/KidsBeltBar.tsx` — 5-segment kids belt bar (white→gray→yellow→orange→green)
- `components/public/ProgrammeSection.tsx` — full-width stacked section for one discipline

**Modify:**
- `types/supabase.ts` — add 5 new columns to `class_types.Row` and `class_types.Insert`
- `app/actions/class-types.schema.ts` — add 5 new fields to `classTypeSchema`
- `app/actions/class-types.ts` — add new fields to `ClassTypeData` + upsert payload + `revalidatePath('/programme')`
- `components/admin/ClassTypeTable.tsx` — add 5 new form fields to the class type edit form
- `app/(public)/programme/page.tsx` — replace `<ProgramsGrid />` with DB query + `<ProgrammeSection>`

**Untouched:**
- `components/public/ProgramsGrid.tsx` — still used on homepage, leave it alone

---

## Task 1: DB Migration

**Files:**
- Run SQL in Supabase dashboard → `https://supabase.com/dashboard/project/qoufkjnjeqservqezkcs/sql/new`

- [ ] **Step 1: Run migration SQL**

```sql
ALTER TABLE class_types
  ADD COLUMN IF NOT EXISTS value_proposition TEXT,
  ADD COLUMN IF NOT EXISTS benefits JSONB NOT NULL DEFAULT '[]',
  ADD COLUMN IF NOT EXISTS sessions_per_week INT,
  ADD COLUMN IF NOT EXISTS sort_order INT NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discipline TEXT NOT NULL DEFAULT 'bjj'
    CHECK (discipline IN ('bjj', 'wrestle_jitsu', 'kids_bjj'));
```

- [ ] **Step 2: Verify columns exist**

```sql
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'class_types'
  AND column_name IN ('value_proposition','benefits','sessions_per_week','sort_order','discipline');
```

Expected: 5 rows returned.

- [ ] **Step 3: Seed initial content**

```sql
-- Gi BJJ (gi = true, not kids)
UPDATE class_types
SET discipline = 'bjj', sort_order = 1,
    value_proposition = 'Das klassische Jiu-Jitsu mit Kimono — technisch, strategisch, vollständig.',
    benefits = '["Technik & Kontrolle","Grip-Fighting","Competition-Training","Alle Niveaus"]',
    sessions_per_week = 14
WHERE gi = true AND level != 'kids';

-- No-Gi BJJ (gi = false, not kids)
UPDATE class_types
SET discipline = 'bjj', sort_order = 2,
    value_proposition = 'Grappling ohne Kimono — explosiver, schneller, näher am MMA.',
    benefits = '["Submission Wrestling","Scrambles & Athletik","No-Uniform","Schneller Einstieg"]',
    sessions_per_week = 10
WHERE gi = false AND level != 'kids';

-- Wrestle Jitsu (adjust WHERE if name differs)
UPDATE class_types
SET discipline = 'wrestle_jitsu', sort_order = 3,
    value_proposition = 'Takedowns, Clinch und Bodenkontrolle — das fehlende Fundament deines Grapplings.',
    benefits = '["Takedown-Technik","Clinch & Wrestling","Ergänzt Gi & No-Gi","Alle Levels"]',
    sessions_per_week = 6
WHERE name ILIKE '%wrestle%' OR name ILIKE '%wrestling%';

-- Kids BJJ
UPDATE class_types
SET discipline = 'kids_bjj', sort_order = 4,
    value_proposition = 'Selbstverteidigung, Disziplin und Teamgeist — spielerisch für Kinder von 5–14.',
    benefits = '["5–14 Jahre","Sicherheit & Selbstvertrauen","Motorik & Fitness","Eigenes Gürtelsystem"]',
    sessions_per_week = 4
WHERE level = 'kids';
```

- [ ] **Step 4: Verify data**

```sql
SELECT name, discipline, sort_order, sessions_per_week, benefits
FROM class_types ORDER BY sort_order;
```

Expected: 4 rows with discipline, sort_order, and benefits populated.

---

## Task 2: Update TypeScript Types

**Files:**
- Modify: `types/supabase.ts` — `class_types` block
- Modify: `app/actions/class-types.schema.ts` — `classTypeSchema`
- Modify: `app/actions/class-types.ts` — `ClassTypeData` type

- [ ] **Step 1: Update `types/supabase.ts`**

Find the `class_types` block. Change it to:

```ts
class_types: {
  Row: {
    id: string
    name: string
    description: string | null
    level: 'beginner' | 'all' | 'advanced' | 'kids'
    gi: boolean
    image_url: string | null
    value_proposition: string | null
    benefits: string[]
    sessions_per_week: number | null
    sort_order: number
    discipline: 'bjj' | 'wrestle_jitsu' | 'kids_bjj'
  }
  Insert: {
    id?: string
    name: string
    description?: string | null
    level?: 'beginner' | 'all' | 'advanced' | 'kids'
    gi?: boolean
    image_url?: string | null
    value_proposition?: string | null
    benefits?: string[]
    sessions_per_week?: number | null
    sort_order?: number
    discipline?: 'bjj' | 'wrestle_jitsu' | 'kids_bjj'
  }
  Update: Partial<Database['public']['Tables']['class_types']['Insert']>
  Relationships: []
}
```

- [ ] **Step 2: Update `app/actions/class-types.schema.ts`**

Read the file first. Then add 5 new fields to the existing `classTypeSchema` object:

```ts
// Add these fields to the existing z.object({...}):
value_proposition: z.string().max(300).nullable().optional(),
benefits: z.array(z.string().max(100)).max(6).default([]),
sessions_per_week: z.number().int().positive().nullable().optional(),
sort_order: z.number().int().default(0),
discipline: z.enum(['bjj', 'wrestle_jitsu', 'kids_bjj']).default('bjj'),
```

- [ ] **Step 3: Run TypeScript check**

```bash
cd D:\favorite-bjj && npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add types/supabase.ts app/actions/class-types.schema.ts
git commit -m "feat(programme): add marketing columns to class_types types and schema"
```

---

## Task 3: Update `upsertClassType` Server Action

**Files:**
- Modify: `app/actions/class-types.ts`

- [ ] **Step 1: Read the file**

Read `D:\favorite-bjj\app\actions\class-types.ts` fully before editing.

- [ ] **Step 2: Update `ClassTypeData` type**

If `ClassTypeData` is defined in this file (not inferred from schema), add the 5 new fields:

```ts
export type ClassTypeData = {
  id?: string
  name: string
  description?: string | null
  level: 'beginner' | 'all' | 'advanced' | 'kids'
  gi: boolean
  image_url?: string | null
  // NEW:
  value_proposition?: string | null
  benefits?: string[]
  sessions_per_week?: number | null
  sort_order?: number
  discipline?: 'bjj' | 'wrestle_jitsu' | 'kids_bjj'
}
```

If `ClassTypeData` is `z.infer<typeof classTypeSchema>`, skip this step — the type is auto-derived from the schema.

- [ ] **Step 3: Update upsert payload**

In the `upsertClassType` function, find the `.upsert({...})` call and add the 5 new fields:

```ts
const { error } = await supabase.from('class_types').upsert({
  // existing fields:
  ...(parsed.data.id ? { id: parsed.data.id } : {}),
  name: parsed.data.name,
  description: parsed.data.description?.trim() || null,
  level: parsed.data.level,
  gi: parsed.data.gi,
  image_url: parsed.data.image_url ?? null,
  // NEW:
  value_proposition: parsed.data.value_proposition?.trim() || null,
  benefits: parsed.data.benefits ?? [],
  sessions_per_week: parsed.data.sessions_per_week ?? null,
  sort_order: parsed.data.sort_order ?? 0,
  discipline: parsed.data.discipline ?? 'bjj',
})
```

- [ ] **Step 4: Add `revalidatePath('/programme')`**

Find the `revalidatePath` calls at the bottom of `upsertClassType`. Add:

```ts
revalidatePath('/programme')
```

alongside the existing `revalidatePath('/admin/einstellungen')` and `revalidatePath('/admin/klassen')`.

- [ ] **Step 5: TypeScript check**

```bash
cd D:\favorite-bjj && npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add app/actions/class-types.ts
git commit -m "feat(programme): extend upsertClassType with marketing fields"
```

---

## Task 4: Update Admin Form in `ClassTypeTable.tsx`

**Files:**
- Modify: `components/admin/ClassTypeTable.tsx`

- [ ] **Step 1: Read the file**

Read `D:\favorite-bjj\components\admin\ClassTypeTable.tsx` fully before editing. Identify:
- Where `ClassTypeForm` is defined (same file or imported)
- Current form fields and their state management pattern
- How `initial` prop is used to pre-populate form state

- [ ] **Step 2: Add new state fields to the form**

In the `ClassTypeForm` component (wherever it lives), add state for the 5 new fields alongside the existing state:

```ts
const [discipline, setDiscipline] = useState<'bjj' | 'wrestle_jitsu' | 'kids_bjj'>(
  initial?.discipline ?? 'bjj'
)
const [valueProp, setValueProp] = useState(initial?.value_proposition ?? '')
const [benefits, setBenefits] = useState<string[]>(initial?.benefits ?? [])
const [sessionsPerWeek, setSessionsPerWeek] = useState<string>(
  initial?.sessions_per_week?.toString() ?? ''
)
const [sortOrder, setSortOrder] = useState<string>(
  initial?.sort_order?.toString() ?? '0'
)
```

- [ ] **Step 3: Add form fields to the JSX**

Add these fields to the form JSX, following the existing field style (labels, inputs, spacing):

```tsx
{/* Discipline */}
<div>
  <label style={{ display: 'block', marginBottom: 4, fontSize: 11, fontFamily: 'var(--f-mono)', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#9a9a96' }}>
    Disziplin
  </label>
  <select
    value={discipline}
    onChange={e => setDiscipline(e.target.value as 'bjj' | 'wrestle_jitsu' | 'kids_bjj')}
    style={{ width: '100%', background: '#111', border: '1px solid rgba(245,245,240,0.12)', color: '#f5f5f0', padding: '8px 12px', fontFamily: 'var(--f-mono)', fontSize: 12 }}
  >
    <option value="bjj">BJJ (Gi & No-Gi)</option>
    <option value="wrestle_jitsu">Wrestle Jitsu</option>
    <option value="kids_bjj">Kids BJJ</option>
  </select>
</div>

{/* Value Proposition */}
<div>
  <label style={{ display: 'block', marginBottom: 4, fontSize: 11, fontFamily: 'var(--f-mono)', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#9a9a96' }}>
    Value Proposition
  </label>
  <textarea
    rows={2}
    maxLength={300}
    value={valueProp}
    onChange={e => setValueProp(e.target.value)}
    placeholder="Ein Satz: warum dieses Programm?"
    style={{ width: '100%', background: '#111', border: '1px solid rgba(245,245,240,0.12)', color: '#f5f5f0', padding: '8px 12px', fontFamily: 'var(--f-sans)', fontSize: 13, resize: 'vertical' }}
  />
</div>

{/* Benefits */}
<div>
  <label style={{ display: 'block', marginBottom: 4, fontSize: 11, fontFamily: 'var(--f-mono)', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#9a9a96' }}>
    Benefits (max 6)
  </label>
  {benefits.map((b, i) => (
    <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
      <input
        value={b}
        onChange={e => {
          const next = [...benefits]
          next[i] = e.target.value
          setBenefits(next)
        }}
        maxLength={100}
        style={{ flex: 1, background: '#111', border: '1px solid rgba(245,245,240,0.12)', color: '#f5f5f0', padding: '6px 10px', fontFamily: 'var(--f-sans)', fontSize: 13 }}
      />
      <button type="button" onClick={() => setBenefits(benefits.filter((_, j) => j !== i))}
        style={{ color: '#dc2626', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, padding: '0 4px' }}>
        ×
      </button>
    </div>
  ))}
  {benefits.length < 6 && (
    <button type="button" onClick={() => setBenefits([...benefits, ''])}
      style={{ fontSize: 11, fontFamily: 'var(--f-mono)', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#dc2626', background: 'none', border: '1px solid rgba(220,38,38,0.3)', padding: '4px 10px', cursor: 'pointer' }}>
      + Benefit
    </button>
  )}
</div>

{/* Sessions per week */}
<div>
  <label style={{ display: 'block', marginBottom: 4, fontSize: 11, fontFamily: 'var(--f-mono)', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#9a9a96' }}>
    Einheiten / Woche
  </label>
  <input
    type="number"
    min={1}
    max={30}
    value={sessionsPerWeek}
    onChange={e => setSessionsPerWeek(e.target.value)}
    placeholder="z.B. 14"
    style={{ width: '100%', background: '#111', border: '1px solid rgba(245,245,240,0.12)', color: '#f5f5f0', padding: '8px 12px', fontFamily: 'var(--f-mono)', fontSize: 13 }}
  />
</div>

{/* Sort order */}
<div>
  <label style={{ display: 'block', marginBottom: 4, fontSize: 11, fontFamily: 'var(--f-mono)', letterSpacing: '0.1em', textTransform: 'uppercase', color: '#9a9a96' }}>
    Reihenfolge
  </label>
  <input
    type="number"
    min={0}
    value={sortOrder}
    onChange={e => setSortOrder(e.target.value)}
    style={{ width: '100%', background: '#111', border: '1px solid rgba(245,245,240,0.12)', color: '#f5f5f0', padding: '8px 12px', fontFamily: 'var(--f-mono)', fontSize: 13 }}
  />
</div>
```

- [ ] **Step 4: Include new fields in the form submit call**

Find where `upsertClassType(...)` is called in the form submit handler. Add the new fields:

```ts
await upsertClassType({
  // existing fields:
  ...(initial?.id ? { id: initial.id } : {}),
  name,
  description,
  level,
  gi,
  image_url,
  // NEW:
  discipline,
  value_proposition: valueProp.trim() || null,
  benefits: benefits.filter(b => b.trim() !== ''),
  sessions_per_week: sessionsPerWeek ? parseInt(sessionsPerWeek, 10) : null,
  sort_order: parseInt(sortOrder, 10) || 0,
})
```

- [ ] **Step 5: TypeScript check**

```bash
cd D:\favorite-bjj && npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 6: Commit**

```bash
git add components/admin/ClassTypeTable.tsx
git commit -m "feat(programme): add marketing fields to class type admin form"
```

---

## Task 5: Create `AdultBeltBar` Component

**Files:**
- Create: `components/public/AdultBeltBar.tsx`

- [ ] **Step 1: Create the component**

```tsx
// components/public/AdultBeltBar.tsx
const ADULT_BELTS = [
  { name: 'Weiß',    color: 'var(--belt-white)' },
  { name: 'Blau',    color: 'var(--belt-blue)' },
  { name: 'Lila',    color: 'var(--belt-purple)' },
  { name: 'Braun',   color: 'var(--belt-brown)' },
  { name: 'Schwarz', color: 'var(--belt-black)', outline: '1px solid rgba(245,245,240,0.25)' },
]

export function AdultBeltBar() {
  return (
    <div style={{ marginBottom: 0 }}>
      <p style={{
        fontFamily: 'var(--f-mono)',
        fontSize: 9,
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
        color: '#6b6b68',
        marginBottom: 12,
        marginTop: 0,
      }}>
        Gürtelweg Adult
      </p>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        {ADULT_BELTS.map((belt, i) => (
          <div key={belt.name} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                height: 8,
                width: 48,
                background: belt.color,
                outline: belt.outline,
                borderRadius: 2,
                marginBottom: 6,
              }} />
              <p style={{
                fontFamily: 'var(--f-mono)',
                fontSize: 8,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#6b6b68',
                margin: 0,
              }}>
                {belt.name}
              </p>
            </div>
            {i < ADULT_BELTS.length - 1 && (
              <span style={{ color: '#dc2626', fontSize: 12, lineHeight: '8px', marginTop: 0, paddingTop: 0 }}>
                →
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: TypeScript check**

```bash
cd D:\favorite-bjj && npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/public/AdultBeltBar.tsx
git commit -m "feat(programme): add AdultBeltBar component"
```

---

## Task 6: Create `KidsBeltBar` Component

**Files:**
- Create: `components/public/KidsBeltBar.tsx`

- [ ] **Step 1: Create the component**

```tsx
// components/public/KidsBeltBar.tsx
const KIDS_BELTS = [
  { name: 'Weiß',   color: '#e8e4d9' },
  { name: 'Grau',   color: '#9ca3af' },
  { name: 'Gelb',   color: '#d4b800' },
  { name: 'Orange', color: '#f97316' },
  { name: 'Grün',   color: '#16a34a' },
]

export function KidsBeltBar() {
  return (
    <div style={{ marginBottom: 0 }}>
      <p style={{
        fontFamily: 'var(--f-mono)',
        fontSize: 9,
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
        color: '#6b6b68',
        marginBottom: 12,
        marginTop: 0,
      }}>
        Gürtelweg Kinder
      </p>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        {KIDS_BELTS.map((belt, i) => (
          <div key={belt.name} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                height: 8,
                width: 48,
                background: belt.color,
                borderRadius: 2,
                marginBottom: 6,
              }} />
              <p style={{
                fontFamily: 'var(--f-mono)',
                fontSize: 8,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#6b6b68',
                margin: 0,
              }}>
                {belt.name}
              </p>
            </div>
            {i < KIDS_BELTS.length - 1 && (
              <span style={{ color: '#dc2626', fontSize: 12, lineHeight: '8px' }}>
                →
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: TypeScript check**

```bash
cd D:\favorite-bjj && npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/public/KidsBeltBar.tsx
git commit -m "feat(programme): add KidsBeltBar component"
```

---

## Task 7: Create `ProgrammeSection` Component

**Files:**
- Create: `components/public/ProgrammeSection.tsx`

- [ ] **Step 1: Create the component**

```tsx
// components/public/ProgrammeSection.tsx
import { AdultBeltBar } from './AdultBeltBar'
import { KidsBeltBar } from './KidsBeltBar'

export interface ProgrammeRow {
  id: string
  name: string
  description: string | null
  value_proposition: string | null
  benefits: string[]
  sessions_per_week: number | null
  discipline: 'bjj' | 'wrestle_jitsu' | 'kids_bjj'
  gi: boolean
  image_url: string | null
  sort_order: number
}

interface Props {
  programme: ProgrammeRow
  index: number
}

export function ProgrammeSection({ programme, index }: Props) {
  const bg = index % 2 === 0 ? '#0a0a0a' : '#111110'

  const disciplineTag =
    programme.discipline === 'kids_bjj'
      ? 'KIDS BJJ · 5–14 JAHRE'
      : programme.discipline === 'wrestle_jitsu'
      ? 'WRESTLE JITSU'
      : programme.gi
      ? 'GI BRAZILIAN JIU-JITSU'
      : 'NO-GI SUBMISSION GRAPPLING'

  return (
    <section style={{ background: bg, padding: '80px 24px' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        {/* Wrestle Jitsu left-border accent */}
        {programme.discipline === 'wrestle_jitsu' && (
          <div style={{ width: 3, height: 56, background: '#dc2626', marginBottom: 28 }} />
        )}

        {/* Red accent bar (non-wrestle) */}
        {programme.discipline !== 'wrestle_jitsu' && (
          <div style={{ width: 18, height: 2, background: '#dc2626', marginBottom: 16 }} />
        )}

        {/* Discipline tag */}
        <p style={{
          fontFamily: 'var(--f-mono)',
          fontSize: 10,
          letterSpacing: '0.18em',
          textTransform: 'uppercase',
          color: '#dc2626',
          margin: '0 0 14px',
        }}>
          {disciplineTag}
        </p>

        {/* Headline */}
        <h2 style={{
          fontFamily: 'var(--f-display)',
          fontWeight: 900,
          fontSize: 'clamp(36px, 6vw, 80px)',
          textTransform: 'uppercase',
          letterSpacing: '-0.02em',
          color: '#f5f5f0',
          margin: '0 0 20px',
          lineHeight: 1,
        }}>
          {programme.name}
        </h2>

        {/* Value proposition */}
        {programme.value_proposition && (
          <p style={{
            fontFamily: 'var(--f-serif)',
            fontStyle: 'italic',
            fontSize: 18,
            color: '#9a9a96',
            maxWidth: 600,
            lineHeight: 1.65,
            margin: '0 0 36px',
          }}>
            {programme.value_proposition}
          </p>
        )}

        {/* Belt progression */}
        {programme.discipline === 'bjj' && (
          <div style={{ marginBottom: 36 }}>
            <AdultBeltBar />
          </div>
        )}
        {programme.discipline === 'kids_bjj' && (
          <div style={{ marginBottom: 36 }}>
            <KidsBeltBar />
          </div>
        )}

        {/* Benefits pills */}
        {programme.benefits.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 28 }}>
            {programme.benefits.map(b => (
              <span key={b} style={{
                fontFamily: 'var(--f-mono)',
                fontSize: 10,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: '#f5f5f0',
                border: '1px solid rgba(245,245,240,0.12)',
                padding: '6px 14px',
                borderRadius: 2,
              }}>
                {b}
              </span>
            ))}
          </div>
        )}

        {/* Sessions stat */}
        {programme.sessions_per_week != null && (
          <p style={{
            fontFamily: 'var(--f-mono)',
            fontSize: 11,
            letterSpacing: '0.15em',
            textTransform: 'uppercase',
            color: '#6b6b68',
            margin: '0 0 32px',
          }}>
            {programme.sessions_per_week} × Woche
          </p>
        )}

        {/* CTA */}
        <a
          href="/trial"
          style={{
            display: 'inline-block',
            background: '#dc2626',
            color: '#f5f5f0',
            fontFamily: 'var(--f-mono)',
            fontSize: 11,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            padding: '14px 28px',
            textDecoration: 'none',
            fontWeight: 700,
          }}
        >
          Probetraining buchen →
        </a>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: TypeScript check**

```bash
cd D:\favorite-bjj && npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/public/ProgrammeSection.tsx
git commit -m "feat(programme): add ProgrammeSection component"
```

---

## Task 8: Update `/programme` Public Page

**Files:**
- Modify: `app/(public)/programme/page.tsx`

- [ ] **Step 1: Read the current file**

Read `D:\favorite-bjj\app\(public)\programme\page.tsx` fully.

- [ ] **Step 2: Replace with DB-driven version**

Replace the entire file contents:

```tsx
// app/(public)/programme/page.tsx
import { createClient } from '@/lib/supabase/server'
import { ProgrammeSection, type ProgrammeRow } from '@/components/public/ProgrammeSection'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Programme | Favorite BJJ',
  description: 'Gi, No-Gi, Wrestle Jitsu und Kids — alle Programme der Favorite BJJ Academy Wien.',
}

export default async function ProgrammePage() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('class_types')
    .select('id, name, description, value_proposition, benefits, sessions_per_week, sort_order, discipline, gi, image_url')
    .order('sort_order', { ascending: true })

  const programmes: ProgrammeRow[] = (data ?? []).map(p => ({
    id: p.id,
    name: p.name,
    description: p.description,
    value_proposition: p.value_proposition,
    benefits: Array.isArray(p.benefits) ? p.benefits : [],
    sessions_per_week: p.sessions_per_week,
    discipline: (p.discipline as ProgrammeRow['discipline']) ?? 'bjj',
    gi: p.gi,
    image_url: p.image_url,
    sort_order: p.sort_order ?? 0,
  }))

  return (
    <main>
      {/* Hero header */}
      <section style={{ background: '#0a0a0a', padding: '80px 24px 64px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{ width: 18, height: 2, background: '#dc2626' }} />
            <p style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#dc2626', margin: 0 }}>
              Programme · Classes
            </p>
          </div>
          <h1 style={{
            fontFamily: 'var(--f-display)',
            fontWeight: 900,
            fontSize: 'clamp(40px, 7vw, 96px)',
            textTransform: 'uppercase',
            letterSpacing: '-0.02em',
            color: '#f5f5f0',
            margin: '0 0 20px',
            lineHeight: 1,
          }}>
            Unsere Programme
          </h1>
          <p style={{
            fontFamily: 'var(--f-serif)',
            fontStyle: 'italic',
            fontSize: 18,
            color: '#9a9a96',
            maxWidth: 560,
            lineHeight: 1.65,
            margin: 0,
          }}>
            Vom ersten Armbar bis zur Wettkampfvorbereitung — unsere Klassen decken jeden Punkt deines Jiu-Jitsu-Wegs ab.
          </p>
        </div>
      </section>

      {/* Programme sections */}
      {programmes.map((programme, index) => (
        <ProgrammeSection key={programme.id} programme={programme} index={index} />
      ))}

      {/* CTA footer */}
      <section style={{ background: '#111110', padding: '80px 24px', borderTop: '1px solid rgba(245,245,240,0.06)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
          <p style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#dc2626', marginBottom: 16 }}>
            Erste Woche gratis
          </p>
          <h2 style={{
            fontFamily: 'var(--f-display)',
            fontWeight: 900,
            fontSize: 'clamp(28px, 4vw, 52px)',
            textTransform: 'uppercase',
            color: '#f5f5f0',
            margin: '0 0 24px',
          }}>
            Komm einfach vorbei
          </h2>
          <a
            href="/trial"
            style={{
              display: 'inline-block',
              background: '#dc2626',
              color: '#f5f5f0',
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              padding: '16px 36px',
              textDecoration: 'none',
              fontWeight: 700,
            }}
          >
            1 Woche Probetraining →
          </a>
        </div>
      </section>
    </main>
  )
}
```

- [ ] **Step 3: TypeScript check**

```bash
cd D:\favorite-bjj && npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4: Commit and push**

```bash
git add app/\(public\)/programme/page.tsx
git commit -m "feat(programme): replace hardcoded page with DB-driven ProgrammeSection layout"
git push origin main
```

---

## Self-Review

**Spec coverage:**
- ✅ Section 1 (DB migration + seed) → Task 1
- ✅ Section 2a (admin form fields) → Task 4
- ✅ Section 2b (server action) → Task 3
- ✅ Section 2c (seed data) → Task 1 Step 3
- ✅ Section 3a (public page query) → Task 8
- ✅ Section 3b (ProgrammeSection) → Task 7
- ✅ Section 3c (AdultBeltBar) → Task 5
- ✅ Section 3d (KidsBeltBar) → Task 6
- ✅ TypeScript types → Task 2

**Type consistency:**
- `ProgrammeRow` defined in Task 7 (`ProgrammeSection.tsx`), imported in Task 8 (`programme/page.tsx`) ✅
- `benefits: string[]` in `ProgrammeRow` → mapped with `Array.isArray(p.benefits) ? p.benefits : []` in Task 8 ✅
- `discipline: 'bjj' | 'wrestle_jitsu' | 'kids_bjj'` consistent across Tasks 2, 3, 4, 7, 8 ✅
- `AdultBeltBar` and `KidsBeltBar` imported in `ProgrammeSection` (Tasks 5, 6) ✅

**Placeholder scan:** None found. All steps have complete code. ✅
