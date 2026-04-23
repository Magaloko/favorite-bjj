# Admin Dashboard Charts + Zahlungssystem — Design Spec

**Datum:** 2026-04-23  
**Status:** Approved  

## Überblick

Erweiterung von `/admin/dashboard` um drei Analytics-Charts sowie eine neue Seite `/admin/zahlungen` mit interaktiver Zahlungsmatrix. Zahlungserfassung auch im bestehenden `MemberEditPanel`. Alle Daten kommen aus Supabase — keine Mock-Daten.

---

## 1. Datenbankschema

### Neue Tabelle: `member_payments`

```sql
CREATE TABLE member_payments (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id       UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  year             INT NOT NULL,
  month            INT CHECK (month BETWEEN 1 AND 12), -- NULL für Einmalzahlungen
  payment_type     TEXT NOT NULL DEFAULT 'monthly'
                     CHECK (payment_type IN ('monthly', 'enrollment', 'exam_fee', 'event', 'other')),
  expected_amount  NUMERIC(10,2) NOT NULL DEFAULT 0,
  amount           NUMERIC(10,2) NOT NULL DEFAULT 0,
  status           TEXT NOT NULL DEFAULT 'paid'
                     CHECK (status IN ('paid', 'late', 'waived', 'partial')),
  payment_method   TEXT CHECK (payment_method IN ('bar', 'ueberweisung', 'sepa', 'karte')),
  paid_at          TIMESTAMPTZ,
  notes            TEXT,
  created_by       UUID REFERENCES profiles(id),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Pro Mitglied pro Monat/Jahr/Typ nur ein Eintrag
CREATE UNIQUE INDEX member_payments_unique_monthly
  ON member_payments(profile_id, year, month, payment_type)
  WHERE month IS NOT NULL;

CREATE INDEX idx_member_payments_profile ON member_payments(profile_id);
CREATE INDEX idx_member_payments_year    ON member_payments(year, month);

ALTER TABLE member_payments ENABLE ROW LEVEL SECURITY;
-- RLS: owner darf alles (lesen + schreiben), coach darf nur lesen, member darf eigene lesen
```

**Flexibilitätsprinzip:** `expected_amount` und `amount` werden immer manuell vom Admin gesetzt — kein automatisches Ableiten aus `subscriptions`. So können Sonderfälle (Aktionen, Geschwisterrabatt, individuelle Vereinbarungen) ohne Systemänderung abgebildet werden.

**Beispiele:**
- Aktionsmonat: `expected_amount=0`, `amount=0`, `status='waived'`, `notes='Herbstaktion'`
- Geschwisterkind kostenlos: `expected_amount=0`, `amount=0`, `status='waived'`, `notes='Geschwisterrabatt'`
- Teilzahlung: `status='partial'`, `amount=40`, `expected_amount=80`
- Einschreibegebühr: `payment_type='enrollment'`, `month=NULL`

---

## 2. Server Actions

### `app/actions/payments.ts`

```typescript
// Alle Zahlungen eines Jahres für die Matrix
getPaymentMatrix(year: number): Promise<PaymentMatrixRow[]>

// Einzelne Zahlung eintragen / aktualisieren (upsert)
upsertPayment(payload: UpsertPaymentPayload): Promise<{ error?: string }>

// Zahlung löschen
deletePayment(id: string): Promise<{ error?: string }>

// Alle Zahlungen eines Mitglieds (für MemberEditPanel)
getMemberPayments(profileId: string): Promise<MemberPayment[]>
```

---

## 3. Charts auf `/admin/dashboard` (nur Owner)

Drei neue Charts werden unterhalb der KPI-Karten eingefügt, **vor** "Heutiger Plan".

### Position im Layout
```
[KPI-Karten]                    ← unverändert
[Nächste Klasse]                ← unverändert
[Charts — 3-spaltig / gestapelt] ← NEU
[Heutiger Plan + Check-Ins]     ← unverändert
[Beförderungen]                 ← unverändert
```

### Chart 1: Anwesenheits-Trend (Liniendiagramm)
- **Daten:** `attendances.checked_in_at`, gruppiert per Woche, letzte 12 Wochen
- **X-Achse:** KW-Label (z.B. "KW 14")
- **Y-Achse:** Anzahl Check-Ins
- **Library:** Recharts `LineChart`

