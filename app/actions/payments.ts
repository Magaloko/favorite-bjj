/* eslint-disable @typescript-eslint/no-explicit-any */
'use server'

import { z } from 'zod'
import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { assertOwner, assertStaff } from '@/lib/auth'
import { logAudit } from '@/lib/audit'
import { notify } from '@/lib/notifications'
import {
  computeOpenAmount,
  formatEUR,
  generateReferenceCode,
  MONTH_LABELS_SHORT,
  PAYMENT_METHOD_LABELS,
  PAYMENT_TYPE_LABELS,
  type MemberPayment,
  type PaymentMatrixData,
  type PaymentMatrixRow,
  type PaymentMethod,
  type PaymentStatus,
  type PaymentType,
  type ReminderChannel,
  type ReminderType,
} from '@/lib/payments/types'

const paymentTypeSchema = z.enum(['monthly', 'enrollment', 'exam_fee', 'event', 'gear', 'other'])
const paymentStatusSchema = z.enum(['pending', 'awaiting_confirmation', 'paid', 'partial', 'overdue', 'waived'])
const paymentMethodSchema = z.enum(['bar', 'ueberweisung', 'karte', 'sepa'])

const upsertPaymentSchema = z.object({
  id: z.string().uuid().optional(),
  profile_id: z.string().uuid(),
  subscription_id: z.string().uuid().optional().nullable(),
  year: z.number().int().min(2020).max(2100),
  month: z.number().int().min(1).max(12).optional().nullable(),
  payment_type: paymentTypeSchema.default('monthly'),
  description: z.string().max(200).optional().nullable(),
  expected_amount: z.number().nonnegative(),
  amount: z.number().nonnegative(),
  status: paymentStatusSchema.default('pending'),
  payment_method: paymentMethodSchema.optional().nullable(),
  reference_code: z.string().max(80).optional().nullable(),
  due_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  paid_at: z.string().optional().nullable(),
  notes: z.string().max(500).optional().nullable(),
})

export type UpsertPaymentInput = z.infer<typeof upsertPaymentSchema>

function revalidatePaymentPaths(profileId?: string) {
  revalidatePath('/admin/zahlungen')
  revalidatePath('/admin/mitglieder')
  if (profileId) revalidatePath(`/admin/mitglieder/${profileId}`)
  revalidatePath('/konto')
  revalidatePath('/dashboard')
}

