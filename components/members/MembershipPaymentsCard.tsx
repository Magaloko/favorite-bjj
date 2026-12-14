'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { reportBankTransferSent } from '@/app/actions/payments'
import {
  computeOpenAmount,
  formatDateTimeDE,
  formatEUR,
  MONTH_LABELS_SHORT,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_TYPE_LABELS,
  type MemberPayment,
} from '@/lib/payments/types'
import type { Subscription } from '@/app/actions/subscriptions'

interface BankInfo {
  accountHolder: string | null
  iban: string | null
  bic: string | null
  bankName: string | null
  instructions: string | null
}

interface Props {
  registeredAt: string | null
  subscription: Subscription | null
  payments: MemberPayment[]
  bankInfo: BankInfo
}

const CATEGORY_LABELS: Record<string, string> = {
  students: 'Studenten',
  adults: 'Erwachsene',
  kids: 'Kinder',
}

const SUB_STATUS_LABELS: Record<string, string> = {
  active: 'Aktiv',
  paused: 'Pausiert',
  cancelled: 'Gekündigt',
  expired: 'Abgelaufen',
}

const BADGE_CLS: Record<string, string> = {
  paid: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  awaiting_confirmation: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  partial: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  overdue: 'bg-destructive/15 text-destructive',
  pending: 'bg-muted text-muted-foreground',
  waived: 'bg-muted text-muted-foreground line-through',
}

export function MembershipPaymentsCard({ registeredAt, subscription, payments, bankInfo }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [reportedId, setReportedId] = useState<string | null>(null)
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const openPayments = payments.filter(
    p => p.status === 'pending' || p.status === 'overdue' || p.status === 'partial',
  )
  const totalOpen = openPayments.reduce((sum, p) => sum + computeOpenAmount(p), 0)
  const hasBankInfo = Boolean(bankInfo.iban || bankInfo.accountHolder)

  function copyText(value: string, key: string) {
    navigator.clipboard?.writeText(value)
    setCopiedKey(key)
    setTimeout(() => setCopiedKey(null), 1500)
  }

  function handleReportTransfer(paymentId: string) {
    setError(null)
    startTransition(async () => {
      const res = await reportBankTransferSent({ payment_id: paymentId })
      if (res.error) {
        setError(res.error)
        return
      }
      setReportedId(paymentId)
      router.refresh()
    })
  }

  return (
    <div className="space-y-4">
      {/* Subscription summary */}
      <div className="border border-border bg-card p-4 text-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-bold text-foreground">
              {subscription
                ? `${CATEGORY_LABELS[subscription.category] ?? subscription.category} · ${subscription.duration_months} Mon.`
                : 'Kein aktiver Tarif hinterlegt'}
            </p>
            {subscription && (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {formatEUR(Number(subscription.price_per_month))} / Monat
                {subscription.payment_method ? ` · ${PAYMENT_METHOD_LABELS[subscription.payment_method]}` : ''}
                {' · '}
                ab {subscription.start_date}
                {subscription.end_date ? ` bis ${subscription.end_date}` : ''}
              </p>
            )}
            {registeredAt && (
              <p className="mt-1 text-[11px] text-muted-foreground">
                Registriert: {formatDateTimeDE(registeredAt)}
              </p>
            )}
          </div>
          {subscription && (
            <span className="rounded bg-primary/10 px-2 py-0.5 text-[10px] font-bold uppercase text-primary">
              {SUB_STATUS_LABELS[subscription.status] ?? subscription.status}
            </span>
          )}
        </div>

        {/* Status banner */}
        <div
          className={`mt-4 border p-3 text-xs ${
            totalOpen > 0
              ? 'border-destructive/40 bg-destructive/10 text-destructive'
              : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
          }`}
        >
          {totalOpen > 0 ? (
            <span className="font-bold">Offene Beiträge: {formatEUR(totalOpen)}</span>
          ) : (
            <span className="font-bold">Alle erfassten Beiträge sind bezahlt.</span>
          )}
        </div>
      </div>

      {/* Bank transfer details */}
      {hasBankInfo && (
        <div className="border border-border bg-card p-4 text-xs">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Zahlung per Überweisung / Karte oder Bar im Gym
          </p>
          <div className="space-y-1.5">
            {bankInfo.accountHolder && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Empfänger</span>
                <span className="font-medium text-foreground">{bankInfo.accountHolder}</span>
              </div>
            )}
            {bankInfo.iban && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">IBAN</span>
                <button
                  type="button"
                  onClick={() => copyText(bankInfo.iban!, 'iban')}
                  className="font-mono font-bold text-foreground hover:text-primary"
                >
                  {bankInfo.iban} {copiedKey === 'iban' ? '✓' : '⧉'}
                </button>
              </div>
            )}
            {bankInfo.bic && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">BIC</span>
                <span className="font-mono text-foreground">{bankInfo.bic}</span>
              </div>
            )}
            {bankInfo.bankName && (
              <div className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">Bank</span>
                <span className="text-foreground">{bankInfo.bankName}</span>
              </div>
            )}
            {bankInfo.instructions && (
              <p className="mt-2 text-muted-foreground">{bankInfo.instructions}</p>
            )}
          </div>
        </div>
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}

      {/* Payment history */}
      {payments.length > 0 && (
        <div className="border border-border bg-card p-4">
          <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            Zahlungsverlauf
          </p>
          <div className="divide-y divide-border text-xs">
            {payments.map(p => {
              const period = p.month
                ? `${MONTH_LABELS_SHORT[p.month - 1]} ${p.year}`
                : `${PAYMENT_TYPE_LABELS[p.payment_type]} ${p.year}`
              const canReport =
                p.status === 'pending' || p.status === 'overdue' || p.status === 'partial'
              const isReported = reportedId === p.id || p.status === 'awaiting_confirmation'

              return (
                <div key={p.id} className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-bold text-foreground">
                      {period} · <span className="font-mono">{formatEUR(computeOpenAmount(p) > 0 ? computeOpenAmount(p) : Number(p.amount))}</span>
                    </p>
                    <p className="mt-0.5 text-muted-foreground">
                      {p.payment_method ? PAYMENT_METHOD_LABELS[p.payment_method] : '—'}
                      {' · '}
                      {p.paid_at ? formatDateTimeDE(p.paid_at) : p.due_date ? `Fällig: ${p.due_date}` : '—'}
                    </p>
                    {p.reference_code && canReport && (
                      <button
                        type="button"
                        onClick={() => copyText(p.reference_code!, p.id)}
                        className="mt-0.5 font-mono text-[10px] text-primary hover:opacity-80"
                      >
                        Verwendungszweck: {p.reference_code} {copiedKey === p.id ? '✓' : '⧉'}
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`rounded px-2 py-0.5 text-[10px] font-bold ${BADGE_CLS[p.status]}`}>
                      {PAYMENT_STATUS_LABELS[p.status]}
                    </span>
                    {canReport && !isReported && (
                      <button
                        disabled={isPending}
                        onClick={() => handleReportTransfer(p.id)}
                        className="border border-primary px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary hover:bg-primary hover:text-primary-foreground disabled:opacity-50"
                      >
                        Ich habe überwiesen
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
