import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { subMonths, addMonths } from 'date-fns'
import { SessionCalendar } from '@/components/admin/SessionCalendar'
import { isOwnerLevel } from '@/lib/auth/roles'
import { ScheduleApprovalQueue, type PendingSession } from '@/components/admin/ScheduleApprovalQueue'
import { KalenderTabNav } from '@/components/admin/KalenderTabNav'
import { getTournamentsForAdmin } from '@/app/actions/tournaments'
import { TournamentList } from '@/components/admin/TournamentList'
import { cookies } from 'next/headers'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import { Suspense } from 'react'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Kalender | Admin' }

export default async function KalenderPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const { tab } = await searchParams
  const activeTab = tab === 'turniere' ? 'turniere' : 'klassen'

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: callerProfile } = await supabase
    .from('profiles')
    .select('role, language')
    .eq('id', user.id)
    .single()
  const callerIsOwner = isOwnerLevel(callerProfile?.role)

  return (
    <div className="p-6 sm:p-8">
      <h1 className="mb-6 text-2xl font-black text-foreground">Kalender</h1>

      <Suspense>
        <KalenderTabNav />
      </Suspense>

      {activeTab === 'klassen' && (
        <KlassenTab callerIsOwner={callerIsOwner} />
      )}

      {activeTab === 'turniere' && (
        <TurnierTab role={callerProfile?.role as 'coach' | 'owner'} language={callerProfile?.language} />
      )}
    </div>
  )
}

async function KlassenTab({ callerIsOwner }: { callerIsOwner: boolean }) {
  const supabase = await createClient()
  const rangeStart = subMonths(new Date(), 2)
  const rangeEnd = addMonths(new Date(), 2)

  const [sessionsResult, classTypesResult, coachesResult, pendingResult] = await Promise.all([
    supabase
      .from('class_sessions')
      .select(`
        id, starts_at, ends_at, cancelled, location, capacity, class_type_id, coach_id, status,
        class_types(name),
        bookings(id, status),
        profiles!class_sessions_coach_id_fkey(full_name)
      `)
      .gte('starts_at', rangeStart.toISOString())
      .lte('starts_at', rangeEnd.toISOString())
      .order('starts_at', { ascending: true }),
    supabase.from('class_types').select('id, name').order('name', { ascending: true }),
    supabase.from('profiles').select('id, full_name').in('role', ['coach', 'owner']).order('full_name', { ascending: true }),
    callerIsOwner
      ? supabase
          .from('class_sessions')
          .select(`id, starts_at, ends_at, class_types(name), profiles!class_sessions_coach_id_fkey(full_name)`)
          .eq('status', 'pending_approval')
          .eq('cancelled', false)
          .order('starts_at', { ascending: true })
      : Promise.resolve({ data: [] }),
  ])

  const sessions = (sessionsResult.data ?? []).map((s) => {
    const bookingsArr = Array.isArray(s.bookings) ? s.bookings : []
    const confirmedCount = bookingsArr.filter(b => b.status === 'confirmed').length
    const classType = Array.isArray(s.class_types) ? s.class_types[0] : s.class_types
    const coachProfile = Array.isArray(s.profiles) ? s.profiles[0] : s.profiles
    return {
      id: s.id,
      starts_at: s.starts_at,
      ends_at: s.ends_at,
      cancelled: s.cancelled,
      location: s.location,
      capacity: s.capacity,
      class_type_id: s.class_type_id,
      coach_id: s.coach_id ?? null,
      coach_name: coachProfile?.full_name ?? null,
      class_types: classType ? { name: classType.name } : null,
      confirmedCount,
      status: s.status ?? 'approved',
    }
  })

  const classTypes = (classTypesResult.data ?? []).map(ct => ({ id: ct.id, name: ct.name }))
  const coaches = (coachesResult.data ?? []).map(c => ({ id: c.id, name: c.full_name }))
  const pendingSessions: PendingSession[] = (pendingResult.data ?? []).map((s: any) => {
    const ct = Array.isArray(s.class_types) ? s.class_types[0] : s.class_types
    const cp = Array.isArray(s.profiles) ? s.profiles[0] : s.profiles
    return { id: s.id, starts_at: s.starts_at, ends_at: s.ends_at, class_type_name: ct?.name ?? null, coach_name: cp?.full_name ?? null }
  })

  return (
    <>
      {callerIsOwner && <ScheduleApprovalQueue sessions={pendingSessions} />}
      <SessionCalendar initialSessions={sessions} classTypes={classTypes} coaches={coaches} />
    </>
  )
}

async function TurnierTab({ role, language }: { role: 'coach' | 'owner'; language?: string | null }) {
  const rawLang = (await cookies()).get('lang')?.value
  const lang = resolveLang(rawLang, language)
  const tournaments = await getTournamentsForAdmin()
  return <TournamentList tournaments={tournaments} role={role} lang={lang} />
}
