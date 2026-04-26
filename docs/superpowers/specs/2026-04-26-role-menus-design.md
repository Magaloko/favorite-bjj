# Role Menus Design Spec
**Date:** 2026-04-26  
**Status:** Approved  
**Topic:** Navigation menus for Developer, Owner, Coach, and Member roles

---

## 1. Goal

Redesign all four role-specific navigation menus with a consistent visual language and proper role boundaries, replacing the current `AdminNav.tsx` and `MemberNav.tsx` with a cleaner architecture.

---

## 2. Layout Pattern

| Role | Desktop | Mobile |
|------|---------|--------|
| Developer | Collapsible sidebar | Bottom bar + thin God mode indicator strip at top |
| Owner | Collapsible sidebar | Bottom bar (3 tabs + "Mehr" drawer) |
| Coach | Collapsible sidebar | Bottom bar (4 direct tabs) |
| Member | Left sidebar (existing) | Bottom tab bar (existing) |

**Sidebar behaviour:**
- Collapsed: 56px wide, icon-only
- Expanded: 220px wide, icon + label + section headers
- Toggle: arrow button in the sidebar header row
- Persistent state: remember collapsed/expanded in `localStorage` key `nav_collapsed`

**Public `NavBar.tsx` is out of scope** — not modified.

---

## 3. Architecture — Approach C

### New file structure

```
components/nav/
├── AdminSidebar.tsx          # Shell: collapse logic, God mode strip, avatar footer, active state
├── MemberNav.tsx             # Unchanged — existing tab bar component
├── DeveloperStrip.tsx        # Thin top strip rendered inside AdminSidebar for developer role
├── configs/
│   ├── owner.ts              # Nav item config for owner role
│   ├── coach.ts              # Nav item config for coach role
│   └── developer.ts          # Nav item config for developer role (extends owner + system section)
└── types.ts                  # NavItem, NavSection, NavConfig types
```

**`AdminSidebar`** receives `role` and `config` props, renders the appropriate items, handles collapse animation, and conditionally renders `<DeveloperStrip>` when `role === 'developer'`.

**Config shape:**
```ts
type NavItem = { key: string; label: string; icon: string; href: string }
type NavSection = { label: string; items: NavItem[] }
type NavConfig = { sections: NavSection[] }
```

---

## 4. Role Definitions

### Developer
- **Accent colour:** `#a78bfa` (purple)
- **God mode strip:** Persistent thin bar at top of sidebar (and top of screen on mobile), purple background, "GOD MODE ⚡" label
- **Sections:**
  - `ADMIN` — all Owner items (see below)
  - `SYSTEM` — Datenbank, Audit-Logs, Feature Flags
- **Footer:** Avatar + name

### Owner
- **Accent colour:** `#e63946` (red — existing brand colour)
- **Sections:**
  - `VERWALTUNG` — Dashboard, Mitglieder, Klassen, Check-in, Stundenplan, Broadcasts, Turniere, Blog
  - `BUSINESS` — Berichte, Einstellungen
- **Footer:** Avatar + name

### Coach
- **Accent colour:** `#f4a261` (orange)
- **Sections:**
  - `TRAINING` — Dashboard, Klassen, Check-in, Mitglieder
- **Footer:** Avatar + name
- Coach does **not** see: Berichte, Einstellungen, Broadcasts, Turniere, Blog, Stundenplan

### Member
- **Accent colour:** `#2a9d8f` (teal)
- **Layout:** Left sidebar on desktop + bottom tab bar on mobile (existing `MemberNav.tsx` — no structural changes)
- **Tabs:** Home (Dashboard), Buchen, Training (Mein Training), Konto
- MemberNav receives a visual refresh to match the shared design language (colours, spacing, font) but no behaviour changes

---

## 5. Mobile Behaviour

Admin sidebar hides entirely on mobile. A bottom bar replaces it:

| Role | Mobile bottom bar |
|------|------------------|
| Developer | 3 tabs (Dashboard, Klassen, Check-in) + God mode thin top strip |
| Owner | 3 tabs (Dashboard, Mitglieder, Klassen) + "Mehr" tab → full-screen drawer with remaining items |
| Coach | 4 tabs (Dashboard, Klassen, Check-in, Mitglieder) — fits directly |
| Member | Existing 4-tab bar — unchanged |

Breakpoint: `< 768px` hides sidebar, shows bottom bar.

---

## 6. Shared Design Tokens

All role navs share:
- **Background:** `#111` sidebar, `#1a1a1a` footer/strip areas
- **Active item:** `bg-white/5` + left border in role accent colour (sidebar) / accent text colour (tab bar)
- **Section labels:** 9px, `#555`, 0.08em letter-spacing, all-caps
- **Icon size:** 14–15px emoji or Lucide icon
- **Font size:** 12px nav labels, 11px section labels
- **Border radius:** 10px card, 8px items, 6px logo
- **Transition:** `200ms ease` for collapse/expand

---

## 7. Out of Scope

- Public `NavBar.tsx` — no changes
- Nav item reordering / `nav_preferences` — existing behaviour preserved
- Auth / role-switching logic — no changes
- New routes or page content

---

## 8. Component Interfaces

```ts
// AdminSidebar.tsx
type AdminSidebarProps = {
  role: 'developer' | 'owner' | 'coach'
  config: NavConfig
  user: { name: string; avatarUrl?: string }
}

// DeveloperStrip.tsx
type DeveloperStripProps = {
  onImpersonate?: () => void  // future — wire up later
}
```

---

## 9. Files to Delete / Replace

| Current | Action |
|---------|--------|
| `components/admin/AdminNav.tsx` | Replace with `AdminSidebar.tsx` + config files |
| `components/members/MemberNav.tsx` | Keep, visual refresh only |
| `components/public/NavBar.tsx` | No change |

---

## 10. Success Criteria

- All four roles see only the nav items specified in §4
- Sidebar collapses/expands correctly on desktop; bottom bar appears on mobile
- Developer always sees the God mode strip
- Existing nav preferences (`nav_preferences` table) continue to work
- No TypeScript errors (`tsc --noEmit` passes)
- Existing tests pass
