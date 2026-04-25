// app/(admin)/admin/layout.tsx
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { AdminNav } from '@/components/admin/AdminNav'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import { isStaffLevel, toAdminRole, isOwnerLevel } from '@/lib/auth/roles'
import { getNavPreferences } from '@/app/actions/nav-preferences'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, role, language')
    .eq('id', user.id)
    .single()

  const role = profile?.role
  if (!isStaffLevel(role)) {
    redirect('/dashboard')
  }

  let pendingApprovals = 0
  if (isOwnerLevel(role)) {
    const { count } = await supabase
      .from('class_sessions')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'pending_approval')
      .eq('cancelled', false)
    pendingApprovals = count ?? 0
  }

  const adminRole = toAdminRole(role)
  const displayName = profile?.full_name ?? user.email ?? 'Admin'
  const rawLang = (await cookies()).get('lang')?.value
  const lang = resolveLang(rawLang, profile?.language)
  const navPrefs = await getNavPreferences('admin')

  return (
    <div className="min-h-screen bg-background">
      <AdminNav role={adminRole} userName={displayName} currentLang={lang} navPrefs={navPrefs} pendingApprovals={pendingApprovals} />
      <div className="lg:ml-60">
        <main className="min-h-screen pb-20 pt-0 lg:pb-4">{children}</main>
      </div>
    </div>
  )
}
