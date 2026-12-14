# Design System — TBT Fight Club (`tbt-php`)

**Produkt:** TBT Fight Club Live-Klub-App (`https://tbtfight.apps.dadakaev.tech`)  
**Modus:** Operate (Admin & Mitglieder-Kabinett) / Persuade (öffentliche Landingpage)  
**Bezug:** Ergänzt [PRODUCT.md](file:///C:/Users/Mo/tbtfight/PRODUCT.md)

## 1. Marken- & Farbentscheidung (R-01, R-21)
- **Dark-Mode als bewusste Marken- und Nutzungswahl:** Schwarzer/anthrazitfarbener Hintergrund entspricht der Kampfsport-/Matten-Identität von TBT Fight Club und funktioniert bei hallenartiger Abendbeleuchtung auf dem Smartphone blendfrei.
- **Aktive Palette (3 Kernfarben + 1 Akzent):**
  - Neutral Basis: `--bg: #0a0b0d`, `--surface: #121418`, `--surface-2: #181b21`
  - Text: `--text: #faf9f7`, `--muted: #a6a9b0`
  - Primär-Akzent (Aktionen, offene Beiträge, Warnungen): `--red: #d91e2a` (`--red-hover: #ef2b37`)
  - Sekundär-Signal (Bestätigungen, Status, aktive Navigation): `--gold: #c7a252` (`--gold-light: #e8c574`)
- **Kontrast-Garantie (WCAG AA):** Alle geprüften Text-/Hintergrundpaare erreichen mindestens `5.04:1` (`--text`/`--bg`: `18.71:1`, `--muted`/`--surface`: `7.83:1`, `--gold`/`--surface`: `7.65:1`, `#fff`/`#d91e2a`: `5.04:1`).

## 2. Typografie (R-06)
- **Display / Überschriften:** `Barlow Condensed` (kompakt, kraftvoll, passend für Kampfsport-Plakate und schnelle mobile Scanbarkeit).
- **Body & UI-Daten:** `Inter` (hohe x-Höhe und klare Ziffernunterscheidung für Beträge, IBANs, Zeitstempel und Tabellen).
- **Mindestgrößen:** Mobil `>= 11px` für Labels, `16px` in Eingabefeldern (verhindert iOS-Safari-Auto-Zoom).

## 3. Elevation, Radien & Struktur (R-10, R-11, R-12, R-14)
- **Eine Elevation-Methode:** Karten nutzen `1px solid var(--border)` bzw. `var(--border-strong)` statt großer weicher Schatten.
- **Keine verschachtelten Rahmen-Boxen:** Innerhalb einer `.card` werden Listen und Gruppen über Whitespace und `border-bottom`-Trennlinien gegliedert.
- **Glass-Deckel:** `backdrop-filter: saturate(180%) blur(18px)` ausschließlich auf dem schwebenden Sticky-Header (`.site-header`).
- **Radien:** `16px` für Karten, `10px` für Buttons/Inputs, `999px` nur für kleine Status-Pills.

## 4. Interaktion & Barrierefreiheit (R-03, R-27, R-32, R-39)
- **Fokus:** Deutlicher `:focus-visible`-Ring (`2px solid var(--gold-light)`, `outline-offset: 2px`) auf allen interaktiven Elementen.
- **Touch Targets:** Mindestens `44×44px` für mobile Buttons, Header-Icons und Formularfelder.
- **Inline-Feedback statt `alert()`/`prompt()`:** Fehler, Ladezustände, Erfolge und leere Listen werden direkt in der Oberfläche mit `aria-live="polite"` angezeigt.
- **Bewegung:** `prefers-reduced-motion: reduce` schaltet Animationen und Übergänge ab.
