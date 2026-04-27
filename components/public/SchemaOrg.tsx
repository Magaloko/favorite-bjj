/**
 * SchemaOrg — Structured data (JSON-LD) for the homepage.
 * Includes LocalBusiness (SportsClub) + FAQPage schemas.
 * Renders as <script type="application/ld+json"> for Google/AI crawlers.
 */

const LOCAL_BUSINESS = {
  '@context': 'https://schema.org',
  '@type': 'SportsClub',
  name: 'Favorite Brazilian Jiu-Jitsu Academy',
  alternateName: 'Favorite BJJ Wien',
  description:
    'Brazilian Jiu-Jitsu Gym in Wien. Gi, No-Gi, Wrestling und Kindertraining. Alle Levels willkommen.',
  url: 'https://www.favbjj.at',
  logo: 'https://www.favbjj.at/images/android-chrome-512x512.png',
  image: 'https://www.favbjj.at/api/og',
  telephone: '+43 681 81140945',
  email: 'info@favorite-jiujitsu.at',
  foundingDate: '2025',
  priceRange: '€€',
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Johannagasse 29-35/15/R02',
    addressLocality: 'Wien',
    postalCode: '1050',
    addressCountry: 'AT',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 48.1933,
    longitude: 16.3644,
  },
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Monday',    opens: '16:30', closes: '20:45' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Tuesday',   opens: '18:00', closes: '20:45' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Wednesday', opens: '16:30', closes: '19:15' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Thursday',  opens: '18:00', closes: '20:45' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: 'Friday',    opens: '16:30', closes: '20:45' },
  ],
  sameAs: [
    'https://www.instagram.com/favorite.jiujitsu.academy/',
  ],
}

const FAQ = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Kann ich Brazilian Jiu-Jitsu als Anfänger lernen?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Ja! Favorite BJJ bietet spezielle Anfängerkurse für Gi und No-Gi an. Alle Levels sind willkommen — eine Woche Probetraining ist kostenlos.',
      },
    },
    {
      '@type': 'Question',
      name: 'Wie viel kostet eine BJJ-Mitgliedschaft bei Favorite BJJ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Die Mitgliedschaft startet ab 60 €/Monat (Kinder), 70 €/Monat (Studenten) und 80 €/Monat (Erwachsene) — jeweils bei 12-monatiger Laufzeit. Die erste Woche ist gratis.',
      },
    },
    {
      '@type': 'Question',
      name: 'Wo befindet sich das Favorite BJJ Gym in Wien?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Johannagasse 29-35/15/R02, 1050 Wien (5. Bezirk, Margareten). Gut erreichbar mit öffentlichen Verkehrsmitteln.',
      },
    },
    {
      '@type': 'Question',
      name: 'Gibt es BJJ-Kurse für Kinder?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Ja, Kids Jiu-Jitsu für Kinder von 5–14 Jahren, 4× pro Woche. Geeignet für absolute Anfänger.',
      },
    },
    {
      '@type': 'Question',
      name: 'Was ist der Unterschied zwischen Gi und No-Gi BJJ?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Gi BJJ wird mit Kimono trainiert — Griffe am Gi sind erlaubt. No-Gi wird ohne Gi trainiert, ist schneller und explosiver. Wir bieten beide Stile an.',
      },
    },
  ],
}

export function SchemaOrg() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(LOCAL_BUSINESS) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(FAQ) }}
      />
    </>
  )
}
