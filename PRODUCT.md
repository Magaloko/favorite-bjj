# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Owner / Administrator (`owner`, `developer`):** Leitet den TBT Fight Club in Wien, verwaltet Mitglieder, Tarife, Zahlungseingänge (Bar & Überweisung/Karte), Prüf-Warteschlange für offene Meldungen, **offene Beiträge**, Einmal-Einladungscodes und Trainings-Sessions.
- **Trainer / Coach (`coach`, `trainer`):** Steuert auf der Matte den rotierenden Live-QR-Check-In, sieht den neutralen Mitgliedsstatus (ohne Vereinsumsatz oder fremde Schulden) und kann Barzahlungen entgegennehmen (`awaiting_confirmation` zur Übergabe an den Owner).
- **Mitglieder (`member`):** Nutzen das mobile Mitglieder-Kabinett (`/dashboard`) zum Einchecken per QR-Code, zur Einsicht in den eigenen Tarif, die Registrierungszeit, Zahlungshistorie und **offene Beiträge**, zum Kopieren von Bankdaten/`Verwendungszweck` und zur Meldung *„Ich habe überwiesen“*. Auch Kinder/Mitglieder ohne E-Mail erhalten Zugang über Telefonnummer + Einmal-Einladungscode.

## Product Purpose

Eine schnelle, zuverlässige Klub-Web-App für den **TBT Fight Club** (`tbtfight.apps.dadakaev.tech`), die Anwesenheit (QR-Check-In), Mitgliedschaften/Tarife und manuelle Zahlungen (Barzahlung + Überweisung/Karte ohne Stripe-Abhängigkeit) an einem Ort steuert. Erfolg bedeutet: Jede Registrierung, jeder Tarif, jeder Zahlungszeitpunkt und jeder offene Beitrag ist für Owner und Mitglied jederzeit eindeutig nachvollziehbar — ohne verlorenes Bargeld und ohne manuelle Zettelwirtschaft.

## Positioning

Zweckgebundene Klub-App ohne Zahlungsdienstleister-Zwang: verbindet **QR-Trainings-Check-In** und **Einmal-Codes für Kinder/Mitglieder ohne E-Mail** direkt mit einer **dualen Bar- & Überweisungs-Abwicklung** (inkl. Trainer-Bargeld-Übergabe und Bestätigungs-Warteschlange) gegen Supabase Cloud.

## Operating Context

- **Live-Betrieb:** `https://tbtfight.apps.dadakaev.tech` (PHP 8.3 + Apache Container `tbtfight-php`, privates Repo `github.com/dadakaev/tbtfight-php`, Deploy auf VPS `dadakaev`).
- **Datenbank & Auth:** Supabase Cloud (`rpanquloxuwmahuqfqbg`, 62 Tabellen mit aktiviertem RLS, inkl. `member_payments` & `payment_reminders`, Gym `slug = 'tbt'`).
- **Nutzungssituation:** Stark mobil genutzt — Owner und Trainer bedienen `/admin` direkt vom Smartphone auf der Matte oder am Empfang; Mitglieder nutzen `/dashboard` und `/scan` unterwegs am Handy.
- **Sprachen:** Deutsch primär, mit Umschalter für Russisch und Englisch (`tbt-php/assets/i18n.js`).

## Capabilities and Constraints

- **Bestätigte Kern-Workflows (Day 1):**
  - **Barzahlung (`bar`) & Überweisung/Karte (`ueberweisung` / `karte`) inkl. Bestätigungs-Warteschlange (`awaiting_confirmation`) & Offene Beiträge:** Erfassung, Bestätigung/Ablehnung durch Owner, `Verwendungszweck` (`TBT-YYYY-MM-NAME`), exakter Zeitstempel `paid_at`, Filter *„Nur offene Beiträge“*.
  - **Rollen-Trennung:** Owner/Developer sehen alle Beträge und offenen Beiträge; Coach/Trainer sehen nur den neutralen Status (`Aktiv`/`Pausiert`) und können Barzahlungen als `awaiting_confirmation` melden; Mitglieder sehen nur eigene Daten.
  - **Registrierungs- & Zahlungszeiten:** Exakte Anzeige von `created_at` (Registrierung) und `paid_at` (Zahlungseingang).
  - **QR-Check-In & Einmal-Codes:** 2-Minuten-HMAC-QR-Tokens und atomar einlösbare Einmal-Einladungscodes.
