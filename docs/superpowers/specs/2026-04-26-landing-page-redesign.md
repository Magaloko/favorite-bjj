# Landing Page Redesign — Design Spec

## Goal

Redesign the public landing page with a conversion-optimised funnel structure, a new navbar layout (icon + centered wordmark + Timer link), a live countdown strip for the next class, dynamic Hero widget with real schedule data, and compact pricing with admin-configurable enrollment fee.

## Architecture

The page remains a Next.js 15 App Router server component. New client islands are introduced only where live interactivity is needed (countdown, Hero widget). All schedule data is computed once on the server and passed down as props. The navbar is modified in-place; no route-group changes are needed.

## Tech Stack

- Next.js 15 App Router, React 19, TypeScript
- Supabase (gym_settings table extension for enrollment_fee)
- Inline-style dark design system: `var(--f-display)`, `var(--f-mono)`, `#dc2626`, `#f5f5f0`
- No new dependencies

---

## 1. Landing Page Section Order

`app/(public)/page.tsx` renders sections in this exact order:

```
<CountdownStrip />         ← new, static, just below navbar offset
<Hero />                   ← existing, made dynamic
<StatsBar />
<ProgramsGrid />
<ScheduleWidget />
<LandingPricing />         ← compact + enrollment fee
<CoachSection />
<TournamentSection />
<QuizSection />
<BlogSection />
<InstagramSection />
<TrialCTA />
```

`DirectionsSection` is removed. The page already has `paddingTop: 64px` from the fixed navbar; `CountdownStrip` sits immediately below that offset (not sticky).

---

## 2. Navbar Redesign

**File:** `components/public/NavBar.tsx`

### Desktop layout (3-column flex, height 64px)

```
[logo-icon.svg ~34px]   |   FAVORITE · JIU JITSU ACADEMY   |   [Links] [Timer] [Lang] [Login] [Trial]
       left                          center (absolute)                       right
```

- **Left:** `<Image src="/logo-icon.svg">` at height 34px, links to `/`
- **Center (absolute positioned):** CSS wordmark — two lines:
  - Line 1: `"FAVORITE"` — `var(--f-display)`, `font-weight: 900`, `font-size: 15px`, `letter-spacing: 0.25em`, `color: transparent`, `-webkit-text-stroke: 1px #f5f5f0` (outlined style)
  - Line 2: `"JIU JITSU ACADEMY"` — `var(--f-mono)`, `font-size: 8px`, `letter-spacing: 0.3em`, `color: #dc2626`, `text-transform: uppercase`
  - Entire wordmark is a `<Link href="/">` block, centered via `position: absolute; left: 50%; transform: translateX(-50%)`
- **Right:** existing nav links + new `Timer` link + Lang + Login + Trial CTA
  - Timer link: `{ href: '/timer', label: 'TIMER' }` with a `⏱` prefix icon, same mono style as other links

### Mobile

- Left: `logo-icon.svg` (34px)
- Center wordmark: hidden (`display: none` on mobile)
- Right: hamburger
- Drawer: unchanged, Timer link added to drawer nav links list

### i18n

Add `timer: 'Timer'` to the navbar translation keys for both `de` and `en`.

---

## 3. CountdownStrip

**File:** `components/public/CountdownStrip.tsx` (new)

A static 44px-tall strip rendered in `page.tsx` immediately after the navbar spacer, before `<Hero>`.

### Data shape passed from server

```ts
interface NextClassInfo {
  name: string        // e.g. "Gi All-Level"
  startsAt: Date      // absolute datetime of next occurrence
  endsAt: Date
  isLive: boolean     // true if current time is between startsAt and endsAt
}
```

### Server helper

`lib/schedule.ts` gets a new exported function:

```ts
export function getNextClass(schedule: WeekSchedule): NextClassInfo | null
```

Logic:
1. Get current Vienna time (`Europe/Vienna` timezone)
2. Iterate through the week's sessions ordered by day+time
3. Find the first session where `endsAt > now` (includes in-progress sessions)
4. If none found this week, wrap to next Monday's first session
5. Return `{ name, startsAt, endsAt, isLive: startsAt <= now && endsAt > now }`

