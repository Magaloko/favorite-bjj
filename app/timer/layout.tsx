import { cookies } from 'next/headers'
import { NavBar } from '@/components/public/NavBar'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import { getEnabledNavPages } from '@/lib/nav-pages'

export default async function TimerLayout({ children }: { children: React.ReactNode }) {
  const rawLang = (await cookies()).get('lang')?.value
  const lang = resolveLang(rawLang)
  const enabledPages = await getEnabledNavPages()

  return (
    <>
      <NavBar currentLang={lang} enabledPages={enabledPages} />
      <main style={{ paddingTop: 64 }}>{children}</main>
    </>
  )
}
