'use server'

import { createServiceRoleClient } from '@/lib/supabase/service'
import { assertOwner } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export function generateInviteCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'FBJJ-'
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

export async function createMemberWithInvite(
  fullName: string
): Promise<{ success: true; profileId: string; inviteCode: string } | { error: string }> {
  const auth = await assertOwner()
  if ('error' in auth) return { error: 'Keine Berechtigung' }
  if (!fullName.trim()) return { error: 'Name erforderlich' }

  const name = fullName.trim()
  const admin = createServiceRoleClient()
  const inviteCode = generateInviteCode()

  const { data: authUser, error: createError } = await admin.auth.admin.createUser({
    email: `member-${crypto.randomUUID()}@fbjj.internal`,
    email_confirm: true,
    user_metadata: { full_name: name },
  })
  if (createError || !authUser.user) {
    return { error: createError?.message ?? 'Auth-User konnte nicht erstellt werden' }
  }

  const profileId = authUser.user.id

  const { error: profileError } = await (admin as any)
    .from('profiles')
    .insert({
      id: profileId,
      full_name: name,
      role: 'member',
      email: authUser.user.email!,
      invite_code: inviteCode,
    })

  if (profileError) {
    const { error: deleteError } = await admin.auth.admin.deleteUser(profileId)
    if (deleteError) console.error('[createMemberWithInvite] rollback failed for', profileId, deleteError.message)
    return { error: profileError.message }
  }

  revalidatePath('/admin/mitglieder')
  return { success: true, profileId, inviteCode }
}

export async function regenerateInviteCode(
  profileId: string
): Promise<{ success: true; inviteCode: string } | { error: string }> {
  const auth = await assertOwner()
  if ('error' in auth) return { error: 'Keine Berechtigung' }

  const admin = createServiceRoleClient()
  const newCode = generateInviteCode()

  const { data, error } = await (admin as any)
    .from('profiles')
    .update({ invite_code: newCode })
    .eq('id', profileId)
    .select('id')
    .single()

  if (error || !data) return { error: 'Profil nicht gefunden' }
  revalidatePath(`/admin/mitglieder/${profileId}`)
  return { success: true, inviteCode: newCode }
}

export async function claimInviteCode(
  code: string
): Promise<{ url: string } | { error: string }> {
  const admin = createServiceRoleClient()

  const { data: profile } = await (admin as any)
    .from('profiles')
    .select('id')
    .eq('invite_code', code.toUpperCase().trim())
    .maybeSingle()

  if (!profile) return { error: 'Ungültiger Code' }

  const { data: authData, error: userError } = await admin.auth.admin.getUserById(profile.id)
  if (userError || !authData.user?.email) return { error: 'Ungültiger Code' }

  const { data: linkData, error: linkError } = await admin.auth.admin.generateLink({
    type: 'magiclink',
    email: authData.user.email,
    options: { redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL ?? ''}/dashboard` },
  })

  if (linkError || !linkData?.properties?.action_link) return { error: 'Login fehlgeschlagen' }
  return { url: linkData.properties.action_link }
}
