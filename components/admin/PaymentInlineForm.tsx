'use client'

import { useState, useTransition } from 'react'
import { upsertPayment, deletePayment } from '@/app/actions/payments'
import {
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_TYPE_LABELS,
  type MemberPayment,
  type PaymentMethod,
  type PaymentStatus,
  type PaymentType,
} from '@/lib/payments/types'

interface Props {
  profileId: string
  memberName: string
  year: number
  month: number | null
  existing?: MemberPayment | null
  defaultExpected?: number
  defaultMethod?: PaymentMethod | null
  defaultType?: PaymentType
  onSaved: () => void
  onClose: () => void
}

export function PaymentInlineForm({
  profileId,
  memberName,
  year,
  month,
  existing,
  defaultExpected = 0,
  defaultMethod = 'bar',
  defaultType = 'monthly',
  onSaved,
  onClose,
}: Props) {
  const [paymentType, setPaymentType] = useState<PaymentType>(existing?.payment_type ?? defaultType)
  const [description, setDescription] = useState(existing?.description ?? '')
  const [expectedAmount, setExpectedAmount] = useState(
    existing ? Number(existing.expected_amount) : defaultExpected,
  )
  const [amount, setAmount] = useState(
    existing ? Number(existing.amount) : defaultExpected,
  )
  const [status, setStatus] = useState<PaymentStatus>(existing?.status ?? 'paid')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    existing?.payment_method ?? defaultMethod ?? 'bar',
  )
  const [dueDate, setDueDate] = useState(existing?.due_date ?? '')
  const [notes, setNotes] = useState(existing?.notes ?? '')
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    startTransition(async () => {
      const res = await upsertPayment({
        ...(existing?.id ? { id: existing.id } : {}),
        profile_id: profileId,
        year,
        month,
        payment_type: paymentType,
        description: description || null,
        expected_amount: expectedAmount,
        amount: status === 'waived' ? 0 : amount,
        status,
        payment_method: paymentMethod,
        due_date: dueDate || null,
        notes: notes || null,
      })
      if (res.error) {
        setError(res.error)
        return
      }
      onSaved()
    })
  }

  function handleQuickCash() {
    setError(null)
    startTransition(async () => {
      const res = await upsertPayment({
        ...(existing?.id ? { id: existing.id } : {}),
        profile_id: profileId,
        year,
        month,
        payment_type: paymentType,
        description: description || null,
        expected_amount: expectedAmount || amount,
        amount: expectedAmount || amount,
        status: 'paid',
        payment_method: 'bar',
        paid_at: new Date().toISOString(),
        notes: notes || null,
      })
      if (res.error) {
        setError(res.error)
        return
      }
      onSaved()
    })
  }

  function handleDelete() {
    if (!existing?.id) return
    if (!confirm('Zahlung wirklich löschen?')) return
    setError(null)
    startTransition(async () => {
      const res = await deletePayment(existing.id)
      if (res.error) {
        setError(res.error)
        return
      }
      onSaved()
    })
  }

  const inputCls = 'w-full border border-border bg-background px-2.5 py-1.5 text-xs text-foreground outline-none focus:border-primary'
  const periodLabel = month ? `${String(month).padStart(2, '0')}/${year}` : `Einmalzahlung ${year}`

  return (
    <form onSubmit={handleSave} className="border border-primary/40 bg-card p-4 shadow-sm">
      <div className="mb-3 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-black text-foreground">{memberName}</p>
          <p className="text-xs text-muted-foreground">{periodLabel}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-xs text-muted-foreground hover:text-foreground"
        >
          ✕ Schließen
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Typ</label>
          <select
            value={paymentType}
            onChange={(e) => setPaymentType(e.target.value as PaymentType)}
            className={inputCls}
          >
            {(Object.keys(PAYMENT_TYPE_LABELS) as PaymentType[]).map((t) => (
              <option key={t} value={t}>{PAYMENT_TYPE_LABELS[t]}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Status</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as PaymentStatus)}
            className={inputCls}
          >
            {(Object.keys(PAYMENT_STATUS_LABELS) as PaymentStatus[]).map((s) => (
              <option key={s} value={s}>{PAYMENT_STATUS_LABELS[s]}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Zahlungsart</label>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
            className={inputCls}
          >
            {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((m) => (
              <option key={m} value={m}>{PAYMENT_METHOD_LABELS[m]}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Erwartet (€)</label>
          <input
            type="number"
            min={0}
            step="0.01"
            value={expectedAmount}
            onChange={(e) => setExpectedAmount(Number(e.target.value))}
            className={inputCls}
          />
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Bezahlt (€)</label>
          <input
            type="number"
            min={0}
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(Number(e.target.value))}
            className={inputCls}
          />
        </div>

        <div>
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Fällig am</label>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className={inputCls}
          />
        </div>

        {month === null && (
          <div className="col-span-2 sm:col-span-3">
            <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Beschreibung</label>
            <input
              type="text"
              placeholder="z.B. Einschreibegebühr, Gürtelprüfung, Gi ..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputCls}
            />
          </div>
        )}

        <div className="col-span-2 sm:col-span-3">
          <label className="mb-1 block text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Notiz</label>
          <input
            type="text"
            placeholder="z.B. Geschwisterrabatt, bar beim Training bezahlt ..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>

      {existing?.reference_code && (
        <p className="mt-2 font-mono text-[11px] text-muted-foreground">
          Verwendungszweck: <span className="text-foreground">{existing.reference_code}</span>
        </p>
      )}

      {error && <p className="mt-2 text-xs text-destructive">{error}</p>}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={isPending}
          className="bg-primary px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-primary-foreground disabled:opacity-50"
        >
          Speichern
        </button>
        {status !== 'paid' && (
          <button
            type="button"
            disabled={isPending}
            onClick={handleQuickCash}
            className="border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300 disabled:opacity-50"
          >
            Bar bezahlt (jetzt)
          </button>
        )}
        {existing?.id && (
          <button
            type="button"
            disabled={isPending}
            onClick={handleDelete}
            className="ml-auto text-xs text-destructive hover:opacity-75 disabled:opacity-50"
          >
            Löschen
          </button>
        )}
      </div>
    </form>
  )
}