### Component split

- `CountdownStrip` (server): fetches nothing, receives `nextClass: NextClassInfo | null` prop, renders static shell
- `CountdownClient` (client, `'use client'`): receives `startsAt`, `endsAt`, `isLive` as ISO strings, runs `setInterval(1000)` countdown

### Visual design

```
● JETZT: Gi All-Level  ·  endet in  14:32          → Stundenplan
  or
  Gi All-Level  ·  beginnt in  2:14:30              → Stundenplan
```

- Background: `rgba(10,10,10,0.97)`, `border-bottom: 1px solid rgba(245,245,240,0.06)`
- Pulsing red dot (CSS `animation: pulse 2s infinite`) only when `isLive`
- "JETZT:" label in `#dc2626` when live
- Countdown digits in `var(--f-mono)`, `#f5f5f0`
- Right side: `"→ Stundenplan"` link in `#9a9a96` → `/trainingsplan`
- If `nextClass` is null: strip renders nothing (hidden)

---

## 4. Hero Widget — Dynamic Data

**File:** `components/public/Hero.tsx`

Replace the hardcoded "Auf der Matte — Gi All-Level — 18:00–19:30 — 18/25 Plätze" widget with real data.

### Props change

```ts
interface HeroProps {
  slides: HeroSlide[]
  lang?: Lang
  heroTagline?: string | null
  heroStrip?: string | null
  nextClass: NextClassInfo | null   // ← new
}
```

`page.tsx` passes the same `nextClass` computed for `CountdownStrip`.

### Widget behaviour

- **If `nextClass` is null:** widget is hidden
- **If live:** shows pulsing dot + `"Auf der Matte"` label + class name + end time + countdown ("endet in MM:SS")
- **If upcoming:** shows `"Nächste Klasse"` label + class name + start time + countdown ("beginnt in H:MM:SS")
- Capacity bar and "18 / 25 Plätze" remain as visual placeholders (no real data yet — no check-in system integration at this stage)

---

## 5. Pricing — Compact Layout + Enrollment Fee

### 5a. Database

New column in `gym_settings`:

```sql
ALTER TABLE gym_settings ADD COLUMN enrollment_fee integer DEFAULT 0;
```

Migration file: `supabase/migrations/20260426_enrollment_fee.sql`

### 5b. Admin Settings UI

**File:** `app/(admin)/admin/settings/page.tsx` (or wherever pricing settings live)

Add a numeric input field under the pricing section:

```
Anmeldegebühr (€): [____80____]
```

- Label: `"Einmalige Anmeldegebühr"` 
- Saved to `gym_settings.enrollment_fee` via existing settings update action
- Value of `0` means "keine Anmeldegebühr" → not shown on public pages

### 5c. LandingPricing — Compact Cards

**File:** `components/public/LandingPricing.tsx`

- Reduce card padding (`24px` → `16px`)
- Shorten description text to max 1 line per feature item
- If `enrollmentFee > 0`: show a shared note **below all cards**:

```
* Einmalige Anmeldegebühr: 80 €  ·  gilt für alle Mitgliedschaften
```

Styled in `var(--f-mono)`, `font-size: 10px`, `color: #9a9a96`, centered.

- `LandingPricing` receives `enrollmentFee: number` prop from `page.tsx`
- `page.tsx` fetches `enrollment_fee` in the `gym_settings` query (add to select fields)

---

## 6. Data Flow Summary

```
page.tsx
  ├── getWeekSchedule()           → schedule
  │     └── getNextClass(schedule) → nextClass
  ├── getPricingPlans()            → pricingPlans
  ├── getActiveHeroSlides()        → slides
  └── gym_settings query           → gs (now includes enrollment_fee)

Rendered:
  <CountdownStrip nextClass={nextClass} />
  <Hero slides={slides} nextClass={nextClass} ... />
  <LandingPricing plans={pricingPlans} enrollmentFee={gs?.enrollment_fee ?? 0} />
```

---

## 7. Out of Scope

- Real-time mat capacity (check-in system not yet built)
- DirectionsSection (intentionally removed)
- Animation/transitions on CountdownStrip
