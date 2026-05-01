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
  /** Full feature catalog for gym owners */
  gymFeatures: [
    { icon: 'Users', title: 'Member Management', body: 'Mitglieder, Rollen (Owner/Coach/Trainer/Member), Profile, Rang/Belt-Status.' },
    { icon: 'CalendarClock', title: 'Schedule Builder', body: 'Wöchentlicher Stundenplan, wiederkehrende Klassen, Ausfälle & Vertretungen.' },
    { icon: 'Wallet', title: 'Preise & Pläne', body: 'Monatlich, Quartal, Studenten-Tarife. Beitrittsgebühr konfigurierbar.' },
    { icon: 'Palette', title: 'Theme Editor', body: 'Eigene Farben, Schriften, Border-Radius. Live-Preview.' },
    { icon: 'PenTool', title: 'Blog & Content', body: 'Eigener SEO-Blog mit Rich-Text-Editor, Cover-Images, Kategorien.' },
    { icon: 'UserCircle2', title: 'Coach Profile', body: 'Trainer-Bios mit Foto, Erfahrung, Spezialisierungen, Erfolgen.' },
    { icon: 'GraduationCap', title: 'Curriculum', body: 'Lehrplan-Builder. Session-Plans, Techniken, Wochen-Themen.' },
    { icon: 'FileQuestion', title: 'Quiz Creator', body: 'Eigene Lern-Quizzes für Members. Fortschritt sichtbar.' },
    { icon: 'Megaphone', title: 'Broadcasts', body: 'Mass-Nachrichten per Email an alle Members oder Segmente.' },
    { icon: 'Tag', title: 'Discount Codes', body: 'Promo-Codes für Aktionen, Studenten, Kollegen-Empfehlung.' },
    { icon: 'Trophy', title: 'Wettkämpfe', body: 'Turniere anlegen, Anmeldungen tracken, Ergebnisse veröffentlichen.' },
    { icon: 'BarChart3', title: 'Analytics', body: 'Member-Trends, Auslastung, Churn-Risiko, Active-Members.' },
  ],
  /** Full feature catalog for athletes/members */
  memberFeatures: [
    { icon: 'CalendarCheck', title: 'Klassen buchen', body: 'Stundenplan in Echtzeit, ein Klick und du bist drin. Cancel jederzeit.' },
    { icon: 'NotebookPen', title: 'Trainings-Log', body: 'Jede Session getrackt — Techniken, Sparring, Coach-Notizen.' },
    { icon: 'Award', title: 'Rang-Progress', body: 'Belt, Rang oder Level — automatisch getrackt und klar visualisiert.' },
    { icon: 'TrendingUp', title: 'Skills', body: 'Welche Techniken du schon beherrschst. Fortschritt schwarz auf weiß.' },
    { icon: 'Brain', title: 'Quizzes', body: 'Lerne Techniken & Theorie mit interaktiven Quizzes deines Coaches.' },
    { icon: 'Users2', title: 'Sparring-Ratings', body: 'Bewerte Trainingspartner, sieh wer zu deinem Style passt.' },
    { icon: 'Trophy', title: 'Wettkämpfe', body: 'Anmeldung & Tracking deiner Turniere, Bracket-Übersicht.' },
    { icon: 'Crown', title: 'Leaderboard', body: 'Vergleich mit anderen — wer trainiert am häufigsten?' },
    { icon: 'Timer', title: 'Built-in Timer', body: 'Round-Timer für Sparring, Drills, HIIT — custom Intervalle.' },
    { icon: 'Bell', title: 'Smart Notifications', body: 'Reminder vorm Training, Klassen-Updates, Coach-Nachrichten.' },
    { icon: 'Globe', title: 'Multi-Language', body: 'Deutsch oder Englisch — ein Klick zum Wechseln.' },
    { icon: 'MessageSquareText', title: 'Coach-Notes', body: 'Lies was dein Coach über deine Sessions geschrieben hat.' },
  ],
  /** Short value props for gym owners (used elsewhere) */
  forGymOwners: [
    { title: 'In 5 Minuten online', body: 'Eigene Subdomain, Logo, Farben, Stundenplan — direkt einsatzbereit.' },
    { title: 'Members im Selbstservice', body: 'Anmeldung, Buchung, Bezahlung, Trainings-Tracking — automatisiert.' },
    { title: 'Kostenlos starten', body: 'Free-Tier ohne Limits. Pro-Plan später wenn dein Gym wächst.' },
  ],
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
