import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { requireOwnerOrRedirect } from '@/lib/auth/require-owner'
import { getParticipantsForTournament } from '@/app/actions/tournament-participants'
import { TournamentRoster } from '@/components/admin/TournamentRoster'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Turnier | Admin' }

export default async function TournamentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  await requireOwnerOrRedirect()

  const [{ data: tournament }, participants, { data: profilesData }] = await Promise.all([
    (supabase as any)
      .from('tournaments')
      .select('id, name, date, location, external_url')
      .eq('id', id)
      .single(),
    getParticipantsForTournament(id),
    supabase
      .from('profiles')
      .select('id, full_name, profile_ranks(belt_ranks(name))')
      .order('full_name', { ascending: true }),
  ])

  if (!tournament) notFound()

  const allMembers = (profilesData ?? []).map((p: any) => {
    const rankData = p.profile_ranks
    const latestRank = Array.isArray(rankData) ? rankData[0] : rankData
    const beltRankData = latestRank?.belt_ranks
    const beltName = Array.isArray(beltRankData) ? beltRankData[0]?.name : beltRankData?.name
    return {
      id: p.id as string,
      full_name: p.full_name as string,
      beltName: beltName as string | undefined,
    }
  })

  const formattedDate = tournament.date
    ? new Date(tournament.date).toLocaleDateString('de-AT', {
        day: '2-digit', month: 'long', year: 'numeric',
      })
    : null

  return (
    <div className="p-6 sm:p-8">
      <a href="/admin/turniere" className="mb-4 inline-block text-xs text-muted-foreground hover:text-foreground">
        ← Turniere
      </a>
      <h1 className="mb-1 text-2xl font-black text-foreground">{tournament.name}</h1>
      {formattedDate && <p className="mb-1 text-sm text-muted-foreground">{formattedDate}</p>}
      {tournament.location && <p className="mb-6 text-sm text-muted-foreground">{tournament.location}</p>}

      <div className="mb-3 flex items-center gap-2">
        <span className="h-0.5 w-4 bg-primary" />
        <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
          Teilnehmer
        </span>
      </div>

      <TournamentRoster
        tournamentId={id}
        participants={participants}
        allMembers={allMembers}
      />
    </div>
  )
}
