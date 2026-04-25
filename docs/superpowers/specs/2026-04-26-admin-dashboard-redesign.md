# Admin Dashboard Redesign

**Goal:** Replace the current stat-strip + scattered widgets layout with an Action-First layout: a prominent "Nächste Klasse" hero, a compact stats row, and a prioritised action list next to the day schedule.

**Architecture:** Restructure `app/(admin)/admin/dashboard/page.tsx` (owner view only — coach view stays unchanged). Extend `getAdminDashboard()` with three new counts. Create one new component `ActionItemsList`. No revenue data on this page.

**Tech Stack:** Next.js 15 App Router, Supabase, existing inline-style design system.

---

## Layout Overview

```
┌─────────────────────────────────────────────────────┐
│  [Hero] Nächste Klasse — rot umrandet, volle Breite  │
│  Name · Zeit · Kapazitätsbalken · Check-In →         │
├────────┬────────┬────────┬────────┐                  │
│Klassen │Buchung │Mitgldr │Check-In│  ← Stats (4)     │
├─────────────────────────┬─────────┤                  │
│  Aktionsliste (3fr)     │ Heute   │                  │
│  · Promotionen          │ (2fr)   │                  │
│  · Fehlende Check-Ins   │ Plan-   │                  │
│  · Turnier-Bestätig.    │ liste   │                  │
│  · Leads                │         │                  │
│  · Neue Mitglieder      │         │                  │
│  · Sessions ausstehend  │         │                  │
└─────────────────────────┴─────────┘
```

---

## Hero: Nächste Klasse

Full-width card with red border (`border: '1px solid #dc2626'`). Shows:
- Section label: `— Nächste Klasse` (red monospace, uppercase)
- Class name (large, `font-weight: 900`)
- Time range + location + countdown ("in X Min.")
- Booking count `n/capacity` with capacity progress bar
- Button "Check-In →" linking to `/admin/checkin`

If no upcoming session today: hero card is hidden (not rendered).

---

## Stats Strip

Four cards in a `grid-cols-4` row, each with a top border accent:

| Label | Value | Border color |
|-------|-------|-------------|
| Klassen heute | `todaySessions.length` | `#dc2626` (red) |
| Buchungen heute | `bookingsToday` | `#333` (neutral) |
| Mitglieder | `activeMembers` | `#333` (neutral) |
| Check-Ins heute | `checkinsToday` | `#22c55e` (green) |

Uses existing `AdminStatCard` component with an additional optional `accentColor` prop.

---

## Action Items List

New component `components/admin/ActionItemsList.tsx` (`'use client'` not needed — pure display).

Each item type renders only when count > 0. Order (fixed):

1. **Gürtel-Promotionen** — `promotionsReady.length > 0` · purple (`#a855f7`) · link `/admin/guertel`
2. **Fehlende Check-Ins** — `todayAttendance.missing > 0` · amber (`#f59e0b`) · link `/admin/checkin`
3. **Turnier-Bestätigungen** — `pendingTournamentPlacements > 0` · blue (`#3b82f6`) · link `/admin/mitglieder`
4. **Offene Leads** — `openLeadsCount > 0` · green (`#22c55e`) · link `/admin/leads`
5. **Neue Mitglieder** — `newMembersThisWeek > 0` · gray (`#6b7280`) · link `/admin/mitglieder`
6. **Ausstehende Sessions** — `pendingApprovals > 0` · gray (`#6b7280`) · link `/admin/klassen`

Each row: left-border accent color, item label + subtitle text, right-aligned "Ansehen →" / "Bestätigen →" link.

Empty state (all counts zero): single row `✓ Alles erledigt`.

Props interface:
```typescript
interface ActionItem {
  key: string
  icon: string
  label: string
  subtitle: string
  color: string
  href: string
}

interface Props {
  items: ActionItem[]
}
```

The page computes the `items` array server-side and passes only non-empty items.

---

## Today Schedule (right column)

Inline component in the page (no separate file needed). Shows all `todaySessions` sorted by `starts_at`:
- Past sessions: reduced opacity (0.4)
- Current/upcoming session matching `upcomingSession`: highlighted with red left-border, bold name
- Each row: class name, time range, `confirmed/capacity`

---

## Data: `getAdminDashboard()` extensions

Three new fields added to the return value of `getAdminDashboard()` in `app/actions/admin.ts`:

| Field | Query |
|-------|-------|
| `pendingTournamentPlacements: number` | `COUNT tournament_participants WHERE placement_source='member' AND placement_confirmed=false` |
| `openLeadsCount: number` | `COUNT leads WHERE status NOT IN ('won','lost')` — or existing leads query if already available |
| `newMembersThisWeek: number` | `COUNT profiles WHERE role='member' AND created_at >= now() - interval '7 days'` |

These three queries run inside the existing `Promise.all` in `getAdminDashboard()`.

---

## Files

| Action | File |
|--------|------|
| Modify | `app/(admin)/admin/dashboard/page.tsx` — owner view restructured |
| Create | `components/admin/ActionItemsList.tsx` |
| Modify | `app/actions/admin.ts` — 3 new count fields |
| Modify | `components/admin/AdminStatCard.tsx` — optional `accentColor` prop |

The coach view (`role === 'coach'` branch) is **not touched**.

---

## Error Handling

- If any of the 3 new queries fail, they default to `0` (no dashboard-breaking errors).
- If `getAdminDashboard()` returns `data.error`, the existing error state is shown unchanged.
- All new queries use `.catch(() => 0)` pattern or default values.
