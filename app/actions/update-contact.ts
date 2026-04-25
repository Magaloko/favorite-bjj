'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function updateContactFields(data: {
  telegram_handle?: string
  whatsapp?: string
}): Promise<{ success: true } | { error: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Nicht angemeldet' }

  const { error } = await (supabase as any)
    .from('profiles')
    .update({
      telegram_handle: data.telegram_handle ?? null,
      whatsapp: data.whatsapp ?? null,
    })
    .eq('id', user.id)

  if (error) return { error: error.message }
  revalidatePath('/konto')
  return { success: true }
}

export async function updateEmail(
  newEmail: string
): Promise<{ success: true } | { error: string }> {
  if (!newEmail || !newEmail.includes('@')) return { error: 'Ungültige E-Mail-Adresse' }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Nicht angemeldet' }

  const { error } = await supabase.auth.updateUser({ email: newEmail })
  if (error) return { error: error.message }
  return { success: true }
}
