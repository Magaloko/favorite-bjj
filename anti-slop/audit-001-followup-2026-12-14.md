# Anti-Slop Audit 001 — Follow-up Report

**Datum:** 2026-12-14  
**Freigegeben:** Alle Befunde (`#1`–`#12`)

| # | Regel | Status | Umsetzung |
|---|-------|--------|-----------|
| 1 | R-02 | Behoben | Em-Dashes (`—`) in `admin.html` und `dashboard.html` durch Doppelpunkt, Punkt oder `k. A.`/`Offen` ersetzt. |
| 2 | R-32 | Behoben | Expliziter `:focus-visible`-Ring (`2px solid var(--gold-light)`, `outline-offset: 2px`) + `cursor: pointer`/`not-allowed` Basisregeln in `styles.css`. |
| 3 | R-39 | Behoben | Echtes `<h1>` (`.page-title`) auf `admin.html` und `dashboard.html`. |
| 4 | R-39 | Behoben | `aria-live="polite"` Status-Banner (`#admin-status`, `#dash-status`) für Erfolg/Fehler statt `alert()`. |
| 5 | R-27 | Behoben | Inline-Formulare (`#quick-action-card`) für `Bar €` und `Tarif` inkl. Loading-States (`Speichere...`, `disabled`) und explizitem Empty State bei `0` offenen Beiträgen. |
| 6 | R-03 | Behoben | `.icon-btn` und `.menu-toggle` auch unter `400px` auf `44×44px` Mindestgröße gesetzt. |
| 7 | R-01 | Behoben | Unbegründete `radial-gradient`-Orbs im Hero und `linear-gradient` im Event-Strip durch flächige Marken-Surfaces ersetzt. |
| 8 | R-06 | Behoben | Typografie (`Barlow Condensed` + `Inter`) in `DESIGN.md` begründet; `.eyebrow` Tracking auf `0.06em` reduziert. |
| 9 | R-09 | Behoben | Redundante Eyebrow-Labels über Karten-Überschriften in `admin.html` und `dashboard.html` entfernt. |
| 10 | R-12 | Behoben | Schwerer Blur-Schatten von `.hero-card` entfernt (einzige Elevation: `1px solid var(--border-strong)`). |
| 11 | R-14 | Behoben | Verschachtelte Rahmen-Boxen in `.card` (Prüf-Warteschlange, Zahlungsverlauf, Bankdaten) auf `.flat-list`/`.flat-list-row` mit Trennlinien reduziert. |
| 12 | R-37 | Behoben | `DESIGN.md` im Projekt-Root angelegt. |
