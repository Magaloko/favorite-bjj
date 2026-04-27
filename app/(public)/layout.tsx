import { cookies } from 'next/headers'
import Script from 'next/script'
import { NavBar } from '@/components/public/NavBar'
import { Footer } from '@/components/public/Footer'
import { CookieBanner } from '@/components/public/CookieBanner'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import { getEnabledNavPages } from '@/lib/nav-pages'
import { getLogoUrl } from '@/lib/logo-settings'

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const rawLang = (await cookies()).get('lang')?.value
  const lang = resolveLang(rawLang)
  const [enabledPages, logoUrl] = await Promise.all([
    getEnabledNavPages(),
    getLogoUrl(),
  ])

  return (
    <>
      {/* Anti-FOUC: apply saved theme before first paint */}
      {/* eslint-disable-next-line @next/next/no-before-interactive-script-component */}
      <Script id="theme-init" strategy="beforeInteractive">{`(function(){try{var t=localStorage.getItem('pub-theme');if(t==='light')document.documentElement.setAttribute('data-theme','light')}catch(e){}})();`}</Script>
      <NavBar currentLang={lang} enabledPages={enabledPages} logoUrl={logoUrl} />
      <main style={{ paddingTop: 64 }}>{children}</main>
      <Footer lang={lang} />
      <CookieBanner lang={lang} />
      <Script src="https://www.instagram.com/embed.js" strategy="afterInteractive" />
    </>
  )
}
