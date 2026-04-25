'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { upsertSubscription, type Subscription, type SubscriptionInput } from '@/app/actions/subscriptions'

const CATEGORY_LABELS: Record<string, string> = { adults: 'Erwachsene', students: 'Studenten', kids: 'Kinder' }
const PAYMENT_LABELS: Record<string, string> = { sepa: 'SEPA', bar: 'Bar', ueberweisung: 'Überweisung', karte: 'Karte' }
const STATUS_LABELS: Record<string, string> = { active: 'Aktiv', paused: 'Pausiert', cancelled: 'Gekündigt', expired: 'Abgelaufen' }

interface Props {
  profileId: string
  subscriptions: Subscription[]
}

const emptyForm: Omit<SubscriptionInput, 'profile_id'> = {
  category: 'adults',
  duration_months: 1,
  price_per_month: 0,
  start_date: new Date().toISOString().slice(0, 10),
  end_date: null,
  status: 'active',
  payment_method: null,
  notes: null,
}

export function SubscriptionPanel({ profileId, subscriptions }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState<string | null>(null)

  const current = subscriptions.find(s => s.status === 'active' || s.status === 'paused') ?? null
  const history = subscriptions.filter(s => s !== current)

  function quickUpdate(id: string, status: Subscription['status']) {
    setError(null)
    startTransition(async () => {
      const sub = subscriptions.find(s => s.id === id)!
      const result = await upsertSubscription({ ...sub, profile_id: profileId, status })
      if (result.error) { setError(result.error); return }
      router.refresh()
    })
  }

  function handleSave() {
    setError(null)
    startTransition(async () => {
      const result = await upsertSubscription({ ...form, profile_id: profileId })
      if (result.error) { setError(result.error); return }
      setShowForm(false)
      setForm(emptyForm)
      router.refresh()
    })
  }

  return (
    <div className="mt-8 border border-border bg-card p-6">
      <p className="mb-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">Abonnement</p>
      {error && <p className="mb-3 text-xs text-destructive">{error}</p>}

      {current ? (
        <div className="mb-6">
          <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm mb-4">
            <span className="text-muted-foreground">Status</span>
            <span className="font-bold">{STATUS_LABELS[current.status]}</span>
            <span className="text-muted-foreground">Kategorie</span>
            <span>{CATEGORY_LABELS[current.category]}</span>
            <span className="text-muted-foreground">Laufzeit</span>
            <span>{current.duration_months} Monat{current.duration_months > 1 ? 'e' : ''}</span>
            <span className="text-muted-foreground">Preis / Monat</span>
            <span>€{current.price_per_month.toFixed(2)}</span>
            <span className="text-muted-foreground">Beginn</span>
            <span>{current.start_date}</span>
            <span className="text-muted-foreground">Ende</span>
            <span>{current.end_date ?? '—'}</span>
            <span className="text-muted-foreground">Zahlung</span>
            <span>{current.payment_method ? PAYMENT_LABELS[current.payment_method] : '—'}</span>
            {current.notes && (
              <>
                <span className="text-muted-foreground">Notiz</span>
                <span className="text-xs">{current.notes}</span>
              </>
            )}
          </div>
          <div className="flex gap-2">
            {current.status === 'active' && (
              <button
                onClick={() => quickUpdate(current.id, 'paused')}
                disabled={isPending}
                className="border border-border px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-foreground disabled:opacity-50"
              >
                Pausieren
              </button>
            )}
            {current.status === 'paused' && (
              <button
                onClick={() => quickUpdate(current.id, 'active')}
                disabled={isPending}
                className="bg-primary px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-primary-foreground disabled:opacity-50"
              >
                Reaktivieren
              </button>
            )}
            <button
              onClick={() => quickUpdate(current.id, 'cancelled')}
              disabled={isPending}
              className="border border-destructive px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-destructive disabled:opacity-50"
            >
              Kündigen
            </button>
          </div>
        </div>
      ) : (
        <p className="mb-4 text-sm text-muted-foreground">Kein aktives Abonnement.</p>
      )}

      {(!current || current.status === 'cancelled' || current.status === 'expired') && !showForm && (
        <button
          onClick={() => setShowForm(true)}
          className="mb-6 bg-primary px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-primary-foreground"
        >
          Neues Abo anlegen
        </button>
      )}

      {showForm && (
        <div className="mb-6 border border-border p-4">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">Neues Abonnement</p>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <label className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Kategorie</span>
              <select
                value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value as SubscriptionInput['category'] }))}
                className="border border-border bg-background p-2 text-sm"
              >
                <option value="adults">Erwachsene</option>
                <option value="students">Studenten</option>
                <option value="kids">Kinder</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Laufzeit</span>
              <select
                value={form.duration_months}
                onChange={e => setForm(f => ({ ...f, duration_months: Number(e.target.value) }))}
                className="border border-border bg-background p-2 text-sm"
              >
                <option value={1}>1 Monat</option>
                <option value={3}>3 Monate</option>
                <option value={6}>6 Monate</option>
                <option value={12}>12 Monate</option>
              </select>
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Preis / Monat (€)</span>
              <input
                type="number"
                min={0}
                step={0.01}
                value={form.price_per_month}
                onChange={e => setForm(f => ({ ...f, price_per_month: Number(e.target.value) }))}
                className="border border-border bg-background p-2 text-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Startdatum</span>
              <input
                type="date"
                value={form.start_date}
                onChange={e => setForm(f => ({ ...f, start_date: e.target.value }))}
                className="border border-border bg-background p-2 text-sm"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Zahlungsart</span>
              <select
                value={form.payment_method ?? ''}
                onChange={e => setForm(f => ({ ...f, payment_method: (e.target.value || null) as SubscriptionInput['payment_method'] }))}
                className="border border-border bg-background p-2 text-sm"
              >
                <option value="">—</option>
                <option value="sepa">SEPA</option>
                <option value="bar">Bar</option>
                <option value="ueberweisung">Überweisung</option>
                <option value="karte">Karte</option>
              </select>
            </label>
          </div>
          <label className="mt-3 flex flex-col gap-1">
            <span className="text-xs text-muted-foreground">Notiz (optional)</span>
            <textarea
              rows={2}
              maxLength={500}
              value={form.notes ?? ''}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value || null }))}
              className="border border-border bg-background p-2 text-sm"
            />
          </label>
          <div className="mt-3 flex gap-2">
            <button
              onClick={handleSave}
              disabled={isPending}
              className="bg-primary px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-primary-foreground disabled:opacity-50"
            >
              Speichern
            </button>
            <button
              onClick={() => { setShowForm(false); setForm(emptyForm) }}
              className="border border-border px-4 py-2 text-[11px] text-muted-foreground"
            >
              Abbrechen
            </button>
          </div>
        </div>
      )}

      {history.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">Verlauf</p>
          <ul className="divide-y divide-border border border-border">
            {history.map(s => (
              <li key={s.id} className="flex items-center justify-between px-4 py-2 text-sm">
                <span className="text-muted-foreground">
                  {CATEGORY_LABELS[s.category]} · {s.duration_months}M · {s.start_date}
                  {s.end_date ? ` → ${s.end_date}` : ''}
                </span>
                <span className={`text-[11px] font-bold uppercase ${s.status === 'cancelled' ? 'text-destructive' : 'text-muted-foreground'}`}>
                  {STATUS_LABELS[s.status]}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