### Chart 2: Gürtelverteilung (Donut)
- **Daten:** `profile_ranks` JOIN `belt_ranks`, latest rank per profile
- **Segmente:** Weiß / Blau / Lila / Braun / Schwarz
- **Library:** Recharts `PieChart` mit `innerRadius`

### Chart 3: Neue Mitglieder (Balkendiagramm)
- **Daten:** `profiles.created_at`, gruppiert per Monat, letzte 6 Monate
- **X-Achse:** Monatsname (z.B. "Nov", "Dez")
- **Y-Achse:** Anzahl neue Profile
- **Library:** Recharts `BarChart`

### Implementierung
- Charts werden als **Server Components** gerendert — Daten kommen per `async` Server Action, kein Client-Fetching
- Recharts-Wrapper-Komponenten sind `'use client'` (Recharts braucht DOM), erhalten aber serialisierte Daten als Props
- Neue Datei: `app/actions/analytics.ts` mit `getDashboardChartData()`
- Neue Komponenten: `components/admin/charts/AttendanceTrendChart.tsx`, `BeltDistributionChart.tsx`, `NewMembersChart.tsx`

---

## 4. Seite `/admin/zahlungen`

**Zugang:** Nur Owner. Link in `AdminNav` wird hinzugefügt.

### Layout

```
[Header: "Zahlungen" + Jahr-Selector (Dropdown)]
[KPI-Leiste: Gesamtumsatz | Zahlungsquote % | Offene Summe | Neue diesen Monat]
[Zahlungsmatrix]
[Einschreibegebühren-Abschnitt]
```

### Zahlungsmatrix

Tabelle: Zeilen = Mitglieder (alphabetisch), Spalten = Jan–Dez + Gesamt-Spalte.

**Zellfarben:**
- Grün: `status='paid'` → zeigt Betrag (z.B. "€80")
- Orange: `status='late'` → "SPÄT"
- Rot: `status='partial'` → "TEIL"
- Grau durchgestrichen: `status='waived'` → "—"
- Leer/weiß: kein Eintrag

**Klick auf Zelle → Inline-Panel (kein Modal):**
```
[Mitgliedname — Monat Jahr]
Typ:          [Dropdown: Monatsbeitrag / ...]
Erwartet:     [€ Input]
Bezahlt:      [€ Input]
Status:       [Dropdown: Bezahlt / Spät / Teilzahlung / Erlassen]
Zahlungsweg:  [Dropdown: Bar / Überweisung / SEPA / Karte]
Notiz:        [Textfeld]
[Speichern]  [Löschen]  [✕ Schließen]
```

### Einschreibegebühren-Abschnitt
Unterhalb der Matrix: Liste aller `payment_type='enrollment'` Einträge + "+ Einschreibegebühr erfassen"-Button.

### Neue Dateien
- `app/(admin)/admin/zahlungen/page.tsx` — Server Component, lädt Matrix-Daten
- `components/admin/PaymentMatrix.tsx` — Client Component (Interaktion)
- `components/admin/PaymentInlineForm.tsx` — Inline-Formular beim Zellenklick

---

## 5. MemberEditPanel — Tab "Zahlungen"

Neuer Tab im bestehenden `MemberEditPanel`:

```
[Profil] [Gürtel] [Abo] [Zahlungen ← NEU] [Notizen]
```

**Inhalt des Tabs:**
- Chronologische Liste aller Zahlungen des Mitglieds
- Spalten: Datum | Typ | Erwartet | Bezahlt | Status | Zahlungsweg | Notiz
- "+ Zahlung hinzufügen" Button → öffnet `PaymentInlineForm` (gleiche Komponente wie in Matrix)

---

## 6. Scope / Out of Scope

**In Scope:**
- Neue `member_payments` Tabelle + Migration
- Server Actions für CRUD
- 3 Charts auf Dashboard (nur Owner)
- `/admin/zahlungen` mit Matrix + Inline-Formular
- Zahlungs-Tab in `MemberEditPanel`
- `AdminNav` Link für Zahlungen (Owner only)

**Out of Scope:**
- Stripe / automatische Zahlungsabwicklung
- Email-Benachrichtigungen bei fehlenden Zahlungen
- PDF-Export / Rechnungen
- Mitglieder-seitige Zahlungsansicht (nur Admin/Owner)
