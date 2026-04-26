import type { Metadata } from 'next'
import { cookies } from 'next/headers'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import { createClient } from '@/lib/supabase/server'
import { getContractUrl } from '@/lib/contract-settings'
import MembershipForm from './MembershipForm'

export const metadata: Metadata = {
  title: 'BJJ Mitglied werden Wien | Favorite BJJ',
  description: 'Jetzt Mitglied werden bei Favorite Brazilian Jiu-Jitsu Academy. Online anmelden oder Vertrag als PDF herunterladen.',
  alternates: { canonical: '/anmelden' },
}

export default async function AnmeldenPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  let dbLang: string | null = null
  if (user) {
    const { data } = await supabase.from('profiles').select('language').eq('id', user.id).single()
    dbLang = data?.language ?? null
  }
  const rawLang = (await cookies()).get('lang')?.value
  const lang = resolveLang(rawLang, dbLang)
  const contractUrl = await getContractUrl()
  return <MembershipForm lang={lang} contractUrl={contractUrl} />
}
