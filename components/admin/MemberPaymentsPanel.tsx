'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { confirmPayment } from '@/app/actions/payments'
import {
  computeOpenAmount,
  formatDateTimeDE,
  formatEUR,
  MONTH_LABELS_SHORT,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_TYPE_LABELS,
  type MemberPayment,
  type PaymentMethod,
} from '@/lib/payments/types'
import { PaymentInlineForm } from './PaymentInlineForm'

interface Props {
  profileId: string
  memberName: string
  payments: MemberPayment[]
  defaultExpected?: number
  defaultMethod?: PaymentMethod | null
}

const BADGE_CLS: Record<string, string> = {
  paid: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  awaiting_confirmation: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  partial: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  overdue: 'bg-destructive/15 text-destructive',
  pending: 'bg-muted text-muted-foreground',
  waived: 'bg-muted text-muted-foreground line-through',
}

export function MemberPaymentsPanel({
  profileId,
  memberName,
  payments,
  defaultExpected = 0,
  defaultMethod = 'bar',
}: Props) {
  const router = useRouter()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<MemberPayment | null>(null)
  const [isPending, startTransition] = useTransition()

  const now = new Date()
  const totalOpen = payments.reduce((sum, p) => sum + computeOpenAmount(p), 0)

  function handleConfirm(id: string) {
    startTransition(async () => {
      await confirmPayment(id)
      router.refresh()
    })
  }

  return (
    <div className="mt-8 border border-border bg-card p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Zahlungen &amp; Offene Beiträge
          </p>
          {totalOpen > 0 && (
            <p className="mt-1 text-xs font-bold text-destructive">
              Offen: {formatEUR(totalOpen)}
            </p>
          )}
        </div>
        {!showForm && !editing && (
          <button
            onClick={() => setShowForm(true)}
            className="border border-primary px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-primary hover:bg-primary hover:text-primary-foreground"
          >
            + Zahlung erfassen
          </button>
        )}
      </div>

      {(showForm || editing) && (
        <div className="mb-4">
          <PaymentInlineForm
            profileId={profileId}
            memberName={memberName}
            year={editing?.year ?? now.getFullYear()}
            month={editing ? editing.month : now.getMonth() + 1}
            existing={editing}
            defaultExpected={defaultExpected}
            defaultMethod={defaultMethod}
            onSaved={() => {
              setShowForm(false)
              setEditing(null)
              router.refresh()
            }}
            onClose={() => {
              setShowForm(false)
              setEditing(null)
            }}
          />
        </div>
      )}

      {payments.length === 0 ? (
        <p className="text-xs text-muted-foreground">Noch keine Zahlungen erfasst.</p>
      ) : (
        <div className="divide-y divide-border text-xs">
          {payments.map((p) => (
            <div key={p.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-bold text-foreground">
                  {p.month ? `${MONTH_LABELS_SHORT[p.month - 1]} ${p.year}` : `${PAYMENT_TYPE_LABELS[p.payment_type]} ${p.year}`}
                  {' · '}
                  <span className="font-mono">{formatEUR(Number(p.amount))}</span>
                  {Number(p.expected_amount) > Number(p.amount) && p.status !== 'waived' && (
                    <span className="ml-1 font-normal text-muted-foreground">
                      / {formatEUR(Number(p.expected_amount))}
                    </span>
                  )}
                </p>
                <p className="mt-0.5 text-muted-foreground">
                  {p.payment_method ? PAYMENT_METHOD_LABELS[p.payment_method] : '—'}
                  {' · '}
                  {p.paid_at ? `Bezahlt: ${formatDateTimeDE(p.paid_at)}` : p.due_date ? `Fällig: ${p.due_date}` : 'Kein Datum'}
                </p>
                {p.notes && <p className="mt-0.5 italic text-muted-foreground">{p.notes}</p>}
              </div>

              <div className="flex items-center gap-2">
                <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${BADGE_CLS[p.status]}`}>
                  {PAYMENT_STATUS_LABELS[p.status]}
                </span>
                {p.status === 'awaiting_confirmation' && (
                  <button
                    disabled={isPending}
                    onClick={() => handleConfirm(p.id)}
                    className="bg-emerald-600 px-2.5 py-1 text-[10px] font-bold uppercase text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    Bestätigen
                  </button>
                )}
                <button
                  onClick={() => setEditing(p)}
                  className="text-[11px] text-muted-foreground hover:text-foreground"
                >
                  Bearbeiten
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
