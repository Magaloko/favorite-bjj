// app/(members)/layout.tsx
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { MemberNav } from '@/components/members/MemberNav'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import { getNavPreferences } from '@/app/actions/nav-preferences'

export default async function MembersLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const [profileRes, navPrefs] = await Promise.all([
    supabase.from('profiles').select('full_name, language').eq('id', user.id).single(),
    getNavPreferences('member'),
  ])

  const profile = profileRes.data
  const displayName = profile?.full_name ?? user.email ?? 'Member'
  const rawLang = (await cookies()).get('lang')?.value
  const lang = resolveLang(rawLang, profile?.language)

  return (
    <div className="min-h-screen bg-background">
      <MemberNav userName={displayName} lang={lang} navPrefs={navPrefs} />
      <div className="lg:ml-64">
        <main className="min-h-screen pb-20 lg:pb-0">{children}</main>
      </div>
    </div>
  )
}
