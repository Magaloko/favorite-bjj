/**
 * SchemaOrg — Structured data (JSON-LD) for the homepage.
 * Reads gym-specific data from gym_settings; falls back gracefully when fields blank.
 * Renders LocalBusiness for every gym; FAQ only when slug === 'favbjj' until each
 * gym can manage its own FAQ entries (Phase 2 onboarding).
 */

import type { GymContext } from '@/lib/gym-context'
import type { GymSettings, OpeningHours } from '@/lib/gym-settings'

const SPORT_LABEL: Record<string, string> = {
  bjj: 'Brazilian Jiu-Jitsu',
  mma: 'Mixed Martial Arts',
  wrestling: 'Wrestling',
  kickboxing: 'Kickboxing',
  grappling: 'Grappling',
}

const DAY_TO_SCHEMA: Record<string, string> = {
  mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday',
  fri: 'Friday', sat: 'Saturday', sun: 'Sunday',
}

function buildOpeningHours(hours: OpeningHours) {
  return Object.entries(hours)
    .filter(([, day]) => !day.closed && day.open && day.close)
    .map(([key, day]) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: DAY_TO_SCHEMA[key],
      opens: day.open,
      closes: day.close,
    }))
}

function buildLocalBusiness(ctx: GymContext, settings: GymSettings, baseUrl: string) {
  const sportLabel = SPORT_LABEL[ctx.sport] ?? ctx.sport.toUpperCase()
  const city = settings.city ?? 'Wien'
  return {
    '@context': 'https://schema.org',
    '@type': 'SportsClub',
    name: settings.name || ctx.name,
    description: `${sportLabel} Gym in ${city}.`,
    url: baseUrl,
    logo: `${baseUrl}/images/android-chrome-512x512.png`,
    image: `${baseUrl}/api/og`,
    ...(settings.phone && { telephone: settings.phone }),
    ...(settings.email && { email: settings.email }),
    priceRange: '€€',
    address: {
      '@type': 'PostalAddress',
      ...(settings.address_line1 && { streetAddress: settings.address_line1 }),
      addressLocality: city,
      ...(settings.postal_code && { postalCode: settings.postal_code }),
      addressCountry: settings.country ?? 'AT',
    },
    openingHoursSpecification: buildOpeningHours(settings.opening_hours),
  }
}

const FAVBJJ_FAQ = {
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

export interface SchemaOrgProps {
  ctx: GymContext
  settings: GymSettings
  baseUrl?: string
}

export function SchemaOrg({ ctx, settings, baseUrl = 'https://www.favbjj.at' }: SchemaOrgProps) {
  const localBusiness = buildLocalBusiness(ctx, settings, baseUrl)
  const includeFaq = ctx.slug === 'favbjj'

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusiness) }}
      />
      {includeFaq && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(FAVBJJ_FAQ) }}
        />
      )}
    </>
  )
}