export async function getPaymentMatrix(year: number): Promise<{ data?: PaymentMatrixData; error?: string }> {
  const auth = await assertOwner()
  if ('error' in auth) return { error: auth.error }

  const supabase = await createClient()

  const [{ data: profiles, error: profilesErr }, { data: subscriptions }, { data: paymentsRaw, error: paymentsErr }] =
    await Promise.all([
      supabase
        .from('profiles')
        .select('id, full_name, email, created_at, role')
        .order('full_name', { ascending: true, nullsFirst: false }),
      supabase
        .from('subscriptions')
        .select('id, profile_id, category, price_per_month, status, payment_method, discount_amount, billing_day')
        .in('status', ['active', 'paused']),
      (supabase as any)
        .from('member_payments')
        .select('*')
        .eq('year', year)
        .order('created_at', { ascending: false }),
    ])

  if (profilesErr) return { error: profilesErr.message }
  if (paymentsErr) {
    // Graceful message when migration hasn't been applied yet
    return { error: `Zahlungstabelle nicht verfügbar: ${paymentsErr.message}` }
  }

  const payments = (paymentsRaw ?? []) as MemberPayment[]
  const nameById = new Map<string, string>()
  for (const p of profiles ?? []) {
    nameById.set(p.id, p.full_name ?? p.email ?? 'Unbekannt')
  }

  const subByProfile = new Map<string, any>()
  for (const s of (subscriptions ?? []) as any[]) {
    if (!subByProfile.has(s.profile_id)) subByProfile.set(s.profile_id, s)
  }

  const monthlyByProfile = new Map<string, Record<number, MemberPayment | null>>()
  const awaitingConfirmation: PaymentMatrixData['awaitingConfirmation'] = []
  const oneOffPayments: PaymentMatrixData['oneOffPayments'] = []

  for (const p of payments) {
    if (p.status === 'awaiting_confirmation') {
      awaitingConfirmation.push({
        ...p,
        memberName: nameById.get(p.profile_id) ?? 'Unbekannt',
        receivedByName: p.received_by ? (nameById.get(p.received_by) ?? null) : null,
      })
    }
    if (p.month === null) {
      oneOffPayments.push({
        ...p,
        memberName: nameById.get(p.profile_id) ?? 'Unbekannt',
      })
    } else if (p.payment_type === 'monthly') {
      if (!monthlyByProfile.has(p.profile_id)) {
        monthlyByProfile.set(p.profile_id, {})
      }
      monthlyByProfile.get(p.profile_id)![p.month] = p
    }
  }

  let collectedThisYear = 0
  let openTotal = 0
  let overdueMemberCount = 0
  let expectedCount = 0
  let paidCount = 0

  const rows: PaymentMatrixRow[] = (profiles ?? []).map((prof) => {
    const sub = subByProfile.get(prof.id)
    const monthsMap: Record<number, MemberPayment | null> = {}
    const existing = monthlyByProfile.get(prof.id) ?? {}
    let totalPaid = 0
    let totalOpen = 0
    let hasOverdueOrPartial = false

    for (let m = 1; m <= 12; m++) {
      const cell = existing[m] ?? null
      monthsMap[m] = cell
      if (cell) {
        if (cell.status === 'paid' || cell.status === 'partial') {
          totalPaid += Number(cell.amount)
        }
        const open = computeOpenAmount(cell)
        totalOpen += open
        if (cell.status !== 'waived') {
          expectedCount++
          if (cell.status === 'paid') paidCount++
        }
        if (cell.status === 'overdue' || cell.status === 'partial') {
          hasOverdueOrPartial = true
        }
      }
    }

    collectedThisYear += totalPaid
    openTotal += totalOpen
    if (hasOverdueOrPartial) overdueMemberCount++

    const discount = Number(sub?.discount_amount ?? 0)
    const basePrice = Number(sub?.price_per_month ?? 0)

    return {
      profileId: prof.id,
      fullName: prof.full_name ?? prof.email ?? 'Unbekannt',
      email: prof.email ?? null,
      createdAt: prof.created_at,
      subscriptionCategory: sub?.category ?? null,
      expectedMonthly: Math.max(0, basePrice - discount),
      preferredMethod: (sub?.payment_method as PaymentMethod | null) ?? null,
      billingDay: sub?.billing_day ?? null,
      months: monthsMap,
      totalPaid,
      totalOpen,
    }
  })

  // Also include one-off payments in totals
  for (const p of oneOffPayments) {
    if (p.status === 'paid' || p.status === 'partial') {
      collectedThisYear += Number(p.amount)
    }
    openTotal += computeOpenAmount(p)
  }

  return {
    data: {
      year,
      rows,
      awaitingConfirmation,
      oneOffPayments,
      stats: {
        collectedThisYear,
        openTotal,
        overdueMemberCount,
        awaitingCount: awaitingConfirmation.length,
        paidRatePct: expectedCount > 0 ? Math.round((paidCount / expectedCount) * 100) : 0,
      },
    },
  }
}

export async function getMemberPayments(profileId: string): Promise<MemberPayment[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data } = await (supabase as any)
    .from('member_payments')
    .select('*')
    .eq('profile_id', profileId)
    .order('year', { ascending: false })
    .order('month', { ascending: false, nullsFirst: true })
    .order('created_at', { ascending: false })

  return (data ?? []) as MemberPayment[]
}

export async function upsertPayment(
  input: UpsertPaymentInput,
): Promise<{ success?: true; id?: string; error?: string }> {
  const parsed = upsertPaymentSchema.safeParse(input)
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Ungültige Eingabe.' }

  const auth = await assertOwner()
  if ('error' in auth) return { error: auth.error }

  const supabase = await createClient()
  const nowIso = new Date().toISOString()

  const { data: member } = await (supabase as any)
    .from('profiles')
    .select('full_name, gym_id')
    .eq('id', parsed.data.profile_id)
    .single() as { data: { full_name: string | null; gym_id: string | null } | null }

  const isPaid = parsed.data.status === 'paid'
  const refCode =
    parsed.data.reference_code?.trim() ||
    generateReferenceCode(parsed.data.year, parsed.data.month ?? null, member?.full_name ?? null)

  const payload: Record<string, unknown> = {
    ...(parsed.data.id ? { id: parsed.data.id } : {}),
    gym_id: (member as any)?.gym_id ?? null,
    profile_id: parsed.data.profile_id,
    subscription_id: parsed.data.subscription_id ?? null,
    year: parsed.data.year,
    month: parsed.data.month ?? null,
    payment_type: parsed.data.payment_type,
    description: parsed.data.description?.trim() || null,
    expected_amount: parsed.data.expected_amount,
    amount: parsed.data.amount,
    status: parsed.data.status,
    payment_method: parsed.data.payment_method ?? null,
    reference_code: refCode,
    due_date: parsed.data.due_date ?? null,
    paid_at: isPaid ? (parsed.data.paid_at ?? nowIso) : (parsed.data.paid_at ?? null),
    confirmed_by: isPaid ? auth.userId : null,
    confirmed_at: isPaid ? nowIso : null,
    received_by: isPaid ? auth.userId : null,
    notes: parsed.data.notes?.trim() || null,
    updated_at: nowIso,
  }

  if (!parsed.data.id) {
    payload.created_by = auth.userId
  }

  const { data: row, error } = await (supabase as any)
    .from('member_payments')
    .upsert(payload)
    .select('id')
    .single()

  if (error) {
    console.error('[payments] upsert error:', error)
    return { error: `Speichern fehlgeschlagen: ${error.message}` }
  }

  await logAudit({
    action: parsed.data.id ? 'payment.updated' : 'payment.created',
    targetType: 'profile',
    targetId: parsed.data.profile_id,
    meta: {
      year: parsed.data.year,
      month: parsed.data.month ?? null,
      type: parsed.data.payment_type,
      amount: parsed.data.amount,
      status: parsed.data.status,
      method: parsed.data.payment_method ?? null,
    },
  })

  revalidatePaymentPaths(parsed.data.profile_id)
  return { success: true, id: row.id }
}

