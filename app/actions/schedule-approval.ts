'use server'

import { createClient } from '@/lib/supabase/server'
import { isOwnerLevel } from '@/lib/auth/roles'

async function assertOwner(): Promise<{ error: string } | { userId: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Nicht angemeldet.' }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (!isOwnerLevel(profile?.role)) return { error: 'Keine Berechtigung.' }
  return { userId: user.id }
}

export async function approveSession(id: string): Promise<{ error?: string }> {
  const auth = await assertOwner()
  if ('error' in auth) return { error: auth.error }

  const supabase = await createClient()
  const { error } = await supabase
    .from('class_sessions')
    .update({ status: 'approved' })
    .eq('id', id)

  if (error) return { error: error.message }
  return {}
}

export async function rejectSession(id: string): Promise<{ error?: string }> {
  const auth = await assertOwner()
  if ('error' in auth) return { error: auth.error }

  const supabase = await createClient()
  const { error } = await supabase
    .from('class_sessions')
    .update({ status: 'rejected', cancelled: true })
    .eq('id', id)

  if (error) return { error: error.message }
  return {}
}
