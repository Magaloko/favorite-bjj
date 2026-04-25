'use server'

import { createServiceRoleClient } from '@/lib/supabase/service'
import { createClient } from '@/lib/supabase/server'
import { assertStaff } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export interface ParticipantInput {
  tournament_id: string
  profile_id: string
  weight_class?: string | null
  division?: string | null
  placement?: number | null
  notes?: string | null
}

export async function addParticipant(
  input: ParticipantInput
): Promise<{ success: true; id: string } | { error: string }> {
  const auth = await assertStaff()
  if ('error' in auth) return { error: 'Keine Berechtigung' }

  const admin = createServiceRoleClient()
  const isPlaced = input.placement != null

  const { data, error } = await (admin as any)
    .from('tournament_participants')
    .insert({
      tournament_id: input.tournament_id,
      profile_id: input.profile_id,
      weight_class: input.weight_class ?? null,
      division: input.division ?? null,
      placement: input.placement ?? null,
      placement_source: isPlaced ? 'admin' : null,
      placement_confirmed: isPlaced,
      confirmed_by: isPlaced ? auth.userId : null,
      confirmed_at: isPlaced ? new Date().toISOString() : null,
      notes: input.notes ?? null,
    })
    .select('id')
    .single()

  if (error) {
    if (error.code === '23505') return { error: 'Bereits eingetragen' }
    return { error: error.message }
  }
  revalidatePath(`/admin/turniere/${input.tournament_id}`)
  return { success: true, id: data.id }
}

export async function updateParticipant(
  id: string,
  updates: Partial<Pick<ParticipantInput, 'weight_class' | 'division' | 'placement' | 'notes'>>
): Promise<{ success: true } | { error: string }> {
  const auth = await assertStaff()
  if ('error' in auth) return { error: 'Keine Berechtigung' }

  const admin = createServiceRoleClient()
  const payload: Record<string, unknown> = { ...updates }
  if ('placement' in updates) {
    const isPlaced = updates.placement != null
    payload.placement_confirmed = isPlaced
    payload.placement_source = isPlaced ? 'admin' : null
    payload.confirmed_by = isPlaced ? auth.userId : null
    payload.confirmed_at = isPlaced ? new Date().toISOString() : null
  }

  const { data, error } = await (admin as any)
    .from('tournament_participants')
    .update(payload)
    .eq('id', id)
    .select('tournament_id')
    .single()

  if (error) return { error: error.message }
  if (data?.tournament_id) revalidatePath(`/admin/turniere/${data.tournament_id}`)
  return { success: true }
}

export async function removeParticipant(id: string): Promise<{ success: true } | { error: string }> {
  const auth = await assertStaff()
  if ('error' in auth) return { error: 'Keine Berechtigung' }

  const admin = createServiceRoleClient()

  const { data: row } = await (admin as any)
    .from('tournament_participants')
    .select('tournament_id')
    .eq('id', id)
    .single()

  const { error } = await (admin as any)
    .from('tournament_participants')
    .delete()
    .eq('id', id)

  if (error) return { error: error.message }
  if (row?.tournament_id) revalidatePath(`/admin/turniere/${row.tournament_id}`)
  return { success: true }
}

export async function submitMemberPlacement(
  participantId: string,
  data: { weight_class: string; division: string; placement: number | null }
): Promise<{ success: true } | { error: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Nicht angemeldet' }

  const admin = createServiceRoleClient()
  const { data: row } = await (admin as any)
    .from('tournament_participants')
    .select('profile_id')
    .eq('id', participantId)
    .single()

  if (!row || row.profile_id !== user.id) return { error: 'Keine Berechtigung' }

  const { error } = await (admin as any)
    .from('tournament_participants')
    .update({
      weight_class: data.weight_class,
      division: data.division,
      placement: data.placement,
      placement_source: 'member',
      placement_confirmed: false,
    })
    .eq('id', participantId)

  if (error) return { error: error.message }
  revalidatePath('/dashboard')
  return { success: true }
}

export async function confirmPlacement(
  participantId: string
): Promise<{ success: true } | { error: string }> {
  const auth = await assertStaff()
  if ('error' in auth) return { error: 'Keine Berechtigung' }

  const admin = createServiceRoleClient()

  const { data: existing } = await (admin as any)
    .from('tournament_participants')
    .select('placement_confirmed')
    .eq('id', participantId)
    .single()

  if (!existing) return { error: 'Teilnehmer nicht gefunden' }

  const { error } = await (admin as any)
    .from('tournament_participants')
    .update({
      placement_confirmed: true,
      confirmed_by: auth.userId,
      confirmed_at: new Date().toISOString(),
    })
    .eq('id', participantId)

  if (error) return { error: error.message }

  const { data: row } = await (admin as any)
    .from('tournament_participants')
    .select('tournament_id, profile_id')
    .eq('id', participantId)
    .single()
  if (row) {
    revalidatePath(`/admin/turniere/${row.tournament_id}`)
    revalidatePath(`/admin/mitglieder/${row.profile_id}`)
    revalidatePath('/dashboard')
  }
  return { success: true }
}

export interface TournamentParticipantRow {
  id: string
  tournament_id: string
  profile_id: string
  weight_class: string | null
  division: string | null
  placement: number | null
  placement_source: 'admin' | 'member' | null
  placement_confirmed: boolean
  confirmed_by: string | null
  confirmed_at: string | null
  notes: string | null
  registered_at: string
  profiles: {
    id: string
    full_name: string
    profile_ranks: Array<{ belt_ranks: { name: string; color_hex: string | null } | null }>
  } | null
}

export async function getParticipantsForTournament(
  tournamentId: string
): Promise<TournamentParticipantRow[]> {
  const auth = await assertStaff()
  if ('error' in auth) return []

  const admin = createServiceRoleClient()
  const { data } = await (admin as any)
    .from('tournament_participants')
    .select('*, profiles(id, full_name, profile_ranks(belt_ranks(name, color_hex)))')
    .eq('tournament_id', tournamentId)
    .order('registered_at', { ascending: true })

  return data ?? []
}

export interface MyTournamentRow {
  id: string
  tournament_id: string
  profile_id: string
  weight_class: string | null
  division: string | null
  placement: number | null
  placement_source: 'admin' | 'member' | null
  placement_confirmed: boolean
  registered_at: string
  tournaments: {
    id: string
    name: string
    date: string | null
    location: string | null
    external_url: string | null
  } | null
}

export async function getMyTournaments(): Promise<MyTournamentRow[]> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data } = await (supabase as any)
    .from('tournament_participants')
    .select('*, tournaments(id, name, date, location, external_url)')
    .eq('profile_id', user.id)
    .order('registered_at', { ascending: false })

  return data ?? []
}

export async function getPendingPlacementsForMember(
  profileId: string
): Promise<TournamentParticipantRow[]> {
  const auth = await assertStaff()
  if ('error' in auth) return []

  const admin = createServiceRoleClient()
  const { data } = await (admin as any)
    .from('tournament_participants')
    .select('*, profiles(id, full_name, profile_ranks(belt_ranks(name, color_hex)))')
    .eq('profile_id', profileId)
    .eq('placement_source', 'member')
    .eq('placement_confirmed', false)

  return data ?? []
}
