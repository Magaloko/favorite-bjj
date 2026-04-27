import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Datenschutzerklärung | Favorite BJJ',
  description: 'Datenschutzerklärung der Favorite Brazilian Jiu-Jitsu Academy Wien gemäß DSGVO.',
  robots: { index: true, follow: false },
}

export default function DatenschutzPage() {
  return (
    <div className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="mb-2 text-3xl font-black text-foreground">Datenschutzerklärung</h1>
      <p className="mb-10 text-xs text-muted-foreground">Stand: April 2026 · gemäß DSGVO, DSG (Österreich) und TKG</p>

      <Section title="1. Verantwortlicher">
        <p>
          Favorite Brazilian Jiu-Jitsu Academy<br />
          Johannagasse 29-35/15/R02<br />
          1050 Wien, Österreich<br />
          Telefon: +43 681 81140945<br />
          E-Mail: info@favorite-jiujitsu.at<br />
          Website: https://www.favbjj.at
        </p>
      </Section>

      <Section title="2. Grundsätze der Datenverarbeitung">
        <p>
          Wir verarbeiten personenbezogene Daten nur, soweit dies gesetzlich erlaubt ist oder Sie eingewilligt haben.
          Personenbezogene Daten werden nur für den angegebenen Zweck gespeichert und nach Wegfall des Zwecks
          oder auf Ihren Wunsch hin gelöscht.
        </p>
      </Section>

      <Section title="3. Erhobene Daten & Zwecke">
        <SubHeading>3.1 Besuch der Website</SubHeading>
        <p>
          Beim Aufrufen unserer Website werden durch den Browser automatisch Informationen an unseren Server gesendet.
          Diese umfassen: IP-Adresse (anonymisiert), Datum und Uhrzeit des Zugriffs, aufgerufene URL,
          Referrer-URL, verwendeter Browser und Betriebssystem. Diese Daten werden zur technischen Bereitstellung
          der Website verarbeitet (Art. 6 Abs. 1 lit. f DSGVO).
        </p>

        <SubHeading>3.2 Kontaktformular & E-Mail</SubHeading>
        <p>
          Wenn Sie uns per Kontaktformular oder E-Mail kontaktieren, verarbeiten wir Ihren Namen, Ihre
          E-Mail-Adresse und den Nachrichteninhalt zur Bearbeitung Ihrer Anfrage
          (Art. 6 Abs. 1 lit. b DSGVO). Die Daten werden nach Erledigung der Anfrage gelöscht,
          sofern keine gesetzlichen Aufbewahrungspflichten bestehen.
        </p>

        <SubHeading>3.3 Mitgliedschaft & Vertragsabwicklung</SubHeading>
        <p>
          Zur Verwaltung von Mitgliedschaften (Anmeldung, Kursplanung, Abrechnung) verarbeiten wir:
          Name, Adresse, Geburtsdatum, Telefonnummer, E-Mail-Adresse sowie Zahlungsdaten.
          Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (Vertragserfüllung).
          Rechnungsrelevante Daten werden gemäß § 132 BAO 7 Jahre aufbewahrt.
        </p>
      </Section>

      <Section title="4. Google Analytics 4">
        <p>
          Diese Website verwendet Google Analytics 4, einen Webanalysedienst der Google Ireland Limited,
          Gordon House, Barrow Street, Dublin 4, Irland (&bdquo;Google&ldquo;). Google Analytics verwendet
          Cookies, um die Nutzung der Website zu analysieren. Die dabei erzeugten Informationen werden
          in der Regel an einen Server von Google in den USA übertragen und dort gespeichert.
        </p>
        <p className="mt-3">
          Wir haben IP-Anonymisierung aktiviert: Ihre IP-Adresse wird innerhalb der EU gekürzt,
          bevor sie an Google übermittelt wird. Die Verarbeitung erfolgt auf Grundlage Ihrer Einwilligung
          (Art. 6 Abs. 1 lit. a DSGVO), die Sie jederzeit widerrufen können.
        </p>
        <p className="mt-3">
          Datenübertragung in Drittstaaten: Google LLC ist unter dem EU-US Data Privacy Framework zertifiziert.
          Weitere Informationen: <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-red-600 hover:underline">policies.google.com/privacy</a>.
        </p>
        <p className="mt-3">
          Sie können die Speicherung von Cookies durch eine entsprechende Einstellung Ihres Browsers ablehnen.
          Alternativ können Sie der Datenerfassung durch Google Analytics über den
          <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className="ml-1 text-red-600 hover:underline">Google Analytics Opt-out Browser Add-on</a> widersprechen.
        </p>
      </Section>

      <Section title="5. Cookies">
        <p>
          Unsere Website verwendet folgende Arten von Cookies:
        </p>
        <table className="mt-3 w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="py-2 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Cookie</th>
              <th className="py-2 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Zweck</th>
              <th className="py-2 text-left text-xs font-bold uppercase tracking-wider text-muted-foreground">Laufzeit</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-border">
              <td className="py-2 font-mono text-xs">_ga, _ga_*</td>
              <td className="py-2">Google Analytics — Nutzungsanalyse</td>
              <td className="py-2">2 Jahre</td>
            </tr>
            <tr className="border-b border-border">
              <td className="py-2 font-mono text-xs">cookie_consent</td>
              <td className="py-2">Speicherung Ihrer Cookie-Einwilligung</td>
              <td className="py-2">1 Jahr</td>
            </tr>
            <tr className="border-b border-border">
              <td className="py-2 font-mono text-xs">lang</td>
              <td className="py-2">Spracheinstellung der Website</td>
              <td className="py-2">Session</td>
            </tr>
            <tr>
              <td className="py-2 font-mono text-xs">sb-* (Supabase)</td>
              <td className="py-2">Authentifizierung für Mitglieder</td>
              <td className="py-2">Session / 7 Tage</td>
            </tr>
          </tbody>
        </table>
      </Section>

      <Section title="6. Instagram-Inhalte">
        <p>
          Auf dieser Website werden Instagram-Beiträge eingebettet (instagram.com/embed.js).
          Beim Laden dieser Inhalte kann Instagram (Meta Platforms Ireland Limited) Daten erheben,
          einschließlich Ihrer IP-Adresse. Wir haben keinen Einfluss auf diese Datenverarbeitung.
          Weitere Informationen: <a href="https://privacycenter.instagram.com/policy" target="_blank" rel="noopener noreferrer" className="text-red-600 hover:underline">Instagram Datenschutzrichtlinie</a>.
        </p>
      </Section>

      <Section title="7. Ihre Rechte">
        <p>Gemäß DSGVO haben Sie folgende Rechte gegenüber uns als Verantwortlichem:</p>
        <ul className="mt-3 space-y-1 text-sm">
          <li><strong>Auskunft</strong> (Art. 15 DSGVO): Recht auf Auskunft über die zu Ihrer Person verarbeiteten Daten.</li>
          <li><strong>Berichtigung</strong> (Art. 16 DSGVO): Recht auf Berichtigung unrichtiger Daten.</li>
          <li><strong>Löschung</strong> (Art. 17 DSGVO): Recht auf Löschung Ihrer Daten (&bdquo;Recht auf Vergessenwerden&ldquo;).</li>
          <li><strong>Einschränkung</strong> (Art. 18 DSGVO): Recht auf Einschränkung der Verarbeitung.</li>
          <li><strong>Datenübertragbarkeit</strong> (Art. 20 DSGVO): Recht auf Herausgabe Ihrer Daten in einem maschinenlesbaren Format.</li>
          <li><strong>Widerspruch</strong> (Art. 21 DSGVO): Recht auf Widerspruch gegen die Verarbeitung auf Basis berechtigter Interessen.</li>
          <li><strong>Widerruf</strong> (Art. 7 Abs. 3 DSGVO): Einwilligungen können jederzeit widerrufen werden.</li>
        </ul>
        <p className="mt-4">
          Zur Ausübung Ihrer Rechte wenden Sie sich an: <a href="mailto:info@favorite-jiujitsu.at" className="text-red-600 hover:underline">info@favorite-jiujitsu.at</a>
        </p>
      </Section>

      <Section title="8. Beschwerderecht">
        <p>
          Sie haben das Recht, sich bei der österreichischen Datenschutzbehörde zu beschweren:
        </p>
        <p className="mt-2 text-sm">
          Österreichische Datenschutzbehörde<br />
          Barichgasse 40-42, 1030 Wien<br />
          <a href="https://www.dsb.gv.at" target="_blank" rel="noopener noreferrer" className="text-red-600 hover:underline">www.dsb.gv.at</a>
        </p>
      </Section>

      <Section title="9. Datensicherheit">
        <p>
          Diese Website nutzt HTTPS-Verschlüsselung (TLS). Wir treffen technische und organisatorische
          Maßnahmen zum Schutz Ihrer Daten gegen unberechtigten Zugriff, Verlust oder Manipulation.
        </p>
      </Section>

      <Section title="10. Änderungen dieser Datenschutzerklärung">
        <p>
          Wir behalten uns vor, diese Datenschutzerklärung anzupassen, wenn sich die Rechtslage oder
          unsere Datenverarbeitungspraktiken ändern. Die jeweils aktuelle Version ist auf dieser Seite abrufbar.
        </p>
      </Section>
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-8">
      <h2 className="mb-3 text-lg font-black text-foreground">{title}</h2>
      <div className="space-y-2 text-sm text-muted-foreground">{children}</div>
    </section>
  )
}

function SubHeading({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-1 mt-4 font-bold text-foreground">{children}</h3>
}
