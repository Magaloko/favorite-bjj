/**
 * Platform-level branding and copy.
 * This is the SaaS layer above individual gyms — visible on the apex domain
 * (currently favbjj.at) where we pitch the platform itself in addition to
 * showcasing the host gym (Favorite BJJ).
 *
 * Eventually moves to a `platform_settings` row so it's editable without code.
 */

export const PLATFORM = {
  /** Short brandmark — used as logo text */
  name: 'DOJOS',
  /** One-line elevator pitch */
  tagline: 'Die Plattform für Kampfsport-Gyms',
  /** Two-line headline for the platform hero */
  heroHeadline: {
    main: 'Eine Plattform.',
    accent: 'Jeder Kampfsport.',
  },
  /** Subhead under the hero — both audiences in one breath */
  heroSubhead:
    'Finde dein Gym oder eröffne dein eigenes Portal. Booking, Mitgliedschaft, Stundenplan, Coach-Profile — alles in einer App.',
  /** CTAs */
  cta: {
    findGym: 'Gym finden',
    openGym: 'Eigenes Gym-Portal eröffnen',
  },
  /** Sport list shown as a tag strip */
  sports: [
    'Brazilian Jiu-Jitsu',
    'Boxen',
    'Kickboxing',
    'Judo',
    'MMA',
    'Wrestling',
    'Muay Thai',
    'Karate',
    'Sambo',
    'Capoeira',
  ],
  /** Short value props for gym owners */
  forGymOwners: [
    { title: 'In 5 Minuten online', body: 'Eigene Subdomain, Logo, Farben, Stundenplan — direkt einsatzbereit.' },
    { title: 'Members im Selbstservice', body: 'Anmeldung, Buchung, Bezahlung, Trainings-Tracking — automatisiert.' },
    { title: 'Kostenlos starten', body: 'Free-Tier ohne Limits. Pro-Plan später wenn dein Gym wächst.' },
  ],
  /** Short value props for athletes/members */
  forMembers: [
    { title: 'Klassen buchen', body: 'Sieh den Stundenplan deines Gyms, buche mit einem Klick.' },
    { title: 'Trainingstagebuch', body: 'Sessions tracken, Gurt-Progress sehen, Coach-Notizen lesen.' },
    { title: 'Eine App, jedes Gym', body: 'Wechselst du das Gym? Daten und Profil ziehen mit.' },
  ],
} as const

/**
 * Returns true when the current request is hitting the platform's apex
 * (the gym slug equals the apex_gym_id reference). On non-apex subdomains
 * we hide the platform pitch and show only the gym landing.
 *
 * For now this is hard-wired to `favbjj` because that's the apex tenant.
 * When we move to a dedicated platform domain, this flips to "host !== gym".
 */
export function isPlatformApex(slug: string): boolean {
  return slug === 'favbjj'
}
