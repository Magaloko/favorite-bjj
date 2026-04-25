'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { assertOwner } from '@/lib/auth'
import { logAudit } from '@/lib/audit'

export async function approveSession(
  id: string,
): Promise<{ success?: true; error?: string }> {
  const auth = await assertOwner()
  if ('error' in auth) return { error: auth.error }

  const supabase = await createClient()
  const { error } = await supabase
    .from('class_sessions')
    .update({ status: 'approved' })
    .eq('id', id)

  if (error) return { error: `Freigabe fehlgeschlagen: ${error.message}` }

  revalidatePath('/')
  revalidatePath('/admin/klassen')
  await logAudit({ action: 'session.approved', targetType: 'class_session', targetId: id })
  return { success: true }
}

export async function rejectSession(
  id: string,
): Promise<{ success?: true; error?: string }> {
  const auth = await assertOwner()
  if ('error' in auth) return { error: auth.error }

  const supabase = await createClient()
  const { error } = await supabase
    .from('class_sessions')
    .update({ status: 'rejected' })
    .eq('id', id)

  if (error) return { error: `Ablehnung fehlgeschlagen: ${error.message}` }

  revalidatePath('/admin/klassen')
  await logAudit({ action: 'session.rejected', targetType: 'class_session', targetId: id })
  return { success: true }
}
