# Design System — TBT Fight Club (`tbt-php`)

**Produkt:** TBT Fight Club Live-Klub-App (`https://tbtfight.apps.dadakaev.tech`)  
**Modus:** Persuade (öffentliche Landingpage) / Operate (Admin & Mitglieder-Kabinett)  
**Bezug:** Ergänzt [PRODUCT.md](file:///C:/Users/Mo/tbtfight/PRODUCT.md)

## 1. Marken- & Farbentscheidung (Light Editorial)
- **Helles, ruhiges Editorial-Design** auf Wunsch des Betreibers: warmes Off-White und reines Weiß mit echter Tageslicht-Fotografie statt durchgehend dunkler Boxen und Pill-Rahmen.
- **Aktive Palette:**
  - Neutral Basis: `--bg: #f8f7f4`, `--surface: #ffffff`, `--surface-2: #f0eeea`
  - Text: `--text: #141414`, `--muted: #595954`
  - Primär-Akzent (CTAs, offene Beiträge, Warnungen): `--red: #b91c2b` (`--red-hover: #991623`)
  - Sekundär-Signal (Status, Bestätigungen): `--gold: #8c6a22` (`--gold-light: #705318`)
- **Kontrast-Garantie (WCAG AA, gemessen):**
  - `#141414` auf `#F8F7F4`: `17.20:1`
  - `#595954` auf `#F8F7F4`: `6.57:1` / auf `#FFFFFF`: `7.04:1`
  - `#FFFFFF` auf `#B91C2B`: `6.43:1`
  - `#B91C2B` auf `#F8F7F4`: `6.01:1`
  - `#8C6A22` auf `#FFFFFF`: `5.00:1`

## 2. Typografie
- **Display / Überschriften:** `Barlow Condensed` (kompakt, sportlich, kraftvoll).
- **Body & UI-Daten:** `Inter` (klare Lesbarkeit für Beträge, Zeitstempel, IBAN und Tabellen).
- **Mindestgrößen:** Mobil `>= 11px`, `16px` in Eingabefeldern (kein iOS-Safari-Auto-Zoom).

## 3. Elevation, Radien & Struktur
- **Keine Pill-Rahmen-Flut:** Status-Labels nutzen dezente getönte Flächen (`border-radius: 6px`), keine umrandeten Leucht-Kapseln.
- **Offene Flächen & Trennlinien:** Programme, Shop, Trainingsplan und Listen gliedern sich über Whitespace und `border-bottom`-Haarlinien statt verschachtelter Rahmen-Boxen.
- **Glass-Deckel:** `backdrop-filter: saturate(160%) blur(14px)` ausschließlich auf dem schwebenden Sticky-Header (`.site-header`).
- **Radien:** `12px` für Karten/Fotos, `8px` für Buttons/Inputs.

## 4. Interaktion & Barrierefreiheit
- **Fokus:** Deutlicher `:focus-visible`-Ring (`2px solid var(--red)`, `outline-offset: 2px`).
- **Touch Targets:** Mindestens `44×44px` für mobile Buttons, Header-Icons und Formularfelder.
- **Inline-Feedback statt `alert()`/`prompt()`:** Status, Fehler und leere Zustände mit `aria-live="polite"`.
- **Bewegung:** `prefers-reduced-motion: reduce` schaltet Animationen und Übergänge ab.
