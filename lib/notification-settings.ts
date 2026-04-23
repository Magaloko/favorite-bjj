// Pure constants and types — safe to import from Client Components.
// DB access functions are in notification-settings.server.ts

// All known notification event types
export const ALL_NOTIFICATION_EVENTS = [
  'lead.created',
  'lead.status_changed',
  'user.registered',
  'user.login',
  'booking.created',
  'booking.cancelled',
  'checkin.recorded',
  'session.created',
  'session.updated',
  'session.cancelled',
  'belt.promoted',
  'member.updated',
  'member.role_changed',
  'classtype.upserted',
  'classtype.deleted',
  'gym.info_updated',
  'gym.hours_updated',
  'gym.policies_updated',
  'waitlist.promoted',
  'training.reminder',
  'member.belt_promoted',
  'trial.confirmation',
  'monthly.report',
  'birthday.wish',
] as const

export type NotificationEventKey = typeof ALL_NOTIFICATION_EVENTS[number]

export interface ChannelSettings {
  email: boolean
  telegram: boolean
}

export type NotificationSettingsMap = Record<NotificationEventKey, ChannelSettings>

/** Human-readable labels for each event type (for the admin UI) */
export const EVENT_LABELS: Record<NotificationEventKey, string> = {
  'lead.created':         'Neuer Lead',
  'lead.status_changed':  'Lead Status geändert',
  'user.registered':      'Neues Mitglied registriert',
  'user.login':           'Mitglied eingeloggt',
  'booking.created':      'Training gebucht',
  'booking.cancelled':    'Buchung storniert',
  'checkin.recorded':     'Check-in erfasst',
  'session.created':      'Training eingesetzt',
  'session.updated':      'Training geändert',
  'session.cancelled':    'Training abgesagt',
  'belt.promoted':        'Gürtelprüfung (intern)',
  'member.updated':       'Mitglied aktualisiert',
  'member.role_changed':  'Rolle geändert',
  'classtype.upserted':   'Trainingstyp angelegt/geändert',
  'classtype.deleted':    'Trainingstyp gelöscht',
  'gym.info_updated':     'Gym-Info aktualisiert',
  'gym.hours_updated':    'Öffnungszeiten geändert',
  'gym.policies_updated': 'Hausregeln/Preise geändert',
  'waitlist.promoted':    'Warteliste: Platz frei',
  'training.reminder':    'Training-Erinnerung',
  'member.belt_promoted': 'Gürtelprüfung (an Mitglied)',
  'trial.confirmation':   'Probetraining Bestätigung',
  'monthly.report':       'Monatsreport',
  'birthday.wish':        'Geburtstagswunsch',
}

/** Group events into categories for the UI */
export const EVENT_GROUPS: { label: string; keys: NotificationEventKey[] }[] = [
  {
    label: 'Training & Sessions',
    keys: ['session.created', 'session.updated', 'session.cancelled', 'training.reminder'],
  },
  {
    label: 'Buchungen & Check-ins',
    keys: ['booking.created', 'booking.cancelled', 'checkin.recorded', 'waitlist.promoted'],
  },
  {
    label: 'Mitglieder',
    keys: ['user.registered', 'user.login', 'member.updated', 'member.role_changed', 'belt.promoted', 'member.belt_promoted', 'birthday.wish'],
  },
  {
    label: 'Leads & Probetraining',
    keys: ['lead.created', 'lead.status_changed', 'trial.confirmation'],
  },
  {
    label: 'Gym & System',
    keys: ['gym.info_updated', 'gym.hours_updated', 'gym.policies_updated', 'classtype.upserted', 'classtype.deleted', 'monthly.report'],
  },
]

// Default settings (used as fallback when DB is unavailable)
export const NOTIFICATION_DEFAULTS: NotificationSettingsMap = {
  'lead.created':         { email: true,  telegram: true  },
  'lead.status_changed':  { email: true,  telegram: true  },
  'user.registered':      { email: true,  telegram: true  },
  'user.login':           { email: false, telegram: false },
  'booking.created':      { email: true,  telegram: true  },
  'booking.cancelled':    { email: true,  telegram: true  },
  'checkin.recorded':     { email: false, telegram: true  },
  'session.created':      { email: true,  telegram: true  },
  'session.updated':      { email: true,  telegram: true  },
  'session.cancelled':    { email: true,  telegram: true  },
  'belt.promoted':        { email: true,  telegram: true  },
  'member.updated':       { email: false, telegram: false },
  'member.role_changed':  { email: true,  telegram: true  },
  'classtype.upserted':   { email: false, telegram: true  },
  'classtype.deleted':    { email: true,  telegram: true  },
  'gym.info_updated':     { email: false, telegram: true  },
  'gym.hours_updated':    { email: false, telegram: true  },
  'gym.policies_updated': { email: false, telegram: true  },
  'waitlist.promoted':    { email: true,  telegram: true  },
  'training.reminder':    { email: true,  telegram: true  },
  'member.belt_promoted': { email: true,  telegram: true  },
  'trial.confirmation':   { email: true,  telegram: true  },
  'monthly.report':       { email: true,  telegram: false },
  'birthday.wish':        { email: true,  telegram: false },
}
