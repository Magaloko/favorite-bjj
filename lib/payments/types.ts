// lib/payments/types.ts

export type PaymentType =
  | 'monthly'
  | 'enrollment'
  | 'exam_fee'
  | 'event'
  | 'gear'
  | 'other'

export type PaymentStatus =
  | 'pending'
  | 'awaiting_confirmation'
  | 'paid'
  | 'partial'
  | 'overdue'
  | 'waived'

export type PaymentMethod = 'bar' | 'ueberweisung' | 'karte' | 'sepa'

export type ReminderChannel = 'email' | 'telegram' | 'whatsapp' | 'manual'
export type ReminderType = 'before_due' | 'friendly' | 'overdue' | 'escalation'

export interface MemberPayment {
  id: string
  gym_id: string | null
  profile_id: string
  subscription_id: string | null
  year: number
  month: number | null
  payment_type: PaymentType
  description: string | null
  expected_amount: number
  amount: number
  status: PaymentStatus
  payment_method: PaymentMethod | null
  reference_code: string | null
  due_date: string | null
  paid_at: string | null
  received_by: string | null
  confirmed_by: string | null
  confirmed_at: string | null
  notes: string | null
  created_by: string | null
  created_at: string
  updated_at: string
}

export interface PaymentReminder {
  id: string
  payment_id: string
  profile_id: string
  channel: ReminderChannel
  reminder_type: ReminderType
  sent_by: string | null
  sent_at: string
  notes: string | null
}

export interface PaymentMatrixRow {
  profileId: string
  fullName: string
  email: string | null
  createdAt: string
  subscriptionCategory: string | null
  expectedMonthly: number
  preferredMethod: PaymentMethod | null
  billingDay: number | null
  months: Record<number, MemberPayment | null>
  totalPaid: number
  totalOpen: number
}

export interface PaymentMatrixData {
  year: number
  rows: PaymentMatrixRow[]
  awaitingConfirmation: Array<MemberPayment & { memberName: string; receivedByName: string | null }>
  oneOffPayments: Array<MemberPayment & { memberName: string }>
  stats: {
    collectedThisYear: number
    openTotal: number
    overdueMemberCount: number
    awaitingCount: number
    paidRatePct: number
  }
}

export const PAYMENT_TYPE_LABELS: Record<PaymentType, string> = {
  monthly: 'Monatsbeitrag',
  enrollment: 'Einschreibegebühr',
  exam_fee: 'Prüfungsgebühr',
  event: 'Turnier / Seminar',
  gear: 'Ausrüstung',
  other: 'Sonstiges',
}

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  pending: 'Offen',
  awaiting_confirmation: 'Prüfung',
  paid: 'Bezahlt',
  partial: 'Teilzahlung',
  overdue: 'Überfällig',
  waived: 'Erlassen',
}

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  bar: 'Bar',
  ueberweisung: 'Überweisung / Karte',
  karte: 'Karte (vor Ort)',
  sepa: 'SEPA',
}

export const MONTH_LABELS_SHORT = [
  'Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun',
  'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez',
]

export function generateReferenceCode(year: number, month: number | null, memberName: string | null): string {
  const clean = (memberName ?? 'MITGLIED')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 14) || 'MITGLIED'
  const period = month ? `${year}-${String(month).padStart(2, '0')}` : `${year}-EINM`
  return `TBT-${period}-${clean}`
}

export function formatEUR(amount: number): string {
  return new Intl.NumberFormat('de-AT', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export function formatDateTimeDE(iso: string | null): string {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('de-AT', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function computeOpenAmount(p: Pick<MemberPayment, 'status' | 'expected_amount' | 'amount'>): number {
  if (p.status === 'paid' || p.status === 'waived') return 0
  return Math.max(0, Number(p.expected_amount) - Number(p.amount))
}