export async function confirmPayment(id: string): Promise<{ success?: true; error?: string }> {
  const auth = await assertOwner()
  if ('error' in auth) return { error: auth.error }

  const supabase = await createClient()
  const nowIso = new Date().toISOString()

  const { data: existing, error: fetchErr } = await (supabase as any)
    .from('member_payments')
    .select('id, profile_id, year, month, payment_type, payment_method, expected_amount, amount, paid_at')
    .eq('id', id)
    .single()

  if (fetchErr || !existing) return { error: 'Zahlung nicht gefunden.' }

  const finalAmount = Number(existing.amount) > 0 ? Number(existing.amount) : Number(existing.expected_amount)
  const confirmedPaidAt = existing.paid_at ?? nowIso

  const { error } = await (supabase as any)
    .from('member_payments')
    .update({
      status: 'paid',
      amount: finalAmount,
      paid_at: confirmedPaidAt,
      confirmed_by: auth.userId,
      confirmed_at: nowIso,
      updated_at: nowIso,
    })
    .eq('id', id)

  if (error) return { error: error.message }

  await logAudit({
    action: 'payment.confirmed',
    targetType: 'payment',
    targetId: id,
    meta: { profile_id: existing.profile_id, amount: finalAmount },
  })

  // Best-effort confirmation notification to the member
  try {
    const { data: prof } = await supabase
      .from('profiles')
      .select('full_name, email')
      .eq('id', existing.profile_id)
      .single()
    if (prof?.email) {
      const period = existing.month
        ? `${MONTH_LABELS_SHORT[existing.month - 1]} ${existing.year}`
        : `${PAYMENT_TYPE_LABELS[existing.payment_type as PaymentType]} ${existing.year}`
      const methodLabel = existing.payment_method
        ? PAYMENT_METHOD_LABELS[existing.payment_method as PaymentMethod]
        : '—'
      await notify(
        {
          type: 'payment.received',
          data: {
            memberName: prof.full_name ?? 'Mitglied',
            memberEmail: prof.email,
            amount: formatEUR(finalAmount),
            period,
            paidAt: confirmedPaidAt,
            method: methodLabel,
          },
        },
        { targetProfileId: existing.profile_id },
      )
    }
  } catch (notifyErr) {
    console.error('[payments] confirmPayment notify error:', notifyErr)
  }

  revalidatePaymentPaths(existing.profile_id)
  return { success: true }
}

export async function rejectPayment(id: string, reason?: string): Promise<{ success?: true; error?: string }> {
  const auth = await assertOwner()
  if ('error' in auth) return { error: auth.error }

  const supabase = await createClient()
  const nowIso = new Date().toISOString()

  const { data: existing, error: fetchErr } = await (supabase as any)
    .from('member_payments')
    .select('id, profile_id, due_date, notes')
    .eq('id', id)
    .single()

  if (fetchErr || !existing) return { error: 'Zahlung nicht gefunden.' }

  const isOverdue = existing.due_date ? existing.due_date < nowIso.slice(0, 10) : false
  const appendedNote = reason?.trim()
    ? [existing.notes, `Abgelehnt: ${reason.trim()}`].filter(Boolean).join(' | ')
    : existing.notes

  const { error } = await (supabase as any)
    .from('member_payments')
    .update({
      status: isOverdue ? 'overdue' : 'pending',
      confirmed_by: null,
      confirmed_at: null,
      notes: appendedNote,
      updated_at: nowIso,
    })
    .eq('id', id)

  if (error) return { error: error.message }

  await logAudit({
    action: 'payment.rejected',
    targetType: 'payment',
    targetId: id,
    meta: { profile_id: existing.profile_id, reason: reason ?? null },
  })

  revalidatePaymentPaths(existing.profile_id)
  return { success: true }
}

