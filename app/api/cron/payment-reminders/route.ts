/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/service'
import { notify } from '@/lib/notifications'
import {
  computeOpenAmount,
  formatEUR,
  MONTH_LABELS_SHORT,
  PAYMENT_TYPE_LABELS,
  type MemberPayment,
  type ReminderType,
} from '@/lib/payments/types'

/**
 * Daily cron job — sends payment reminders for upcoming or overdue dues.
 * Skips payments that are already 'paid', 'waived', or 'awaiting_confirmation'
 * (member already reported a transfer or trainer collected cash).
 *
 * Chain:
 *  - -3 days before due_date  -> 'before_due'
 *  - +3 days after due_date   -> 'friendly'
 *  - +14 days after due_date  -> 'overdue'
 *
 * Secured via CRON_SECRET env var.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get('authorization')
  const expected = process.env.CRON_SECRET
  if (!expected || authHeader !== `Bearer ${expected}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const supabase = createServiceRoleClient()
  const today = new Date()
  const todayStr = today.toISOString().slice(0, 10)

  const [{ data: paymentsRaw, error }, { data: remindersRaw }, { data: gymSettings }] = await Promise.all([
    (supabase as any)
      .from('member_payments')
      .select('*')
      .in('status', ['pending', 'overdue', 'partial'])
      .not('due_date', 'is', null),
    (supabase as any)
      .from('payment_reminders')
      .select('payment_id, reminder_type'),
    (supabase as any)
      .from('gym_settings')
      .select('bank_iban')
      .limit(1)
      .maybeSingle(),
  ])

  if (error) {
    console.error('[cron/payment-reminders] query error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  const sentSet = new Set<string>(
    ((remindersRaw ?? []) as Array<{ payment_id: string; reminder_type: string }>)
      .map(r => `${r.payment_id}:${r.reminder_type}`),
  )

  const payments = (paymentsRaw ?? []) as MemberPayment[]
  const profileIds = Array.from(new Set(payments.map(p => p.profile_id)))
  const { data: profiles } = profileIds.length > 0
    ? await supabase.from('profiles').select('id, full_name, email').in('id', profileIds)
    : { data: [] }

  const profileMap = new Map<string, { full_name: string | null; email: string | null }>()
  for (const p of profiles ?? []) {
    profileMap.set(p.id, { full_name: p.full_name, email: p.email })
  }

  let remindersSent = 0
  let remindersFailed = 0
  let markedOverdue = 0

  for (const payment of payments) {
    if (!payment.due_date) continue
    const openAmount = computeOpenAmount(payment)
    if (openAmount <= 0) continue

    const dueMs = new Date(`${payment.due_date}T00:00:00Z`).getTime()
    const todayMs = new Date(`${todayStr}T00:00:00Z`).getTime()
    const diffDays = Math.round((todayMs - dueMs) / (1000 * 60 * 60 * 24))

    // Automatically mark pending past-due payments as overdue
    if (payment.status === 'pending' && diffDays >= 1) {
      await (supabase as any)
        .from('member_payments')
        .update({ status: 'overdue', updated_at: new Date().toISOString() })
        .eq('id', payment.id)
      markedOverdue++
    }

    let reminderType: ReminderType | null = null
    if (diffDays === -3) reminderType = 'before_due'
    else if (diffDays >= 3 && diffDays < 14) reminderType = 'friendly'
    else if (diffDays >= 14) reminderType = 'overdue'

    if (!reminderType) continue
    if (sentSet.has(`${payment.id}:${reminderType}`)) continue

    const profile = profileMap.get(payment.profile_id)
    if (!profile?.email) continue

    const period = payment.month
      ? `${MONTH_LABELS_SHORT[payment.month - 1]} ${payment.year}`
      : `${PAYMENT_TYPE_LABELS[payment.payment_type]} ${payment.year}`

    try {
      await notify(
        {
          type: 'payment.reminder',
          data: {
            memberName: profile.full_name ?? 'Mitglied',
            memberEmail: profile.email,
            amount: formatEUR(openAmount),
            period,
            dueDate: payment.due_date,
            referenceCode: payment.reference_code,
            iban: gymSettings?.bank_iban ?? null,
            isOverdue: diffDays >= 1,
          },
        },
        { targetProfileId: payment.profile_id },
      )

      await (supabase as any).from('payment_reminders').insert({
        payment_id: payment.id,
        profile_id: payment.profile_id,
        channel: 'email',
        reminder_type: reminderType,
      })

      sentSet.add(`${payment.id}:${reminderType}`)
      remindersSent++
    } catch (err) {
      console.error('[cron/payment-reminders] failed for payment', payment.id, err)
      remindersFailed++
    }
  }

  return NextResponse.json({
    ok: true,
    checked: payments.length,
    markedOverdue,
    remindersSent,
    remindersFailed,
  })
}
