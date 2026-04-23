'use client'

import { useMemo, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, CartesianGrid, Legend,
} from 'recharts'
import { Users, TrendingUp, Euro, AlertTriangle, Search } from 'lucide-react'
import {
  computeKPIs, computeMonthlyRevenue, computeCategoryBreakdown,
  computePayTypeBreakdown, computeExpiring,
} from '@/lib/membership-analytics'
import type { SubscriptionRow, SubscriptionStatus } from '@/lib/membership-analytics'

interface Props {
  rows: SubscriptionRow[]
}

type Tab = 'overview' | 'members' | 'lifecycle'

const STATUS_COLORS: Record<SubscriptionStatus, string> = {
  active: '#22c55e',
  paused: '#f59e0b',
  expired: '#dc2626',
  cancelled: '#6b6b68',
}

const CHART_COLORS = ['#dc2626', '#f59e0b', '#22c55e', '#3b82f6', '#a855f7', '#6b6b68']

function fmtEUR(n: number) {
  return new Intl.NumberFormat('de-AT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(n)
}

function fmtDate(iso: string | null) {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('de-AT', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso))
}

export function MembershipDashboard({ rows }: Props) {
  const [tab, setTab] = useState<Tab>('overview')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<SubscriptionStatus | ''>('')
  const [categoryFilter, setCategoryFilter] = useState<string>('')

  const year = new Date().getFullYear()
  const kpis = useMemo(() => computeKPIs(rows), [rows])
  const revenueSeries = useMemo(() => computeMonthlyRevenue(rows, year), [rows, year])
  const categoryData = useMemo(() => computeCategoryBreakdown(rows), [rows])
  const payTypeData = useMemo(() => computePayTypeBreakdown(rows), [rows])
  const expiring = useMemo(() => computeExpiring(rows, 30), [rows])

  const statusPie = [
    { name: 'Aktiv', value: kpis.activeMembers, color: STATUS_COLORS.active },
    { name: 'Läuft ab', value: kpis.expiringSoon, color: STATUS_COLORS.paused },
    { name: 'Abgelaufen', value: kpis.expiredCount, color: STATUS_COLORS.expired },
    { name: 'Gekündigt', value: kpis.cancelledCount, color: STATUS_COLORS.cancelled },
  ].filter(s => s.value > 0)

  const filteredMembers = rows.filter(r => {
    if (statusFilter && r.status !== statusFilter) return false
    if (categoryFilter && r.category !== categoryFilter) return false
    if (search) {
      const s = search.toLowerCase()
      const hit = r.member_name.toLowerCase().includes(s) ||
        (r.member_email ?? '').toLowerCase().includes(s)
      if (!hit) return false
    }
    return true
  })

  return (
    <div className="p-6 sm:p-8">
      {/* Header */}
      <div className="mb-8">
        <div className="mb-3 flex items-center gap-2">
          <span className="h-0.5 w-4 bg-primary" />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Developer · Analytics
          </span>
        </div>
        <h1 className="text-3xl font-black uppercase tracking-tight text-foreground">
          Mitglieder-Dashboard
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {rows.length} Abonnement{rows.length !== 1 ? 's' : ''} · Live-Daten aus Supabase
        </p>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-1 border-b border-border">
        {([
          ['overview', 'Überblick'],
          ['members', 'Mitglieder'],
          ['lifecycle', 'Lifecycle'],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={[
              'px-4 py-2.5 font-mono text-[11px] font-bold uppercase tracking-widest transition-colors',
              tab === key
                ? 'border-b-2 border-primary text-foreground'
                : 'border-b-2 border-transparent text-muted-foreground hover:text-foreground',
            ].join(' ')}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          {/* KPI grid */}
          <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <KPICard icon={<Users size={16} />} label="Gesamt Mitglieder" value={String(kpis.totalMembers)} hint="Einzigartige Profile" />
            <KPICard icon={<TrendingUp size={16} />} label="Aktiv" value={String(kpis.activeMembers)} hint={`${kpis.totalMembers ? Math.round((kpis.activeMembers / kpis.totalMembers) * 100) : 0}% der Gesamt`} accent />
            <KPICard icon={<Euro size={16} />} label="Monatsumsatz" value={fmtEUR(kpis.monthlyRevenue)} hint={`${new Date().toLocaleString('de-AT', { month: 'long', year: 'numeric' })}`} />
            <KPICard icon={<AlertTriangle size={16} />} label="Läuft ab" value={String(kpis.expiringSoon)} hint="Innerhalb 30 Tagen" warn={kpis.expiringSoon > 0} />
          </div>

          {/* Revenue trend + Status */}
          <div className="mb-6 grid grid-cols-1 gap-3 lg:grid-cols-3">
            <div className="border border-border bg-card p-5 lg:col-span-2">
              <CardTitle title="Monatsumsatz" subtitle={`${year} · Aktive Abonnements pro Monat`} />
              <ResponsiveContainer width="100%" height={220}>
                <LineChart data={revenueSeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={v => `€${v}`} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', fontSize: 12 }}
                    formatter={(v) => [fmtEUR(Number(v) || 0), 'Umsatz']}
                  />
                  <Line type="monotone" dataKey="revenue" stroke="#dc2626" strokeWidth={2} dot={{ r: 3, fill: '#dc2626' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            <div className="border border-border bg-card p-5">
              <CardTitle title="Mitglieder-Status" subtitle="Aktuelle Verteilung" />
              {statusPie.length ? (
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie data={statusPie} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={75} innerRadius={45} paddingAngle={2}>
                      {statusPie.map((s, i) => <Cell key={i} fill={s.color} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', fontSize: 12 }} />
                    <Legend iconType="square" wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <EmptyHint>Keine Abonnement-Daten</EmptyHint>
              )}
            </div>
          </div>

          {/* Category + Pay type */}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            <div className="border border-border bg-card p-5">
              <CardTitle title="Kategorien" subtitle="Aktive Abos nach Plan-Typ" />
              {categoryData.length ? (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={categoryData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="category" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} allowDecimals={false} />
                    <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', fontSize: 12 }} />
                    <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                      {categoryData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : <EmptyHint>Keine aktiven Abos</EmptyHint>}
            </div>

            <div className="border border-border bg-card p-5">
              <CardTitle title="Zahlungsart" subtitle="Aktive Abonnements" />
              {payTypeData.length ? (
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie data={payTypeData} dataKey="count" nameKey="method" cx="50%" cy="50%" outerRadius={70}>
                      {payTypeData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', fontSize: 12 }} />
                    <Legend iconType="square" wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : <EmptyHint>Keine Daten</EmptyHint>}
            </div>
          </div>
        </>
      )}

      {tab === 'members' && (
        <div className="border border-border bg-card">
          {/* Filter bar */}
          <div className="flex flex-wrap gap-2 border-b border-border p-4">
            <div className="relative min-w-[220px] flex-1">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Name oder E-Mail..."
                className="w-full border border-border bg-background py-2 pl-9 pr-3 font-mono text-xs text-foreground outline-none focus:border-primary"
              />
            </div>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value as SubscriptionStatus | '')}
              className="border border-border bg-background px-3 py-2 font-mono text-xs text-foreground outline-none focus:border-primary"
            >
              <option value="">Alle Status</option>
              <option value="active">Aktiv</option>
              <option value="paused">Pausiert</option>
              <option value="expired">Abgelaufen</option>
              <option value="cancelled">Gekündigt</option>
            </select>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="border border-border bg-background px-3 py-2 font-mono text-xs text-foreground outline-none focus:border-primary"
            >
              <option value="">Alle Kategorien</option>
              <option value="adults">Erwachsene</option>
              <option value="students">Studenten</option>
              <option value="kids">Kids</option>
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 text-left">
                <tr className="border-b border-border">
                  <Th>Mitglied</Th>
                  <Th>Kategorie</Th>
                  <Th>Beitrag</Th>
                  <Th>Zahlung</Th>
                  <Th>Start</Th>
                  <Th>Ende</Th>
                  <Th>Status</Th>
                </tr>
              </thead>
              <tbody>
                {filteredMembers.map(m => (
                  <tr key={m.id} className="border-b border-border/50 hover:bg-muted/30">
                    <td className="px-4 py-2.5">
                      <div className="font-semibold text-foreground">{m.member_name}</div>
                      {m.member_email && <div className="text-[11px] text-muted-foreground">{m.member_email}</div>}
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">{m.category}</td>
                    <td className="px-4 py-2.5 font-mono font-bold text-foreground">{fmtEUR(m.price_per_month)}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{m.payment_method ?? '—'}</td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-muted-foreground">{fmtDate(m.start_date)}</td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-muted-foreground">{fmtDate(m.end_date)}</td>
                    <td className="px-4 py-2.5"><StatusBadge status={m.status} /></td>
                  </tr>
                ))}
                {filteredMembers.length === 0 && (
                  <tr><td colSpan={7} className="px-4 py-12 text-center text-sm text-muted-foreground">Keine Einträge.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'lifecycle' && (
        <>
          <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            <KPICard label="Aktiv" value={String(kpis.activeMembers)} accent />
            <KPICard label="Läuft ab" value={String(kpis.expiringSoon)} warn={kpis.expiringSoon > 0} />
            <KPICard label="Abgelaufen" value={String(kpis.expiredCount)} />
            <KPICard label="Gekündigt" value={String(kpis.cancelledCount)} />
          </div>

          <div className="border border-border bg-card">
            <div className="border-b border-border p-5">
              <CardTitle title="Läuft in den nächsten 30 Tagen ab" subtitle={`${expiring.length} Abonnement${expiring.length !== 1 ? 's' : ''}`} />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left">
                  <tr className="border-b border-border">
                    <Th>Mitglied</Th>
                    <Th>Ablauf</Th>
                    <Th>Tage übrig</Th>
                    <Th>Beitrag</Th>
                  </tr>
                </thead>
                <tbody>
                  {expiring.map(e => (
                    <tr key={e.id} className="border-b border-border/50">
                      <td className="px-4 py-2.5 font-semibold text-foreground">{e.memberName}</td>
                      <td className="px-4 py-2.5 font-mono text-[11px] text-muted-foreground">{fmtDate(e.endDate)}</td>
                      <td className={['px-4 py-2.5 font-mono font-bold', e.daysLeft <= 7 ? 'text-destructive' : 'text-amber-500'].join(' ')}>{e.daysLeft} d</td>
                      <td className="px-4 py-2.5 font-mono">{fmtEUR(e.monthlyFee)}</td>
                    </tr>
                  ))}
                  {expiring.length === 0 && (
                    <tr><td colSpan={4} className="px-4 py-12 text-center text-sm text-muted-foreground">Keine ablaufenden Abos in den nächsten 30 Tagen.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

function KPICard({
  icon, label, value, hint, accent, warn,
}: {
  icon?: React.ReactNode
  label: string
  value: string
  hint?: string
  accent?: boolean
  warn?: boolean
}) {
  return (
    <div className="border border-border bg-card p-4">
      <div className="mb-2 flex items-center gap-2 text-muted-foreground">
        {icon}
        <span className="font-mono text-[10px] font-semibold uppercase tracking-widest">{label}</span>
      </div>
      <div className={[
        'font-mono text-2xl font-black tracking-tight',
        accent ? 'text-primary' : warn ? 'text-amber-500' : 'text-foreground',
      ].join(' ')}>
        {value}
      </div>
      {hint && <div className="mt-1 text-[11px] text-muted-foreground">{hint}</div>}
    </div>
  )
}

function CardTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="mb-4">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">{title}</p>
      {subtitle && <p className="text-sm font-semibold text-foreground">{subtitle}</p>}
    </div>
  )
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-4 py-2.5 font-mono text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{children}</th>
}

function StatusBadge({ status }: { status: SubscriptionStatus }) {
  const map: Record<SubscriptionStatus, { label: string; cls: string }> = {
    active:    { label: 'Aktiv',     cls: 'bg-green-500/10 text-green-600 dark:text-green-400' },
    paused:    { label: 'Pausiert',  cls: 'bg-amber-500/10 text-amber-600 dark:text-amber-400' },
    expired:   { label: 'Abgelaufen', cls: 'bg-red-500/10 text-red-600 dark:text-red-400' },
    cancelled: { label: 'Gekündigt', cls: 'bg-muted text-muted-foreground' },
  }
  const m = map[status]
  return (
    <span className={['px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest', m.cls].join(' ')}>
      {m.label}
    </span>
  )
}

function EmptyHint({ children }: { children: React.ReactNode }) {
  return <div className="flex h-[200px] items-center justify-center text-sm text-muted-foreground">{children}</div>
}