- **Technische Rahmenbedingungen:**
  - Reine PHP-8-Architektur (`tbt-php/`) ohne Framework oder schweren Node.js-Build-Prozess.
  - Kein Stripe / kein automatischer Lastschrifteinzug im aktuellen Scope.
- **Offene Entscheidungen:**
  - Bankdaten (`bank_account_holder`, `bank_iban`, `bank_bic`, `bank_name`) müssen noch in `gym_settings` eingetragen werden, damit Mitglieder sie in `/dashboard` sehen.
  - Automatische Zahlungserinnerungen (Email / Telegram / WhatsApp-Text) für `tbt-php` sind im `member_payments`/`payment_reminders`-Schema vorbereitet, aber noch nicht als aktiver Cron an `tbtfight-php` angebunden.
  - Migration alter Daten aus dem früheren self-hosted `tbt-db` (z. B. `bekhan@tbtfightclub.at`) — noch nicht beauftragt.
  - Endgültige Produktions-Domain (`tbtfight.apps.dadakaev.tech` vs. eigene Hauptdomain wie `tbtfightclub.at`).

## Brand Commitments

- **Name:** TBT Fight Club (Wien, Hasnerstraße 76, 1160 Wien).
- **Kontakt:** `+43 676 571 28 25`, `info@tbtfightclub.at`.
- **Sprachstil:** Direkt, respektvoll, klar und verständlich auf Deutsch (plus Umschaltung auf Russisch & Englisch).

## Evidence on Hand

- Live-App & Codebase: [tbt-php/](file:///C:/Users/Mo/tbtfight/tbt-php/) (`index.php`, `admin.html`, `dashboard.html`, `assets/styles.css`, `assets/i18n.js`).
- Privates Repo: `https://github.com/dadakaev/tbtfight-php` (Branch `main`).
- SQL-Migration: [20260503_member_payments.sql](file:///C:/Users/Mo/tbtfight/supabase/migrations/20260503_member_payments.sql).
- *Nicht vorhanden / nicht erfinden:* Keine erfundenen Mitgliederbewertungen, keine Preisgarantien außerhalb von `pricing_plans`.

## Product Principles

1. **Klarheit bei Geld & Status:** Jeder auf einen Blick weiß, ob alles bezahlt ist, was offen steht und ob eine Meldung noch auf Bestätigung wartet.
2. **Kein verlorener Zahlungseingang:** Barzahlungen über Trainer und gemeldete Überweisungen landen immer in einer Prüf-Warteschlange mit exaktem Zeitstempel.
3. **Rollen-Privatsphäre:** Trainer arbeiten schnell auf der Matte, ohne Vereinsumsatz oder Schulden anderer Mitglieder zu sehen.
4. **Mobil zuerst & schnell:** Wichtige Aktionen (Check-In, `Bar €`, Bestätigen, *„Ich habe überwiesen“*) funktionieren mit wenigen Tipps auf dem Smartphone.
5. **Einfach wartbar:** Schlanker PHP-8-Stack gegen Supabase Cloud — Deploy in Sekunden statt fragiler Build-Pipelines.

## Accessibility & Inclusion

- Mobil komfortable Touch-Targets (`>= 44px`), Mindestschriftgröße `>= 11px`, `font-size: 16px` in Eingabefeldern (kein iOS-Zoom).
- WCAG-AA-Kontraste (`>= 4.5:1` für normalen Text) und Respekt für `prefers-reduced-motion`.
- Zugang auch für Kinder und Mitglieder ohne eigene E-Mail-Adresse (Telefonnummer + Einmal-Code).
