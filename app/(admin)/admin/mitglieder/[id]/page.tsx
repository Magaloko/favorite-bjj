import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'
import { requireOwnerOrRedirect } from '@/lib/auth/require-owner'
import { getSubscriptionsForMember } from '@/app/actions/subscriptions'
import { SubscriptionPanel } from '@/components/admin/SubscriptionPanel'
import { MemberInvitePanel } from '@/components/admin/MemberInvitePanel'
import { PendingPlacementsPanel } from '@/components/admin/PendingPlacementsPanel'
import { getPendingPlacementsForMember } from '@/app/actions/tournament-participants'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Mitglied | Admin' }

export default async function MitgliedDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  await requireOwnerOrRedirect()

  const [{ data: profile }, subscriptions, pendingPlacements] = await Promise.all([
    supabase
      .from('profiles')
      .select('id, full_name, email, phone, role, date_of_birth, created_at, invite_code')
      .eq('id', id)
      .single(),
    getSubscriptionsForMember(id),
    getPendingPlacementsForMember(id),
  ])

  if (!profile) notFound()

  return (
    <div className="p-6 sm:p-8">
      <a href="/admin/mitglieder" className="mb-4 inline-block text-xs text-muted-foreground hover:text-foreground">
        ← Mitglieder
      </a>
      <h1 className="mb-1 text-2xl font-black text-foreground">{profile.full_name}</h1>
      <p className="mb-6 text-sm text-muted-foreground">{profile.email}</p>

      <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm max-w-sm">
        {profile.phone && (
          <>
            <span className="text-muted-foreground">Telefon</span>
            <span>{profile.phone}</span>
          </>
        )}
        {profile.date_of_birth && (
          <>
            <span className="text-muted-foreground">Geburtstag</span>
            <span>{profile.date_of_birth}</span>
          </>
        )}
        <span className="text-muted-foreground">Rolle</span>
        <span className="capitalize">{profile.role}</span>
        <span className="text-muted-foreground">Mitglied seit</span>
        <span>{new Date(profile.created_at).toLocaleDateString('de-AT')}</span>
      </div>

      <SubscriptionPanel profileId={id} subscriptions={subscriptions} />
      <MemberInvitePanel profileId={id} initialCode={profile.invite_code ?? null} />
      <PendingPlacementsPanel pending={pendingPlacements} />
    </div>
  )
}
