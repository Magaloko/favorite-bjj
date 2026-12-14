'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { confirmPayment, rejectPayment } from '@/app/actions/payments'
import {
  formatDateTimeDE,
  formatEUR,
  MONTH_LABELS_SHORT,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_TYPE_LABELS,
  type MemberPayment,
  type PaymentMatrixData,
  type PaymentMatrixRow,
} from '@/lib/payments/types'
import { PaymentInlineForm } from './PaymentInlineForm'

interface Props {
  data: PaymentMatrixData
}

const CELL_STYLES: Record<string, string> = {
  paid: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
  awaiting_confirmation: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-500/40',
  partial: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30',
  overdue: 'bg-destructive/15 text-destructive border-destructive/30',
  pending: 'bg-muted/60 text-muted-foreground border-border',
  waived: 'bg-muted text-muted-foreground line-through border-border',
}

interface SelectedCell {
  row: PaymentMatrixRow
  month: number | null
  existing: MemberPayment | null
}

export function PaymentMatrix({ data }: Props) {
  const router = useRouter()
  const [search, setSearch] = useState('')
  const [onlyOpen, setOnlyOpen] = useState(false)
  const [selected, setSelected] = useState<SelectedCell | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const years = [data.year - 1, data.year, data.year + 1]

  const filteredRows = data.rows.filter((r) => {
    const q = search.trim().toLowerCase()
    const matchesSearch =
      !q ||
      r.fullName.toLowerCase().includes(q) ||
      (r.email ?? '').toLowerCase().includes(q)
    const matchesOpen =
      !onlyOpen ||
      r.totalOpen > 0 ||
      Object.values(r.months).some(
        (m) => m && (m.status === 'overdue' || m.status === 'partial' || m.status === 'pending' || m.status === 'awaiting_confirmation'),
      )
    return matchesSearch && matchesOpen
  })

  function handleConfirm(id: string) {
    setActionError(null)
    startTransition(async () => {
      const res = await confirmPayment(id)
      if (res.error) setActionError(res.error)
      else router.refresh()
    })
  }

  function handleReject(id: string) {
    const reason = window.prompt('Grund (optional):') ?? undefined
    setActionError(null)
    startTransition(async () => {
      const res = await rejectPayment(id, reason)
      if (res.error) setActionError(res.error)
      else router.refresh()
    })
  }

  function cellText(p: MemberPayment | null) {
    if (!p) return '·'
    if (p.status === 'paid') return `€${Number(p.amount).toFixed(0)}`
    if (p.status === 'awaiting_confirmation') return 'PRÜF'
    if (p.status === 'partial') return 'TEIL'
    if (p.status === 'overdue') return 'OFFEN'
    if (p.status === 'waived') return '—'
    return `€${Number(p.expected_amount).toFixed(0)}`
  }

  return (
    <div className="space-y-6">
      {/* Header + year switch */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black text-foreground">Zahlungen &amp; Offene Beiträge</h1>
          <p className="text-sm text-muted-foreground">
            Barzahlung, Überweisung / Karte und Prüf-Warteschlange
          </p>
        </div>
        <select
          value={data.year}
          onChange={(e) => router.push(`/admin/zahlungen?year=${e.target.value}`)}
          className="border border-border bg-card px-3 py-2 text-sm font-bold text-foreground"
        >
          {years.map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="border border-border bg-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Bezahlt ({data.year})</p>
          <p className="mt-1 font-mono text-2xl font-black text-emerald-600 dark:text-emerald-400">
            {formatEUR(data.stats.collectedThisYear)}
          </p>
        </div>
        <div className="border border-border bg-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Offene Beiträge</p>
          <p className="mt-1 font-mono text-2xl font-black text-destructive">
            {formatEUR(data.stats.openTotal)}
          </p>
        </div>
        <div className="border border-border bg-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Wartet auf Prüfung</p>
          <p className="mt-1 font-mono text-2xl font-black text-sky-600 dark:text-sky-400">
            {data.stats.awaitingCount}
          </p>
        </div>
        <div className="border border-border bg-card p-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Zahlungsquote</p>
          <p className="mt-1 font-mono text-2xl font-black text-foreground">
            {data.stats.paidRatePct}%
          </p>
        </div>
      </div>

      {actionError && <p className="text-xs text-destructive">{actionError}</p>}

      {/* Awaiting confirmation queue (cash from trainer or bank transfer reported by member) */}
      {data.awaitingConfirmation.length > 0 && (
        <section className="border border-sky-500/40 bg-sky-500/5 p-4">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-sky-700 dark:text-sky-300">
            Wartet auf Bestätigung ({data.awaitingConfirmation.length})
          </p>
          <div className="space-y-2">
            {data.awaitingConfirmation.map((p) => (
              <div
                key={p.id}
                className="flex flex-col gap-2 border border-border bg-card p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="text-xs">
                  <p className="font-bold text-foreground">
                    {p.memberName} · {formatEUR(Number(p.amount || p.expected_amount))} ·{' '}
                    <span className="font-normal text-muted-foreground">
                      {p.payment_method ? PAYMENT_METHOD_LABELS[p.payment_method] : 'Unbekannt'}
                      {p.month ? ` · ${MONTH_LABELS_SHORT[p.month - 1]} ${p.year}` : ` · ${PAYMENT_TYPE_LABELS[p.payment_type]}`}
                    </span>
                  </p>
                  <p className="mt-0.5 text-muted-foreground">
                    Gemeldet: {formatDateTimeDE(p.paid_at ?? p.updated_at)}
                    {p.receivedByName && ` · Kassiert von: ${p.receivedByName}`}
                    {p.reference_code && ` · Ref: ${p.reference_code}`}
                  </p>
                  {p.notes && <p className="mt-0.5 italic text-muted-foreground">{p.notes}</p>}
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    disabled={isPending}
                    onClick={() => handleConfirm(p.id)}
                    className="bg-emerald-600 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-emerald-700 disabled:opacity-50"
                  >
                    Bestätigen
                  </button>
                  <button
                    disabled={isPending}
                    onClick={() => handleReject(p.id)}
                    className="border border-border px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground disabled:opacity-50"
                  >
                    Ablehnen
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Selected cell inline editor */}
      {selected && (
        <PaymentInlineForm
          profileId={selected.row.profileId}
          memberName={selected.row.fullName}
          year={data.year}
          month={selected.month}
          existing={selected.existing}
          defaultExpected={selected.month ? selected.row.expectedMonthly : 0}
          defaultMethod={selected.row.preferredMethod}
          defaultType={selected.month ? 'monthly' : 'enrollment'}
          onSaved={() => {
            setSelected(null)
            router.refresh()
          }}
          onClose={() => setSelected(null)}
        />
      )}

      {/* Filters */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          type="text"
          placeholder="Mitglied suchen ..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 border border-border bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground"
        />
        <label className="flex cursor-pointer items-center gap-2 border border-border bg-card px-3 py-2 text-xs font-bold uppercase tracking-wider text-foreground">
          <input
            type="checkbox"
            checked={onlyOpen}
            onChange={(e) => setOnlyOpen(e.target.checked)}
          />
          Nur offene Beiträge
        </label>
      </div>

      {/* Matrix table */}
      <div className="overflow-x-auto border border-border bg-card">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-border bg-muted/40">
              <th className="sticky left-0 bg-muted/40 px-3 py-2.5 text-left font-bold uppercase tracking-wider text-muted-foreground">
                Mitglied
              </th>
              {MONTH_LABELS_SHORT.map((m) => (
                <th key={m} className="px-1.5 py-2.5 text-center font-bold uppercase tracking-wider text-muted-foreground">
                  {m}
                </th>
              ))}
              <th className="px-3 py-2.5 text-right font-bold uppercase tracking-wider text-muted-foreground">Bezahlt</th>
              <th className="px-3 py-2.5 text-right font-bold uppercase tracking-wider text-muted-foreground">Offen</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={15} className="px-4 py-8 text-center text-muted-foreground">
                  Keine Einträge gefunden.
                </td>
              </tr>
            ) : (
              filteredRows.map((row) => (
                <tr key={row.profileId} className="hover:bg-muted/20">
                  <td className="sticky left-0 bg-card px-3 py-2 whitespace-nowrap">
                    <a
                      href={`/admin/mitglieder/${row.profileId}`}
                      className="font-bold text-foreground hover:text-primary"
                    >
                      {row.fullName}
                    </a>
                    <div className="text-[10px] text-muted-foreground">
                      {row.expectedMonthly > 0 ? `${formatEUR(row.expectedMonthly)}/Mon.` : 'Kein Tarif'}
                      {row.preferredMethod ? ` · ${PAYMENT_METHOD_LABELS[row.preferredMethod]}` : ''}
                    </div>
                  </td>
                  {Array.from({ length: 12 }, (_, idx) => {
                    const monthNum = idx + 1
                    const cell = row.months[monthNum] ?? null
                    const style = cell ? CELL_STYLES[cell.status] : 'border-transparent text-muted-foreground/40 hover:border-border'
                    return (
                      <td key={monthNum} className="px-1 py-1.5 text-center">
                        <button
                          onClick={() => setSelected({ row, month: monthNum, existing: cell })}
                          title={
                            cell
                              ? `${PAYMENT_STATUS_LABELS[cell.status]} · ${cell.paid_at ? formatDateTimeDE(cell.paid_at) : 'unbezahlt'}`
                              : 'Zahlung eintragen'
                          }
                          className={`min-w-[46px] rounded border px-1.5 py-1 font-mono text-[10px] font-bold transition-colors ${style}`}
                        >
                          {cellText(cell)}
                        </button>
                      </td>
                    )
                  })}
                  <td className="px-3 py-2 text-right font-mono font-bold text-foreground whitespace-nowrap">
                    {formatEUR(row.totalPaid)}
                  </td>
                  <td className={`px-3 py-2 text-right font-mono font-bold whitespace-nowrap ${row.totalOpen > 0 ? 'text-destructive' : 'text-muted-foreground'}`}>
                    {row.totalOpen > 0 ? formatEUR(row.totalOpen) : '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* One-off payments */}
      <section className="border border-border bg-card p-4">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
            Einmalzahlungen ({data.oneOffPayments.length})
          </p>
        </div>
        {data.oneOffPayments.length === 0 ? (
          <p className="text-xs text-muted-foreground">Keine Einmalzahlungen für {data.year}.</p>
        ) : (
          <div className="divide-y divide-border text-xs">
            {data.oneOffPayments.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <div>
                  <span className="font-bold text-foreground">{p.memberName}</span>
                  <span className="ml-2 text-muted-foreground">
                    {PAYMENT_TYPE_LABELS[p.payment_type]}
                    {p.description ? ` · ${p.description}` : ''}
                  </span>
                </div>
                <div className="flex items-center gap-3 font-mono">
                  <span className="text-muted-foreground">{formatDateTimeDE(p.paid_at ?? p.created_at)}</span>
                  <span className="font-bold">{formatEUR(Number(p.amount))}</span>
                  <span className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${CELL_STYLES[p.status]}`}>
                    {PAYMENT_STATUS_LABELS[p.status]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
