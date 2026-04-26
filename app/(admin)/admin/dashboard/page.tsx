import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { getAdminDashboard } from '@/app/actions/admin'
import { getCoachInsights } from '@/app/actions/coach-insights'
import { AdminStatCard } from '@/components/admin/AdminStatCard'
import { ActionItemsList } from '@/components/admin/ActionItemsList'
import { CoachTodaySchedule } from '@/components/admin/CoachTodaySchedule'
import { MyStudentsWidget } from '@/components/admin/MyStudentsWidget'
import { AtRiskWidget } from '@/components/admin/dashboard/AtRiskWidget'
import { ExpiringContractsWidget } from '@/components/admin/dashboard/ExpiringContractsWidget'
import { BirthdaysWidget } from '@/components/admin/dashboard/BirthdaysWidget'
import { OpenLeadsWidget } from '@/components/admin/dashboard/OpenLeadsWidget'
import type { TodaySession } from '@/app/actions/admin'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Dashboard | Admin' }

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
}

function minutesUntil(iso: string): number {
  return Math.round((new Date(iso).getTime() - Date.now()) / 60000)
}

// ── Coach view (unchanged) ────────────────────────────────────────────────────

interface CoachNextClassProps {
  session: TodaySession
}

function CoachNextClassCard({ session }: CoachNextClassProps) {
  return (
    <div className="mb-6 border border-border bg-card p-6">
      <p className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
        Nächste Klasse
      </p>
      <p className="text-base font-black text-foreground">
        {session.class_types?.name ?? 'Session'}
      </p>
      <p className="mt-1 font-mono text-sm text-muted-foreground">
        {formatTime(session.starts_at)} – {formatTime(session.ends_at)}
      </p>
      <div className="mt-3">
        <div className="mb-1 flex justify-between text-xs text-muted-foreground">
          <span>{session.confirmedCount} Buchungen</span>
          <span>{session.capacity} Plätze</span>
        </div>
        <div className="h-1.5 w-full bg-muted">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${Math.min(100, session.capacity > 0 ? (session.confirmedCount / session.capacity) * 100 : 0)}%` }}
          />
        </div>
      </div>
    </div>
  )
}

function CoachTodayScheduleCard({ sessions }: { sessions: TodaySession[] }) {
  return (
    <div className="mb-6 border border-border bg-card p-6">
      <p className="mb-4 text-xs font-bold uppercase tracking-widest text-muted-foreground">
        Heutiger Plan
      </p>
      {sessions.length === 0 ? (
        <p className="text-sm text-muted-foreground">Keine Sessions heute.</p>
      ) : (
        <ul className="space-y-2">
          {sessions.map(s => (
            <li key={s.id} className="flex items-center justify-between text-sm">
              <span className="font-semibold text-foreground">{s.class_types?.name ?? 'Session'}</span>
              <span className="font-mono text-muted-foreground">
                {formatTime(s.starts_at)} · {s.confirmedCount}/{s.capacity}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

// ── Owner: Hero card ──────────────────────────────────────────────────────────

function OwnerHeroCard({ session }: { session: TodaySession }) {
  const pct = session.capacity > 0
    ? Math.min(100, Math.round((session.confirmedCount / session.capacity) * 100))
    : 0
  const mins = minutesUntil(session.starts_at)
  const countdown = mins > 0 ? `in ${mins} Min.` : 'läuft gerade'

  return (
    <div style={{
      background: '#111',
      border: '1px solid #dc2626',
      padding: '16px 20px',
      marginBottom: 16,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 12,
    }}>
      <div>
        <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.18em', marginBottom: 6 }}>
          — Nächste Klasse
        </div>
        <div style={{ fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 900, color: '#f5f5f0', letterSpacing: '-0.01em' }}>
          {session.class_types?.name ?? 'Session'}
        </div>
        <div style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#6b6b68', marginTop: 3 }}>
          {formatTime(session.starts_at)} – {formatTime(session.ends_at)}
          {session.location ? ` · ${session.location}` : ''} · {countdown}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 28, fontWeight: 900, color: '#f5f5f0', lineHeight: 1 }}>
            {session.confirmedCount}
            <span style={{ fontSize: 14, color: '#6b6b68', fontWeight: 400 }}>/{session.capacity}</span>
          </div>
          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: '#6b6b68', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
            Buchungen
          </div>
        </div>
        <div style={{ width: 80 }}>
          <div style={{ height: 4, background: '#222', borderRadius: 1 }}>
            <div style={{ width: `${pct}%`, height: '100%', background: '#dc2626', borderRadius: 1 }} />
          </div>
          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: '#6b6b68', marginTop: 4, textAlign: 'right' }}>{pct}%</div>
        </div>
        <a
          href="/admin/checkin"
          style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#dc2626', border: '1px solid rgba(220,38,38,.4)', padding: '8px 14px', textDecoration: 'none', textTransform: 'uppercase', letterSpacing: '0.12em', whiteSpace: 'nowrap' }}
        >
          Check-In →
        </a>
      </div>
    </div>
  )
}

// ── Owner: Today schedule (right column) ─────────────────────────────────────

function OwnerTodaySchedule({ sessions, upcomingId }: { sessions: TodaySession[]; upcomingId: string | undefined }) {
  const now = new Date()
  return (
    <div style={{ background: '#111', padding: 14 }}>
      {sessions.length === 0 ? (
        <p style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#6b6b68' }}>Keine Sessions heute.</p>
      ) : (
        sessions.map(s => {
          const isPast = new Date(s.ends_at) < now
          const isCurrent = s.id === upcomingId
          return (
            <div
              key={s.id}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                padding: isCurrent ? '10px 10px' : '8px 0',
                borderBottom: '1px solid #1a1a1a',
                opacity: isPast ? 0.4 : 1,
                background: isCurrent ? '#1a1a1a' : 'transparent',
                borderLeft: isCurrent ? '2px solid #dc2626' : 'none',
                margin: isCurrent ? '4px -14px' : 0,
              }}
            >
              <div>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#f5f5f0', fontWeight: isCurrent ? 700 : 400 }}>
                  {isCurrent ? '▶ ' : ''}{s.class_types?.name ?? 'Session'}
                </div>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#6b6b68' }}>
                  {formatTime(s.starts_at)} – {formatTime(s.ends_at)}
                </div>
              </div>
              <div style={{ fontFamily: 'var(--f-mono)', fontSize: isCurrent ? 11 : 9, color: isCurrent ? '#dc2626' : '#6b6b68', fontWeight: isCurrent ? 700 : 400 }}>
                {s.confirmedCount}/{s.capacity}
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default async function AdminDashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [data, coachInsights] = await Promise.all([
    getAdminDashboard(),
    getCoachInsights().catch(() => null),
  ])

  if (data.error) {
    return (
      <div className="p-6 sm:p-8">
        <p className="text-sm text-destructive">{data.error}</p>
      </div>
    )
  }

  const role = data.role
  const now = new Date()
  const upcomingSession = data.todaySessions?.find(s => new Date(s.ends_at) > now)

  // ── Coach view (unchanged) ────────────────────────────────────────────────
  if (role === 'coach') {
    return (
      <div className="p-6 sm:p-8">
        <h1 className="mb-6 text-2xl font-black text-foreground">Dashboard</h1>
        {coachInsights && !coachInsights.error && (
          <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            <AdminStatCard label="Klassen heute" value={coachInsights.sessionsTodayCount} highlight />
            <AdminStatCard label="Diese Woche" value={coachInsights.sessionsWeekCount} />
            <AdminStatCard label="Meine Schüler (30T)" value={coachInsights.studentsLast30d} />
            <AdminStatCard label="Check-Ins heute" value={coachInsights.checkinsTodayCount} />
          </div>
        )}
        {upcomingSession && <CoachNextClassCard session={upcomingSession} />}
        <CoachTodayScheduleCard sessions={data.todaySessions ?? []} />
        {coachInsights && !coachInsights.error && (
          <div className="grid gap-6 lg:grid-cols-2">
            <CoachTodaySchedule sessions={coachInsights.todaySessions} />
            <MyStudentsWidget students={coachInsights.students} />
          </div>
        )}
      </div>
    )
  }

  // ── Owner view — Action-First layout ─────────────────────────────────────
  const missingCount = data.todayAttendance?.missing?.length ?? 0

  const actionItems = [
    (data.promotionsReady?.length ?? 0) > 0 && {
      icon: '🥋',
      label: `${(data.promotionsReady ?? []).length} Gürtel-Promotion${(data.promotionsReady ?? []).length > 1 ? 'en' : ''} bereit`,
      subtitle: (data.promotionsReady ?? []).slice(0, 2).map(p => `${p.memberName} → ${p.nextBelt}`).join(' · '),
      color: '#a855f7',
      href: '/admin/guertel',
      key: 'promotions',
    },
    missingCount > 0 && {
      icon: '⏳',
      label: `${missingCount} Check-In${missingCount > 1 ? 's' : ''} fehlen`,
      subtitle: (data.todayAttendance?.missing ?? []).slice(0, 3).map(m => m.memberName).join(' · '),
      color: '#f59e0b',
      href: '/admin/checkin',
      key: 'checkins',
    },
    (data.pendingTournamentPlacements ?? 0) > 0 && {
      icon: '🏆',
      label: `${(data.pendingTournamentPlacements ?? 0)} Turnier-Platzierung${(data.pendingTournamentPlacements ?? 0) > 1 ? 'en' : ''} ausstehend`,
      subtitle: 'Vom Mitglied eingetragen – wartet auf Bestätigung',
      color: '#3b82f6',
      href: '/admin/mitglieder',
      key: 'tournament',
      linkLabel: 'Bestätigen →',
    },
    (() => {
      const open = (data.leadsByStatus?.totals.new ?? 0) + (data.leadsByStatus?.totals.contacted ?? 0)
      return open > 0 && {
        icon: '📩',
        label: `${open} offene Leads`,
        subtitle: `${data.leadsByStatus?.totals.new ?? 0} neu · ${data.leadsByStatus?.totals.contacted ?? 0} kontaktiert`,
        color: '#22c55e',
        href: '/admin/leads',
        key: 'leads',
      }
    })(),
    (data.newMembersThisWeek ?? 0) > 0 && {
      icon: '👤',
      label: `${data.newMembersThisWeek} neue Mitglieder diese Woche`,
      subtitle: '',
      color: '#6b7280',
      href: '/admin/mitglieder',
      key: 'new-members',
    },
    (data.pendingSessionApprovals ?? 0) > 0 && {
      icon: '📋',
      label: `${(data.pendingSessionApprovals ?? 0)} Session${(data.pendingSessionApprovals ?? 0) > 1 ? 's' : ''} warten auf Genehmigung`,
      subtitle: '',
      color: '#6b7280',
      href: '/admin/klassen',
      key: 'sessions',
    },
  ].filter(Boolean) as { icon: string; label: string; subtitle: string; color: string; href: string; key: string; linkLabel?: string }[]

  return (
    <div className="p-6 sm:p-8">
      <h1 className="mb-6 text-2xl font-black text-foreground">Dashboard</h1>

      {/* Hero: Nächste Klasse */}
      {upcomingSession && <OwnerHeroCard session={upcomingSession} />}

      {/* Stats strip */}
      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <AdminStatCard label="Klassen heute" value={data.todaySessions?.length ?? 0} accentColor="#dc2626" />
        <AdminStatCard label="Buchungen heute" value={data.bookingsToday} />
        <AdminStatCard label="Mitglieder" value={data.activeMembers ?? 0} />
        <AdminStatCard label="Check-Ins heute" value={data.checkinsToday} accentColor="#22c55e" />
      </div>

      {/* Action list + Today schedule */}
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: 16, alignItems: 'start' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <div style={{ width: 14, height: 2, background: '#dc2626' }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.18em' }}>
              Aktionen
            </span>
          </div>
          <ActionItemsList items={actionItems} />
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <div style={{ width: 14, height: 2, background: '#dc2626' }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.18em' }}>
              Heute
            </span>
          </div>
          <OwnerTodaySchedule sessions={data.todaySessions ?? []} upcomingId={upcomingSession?.id} />
        </div>
      </div>

      {/* Overview widgets */}
      <div style={{ marginTop: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <div style={{ width: 14, height: 2, background: '#dc2626' }} />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.18em' }}>
            Übersicht
          </span>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {data.atRiskMembers && <AtRiskWidget members={data.atRiskMembers} />}
          {data.expiringContracts && <ExpiringContractsWidget contracts={data.expiringContracts} />}
          {data.birthdaysThisWeek && <BirthdaysWidget birthdays={data.birthdaysThisWeek} />}
          {data.leadsByStatus && <OpenLeadsWidget leads={data.leadsByStatus} />}
        </div>
      </div>
    </div>
  )
}