export async function deletePayment(id: string): Promise<{ success?: true; error?: string }> {
  const auth = await assertOwner()
  if ('error' in auth) return { error: auth.error }

  const supabase = await createClient()
  const { error } = await (supabase as any).from('member_payments').delete().eq('id', id)
  if (error) return { error: error.message }

  await logAudit({ action: 'payment.deleted', targetType: 'payment', targetId: id })
  revalidatePaymentPaths()
  return { success: true }
}

/**
 * Staff (coach/trainer) records cash received on the mat.
 * Owner/developer entries are confirmed immediately; coach/trainer entries
 * go into awaiting_confirmation until the owner collects the cash.
 */
export async function recordCashPaymentByStaff(input: {
  profile_id: string
  year: number
  month: number | null
  amount: number
  payment_type?: PaymentType
  notes?: string | null
}): Promise<{ success?: true; status?: PaymentStatus; error?: string }> {
  const auth = await assertStaff()
  if ('error' in auth) return { error: auth.error }
  if (input.amount <= 0) return { error: 'Betrag muss größer als 0 sein.' }

  const supabase = await createClient()
  const nowIso = new Date().toISOString()
  const isOwner = auth.role === 'owner' || auth.role === 'developer'
  const status: PaymentStatus = isOwner ? 'paid' : 'awaiting_confirmation'

  const { data: member } = await (supabase as any)
    .from('profiles')
    .select('full_name, gym_id')
    .eq('id', input.profile_id)
    .single() as { data: { full_name: string | null; gym_id: string | null } | null }

  const payload = {
    gym_id: (member as any)?.gym_id ?? null,
    profile_id: input.profile_id,
    year: input.year,
    month: input.month,
    payment_type: input.payment_type ?? 'monthly',
    expected_amount: input.amount,
    amount: input.amount,
    status,
    payment_method: 'bar' as PaymentMethod,
    reference_code: generateReferenceCode(input.year, input.month, member?.full_name ?? null),
    paid_at: nowIso,
    received_by: auth.userId,
    confirmed_by: isOwner ? auth.userId : null,
    confirmed_at: isOwner ? nowIso : null,
    notes: input.notes?.trim() || null,
    created_by: auth.userId,
    updated_at: nowIso,
  }

  const { error } = await (supabase as any).from('member_payments').insert(payload)
  if (error) return { error: error.message }

  await logAudit({
    action: isOwner ? 'payment.cash_confirmed' : 'payment.cash_pending',
    targetType: 'profile',
    targetId: input.profile_id,
    meta: { amount: input.amount, year: input.year, month: input.month },
  })

  revalidatePaymentPaths(input.profile_id)
  return { success: true, status }
}

/**
 * Member reports that they transferred money from their bank card / account.
 */
export async function reportBankTransferSent(input: {
  payment_id: string
  notes?: string | null
}): Promise<{ success?: true; error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Nicht angemeldet.' }

  const { data: existing } = await (supabase as any)
    .from('member_payments')
    .select('id, profile_id, status, notes')
    .eq('id', input.payment_id)
    .eq('profile_id', user.id)
    .single()

  if (!existing) return { error: 'Zahlung nicht gefunden.' }
  if (existing.status === 'paid' || existing.status === 'waived') {
    return { error: 'Diese Zahlung ist bereits abgeschlossen.' }
  }

  const nowIso = new Date().toISOString()
  const note = input.notes?.trim()
    ? [existing.notes, `Mitglied meldet Überweisung: ${input.notes.trim()}`].filter(Boolean).join(' | ')
    : existing.notes

  const { error } = await (supabase as any)
    .from('member_payments')
    .update({
      status: 'awaiting_confirmation',
      payment_method: 'ueberweisung',
      paid_at: nowIso,
      notes: note,
      updated_at: nowIso,
    })
    .eq('id', input.payment_id)
    .eq('profile_id', user.id)

  if (error) return { error: error.message }

  await logAudit({
    action: 'payment.transfer_reported',
    targetType: 'payment',
    targetId: input.payment_id,
    meta: { profile_id: user.id },
  })

  revalidatePaymentPaths(user.id)
  return { success: true }
}

export async function logPaymentReminder(input: {
  payment_id: string
  profile_id: string
  channel: ReminderChannel
  reminder_type: ReminderType
  notes?: string | null
}): Promise<{ success?: true; error?: string }> {
  const auth = await assertOwner()
  if ('error' in auth) return { error: auth.error }

  const supabase = await createClient()
  const { error } = await (supabase as any).from('payment_reminders').insert({
    payment_id: input.payment_id,
    profile_id: input.profile_id,
    channel: input.channel,
    reminder_type: input.reminder_type,
    sent_by: auth.userId,
    notes: input.notes?.trim() || null,
  })

  if (error) return { error: error.message }

  await logAudit({
    action: 'payment.reminder_sent',
    targetType: 'payment',
    targetId: input.payment_id,
    meta: { channel: input.channel, reminder_type: input.reminder_type },
  })

  return { success: true }
}
