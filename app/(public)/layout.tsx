import { cookies } from 'next/headers'
import Script from 'next/script'
import { NavBar } from '@/components/public/NavBar'
import { Footer } from '@/components/public/Footer'
import { CookieBanner } from '@/components/public/CookieBanner'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import { getEnabledNavPages } from '@/lib/nav-pages'
import { getLogoUrl } from '@/lib/logo-settings'

const PUB_THEME_CSS = `
  :root {
    --pub-bg:#0a0a0a;--pub-surface:#111110;--pub-surface2:#0d0d0c;
    --pub-text:#f5f5f0;--pub-muted:#9a9a96;--pub-dim:#6b6b68;--pub-dim2:#8c8c89;
    --pub-border:rgba(245,245,240,0.08);--pub-border-md:rgba(245,245,240,0.12);
    --pub-border-lg:rgba(245,245,240,0.15);--pub-border-xl:rgba(245,245,240,0.2);
    --pub-card-bg:rgba(245,245,240,0.03);--pub-card-hover:rgba(245,245,240,0.06);
    --pub-crimson-tint:rgba(220,38,38,0.05);--pub-crimson-tint-md:rgba(220,38,38,0.12);
    --pub-crimson-tint-lg:rgba(220,38,38,0.15);
  }
  html[data-theme="light"] {
    --pub-bg:#f5f5f0;--pub-surface:#eceae4;--pub-surface2:#f0efe9;
    --pub-text:#0a0a0a;--pub-muted:#5e5e5b;--pub-dim:#7a7a77;--pub-dim2:#6a6a67;
    --pub-border:rgba(10,10,10,0.1);--pub-border-md:rgba(10,10,10,0.12);
    --pub-border-lg:rgba(10,10,10,0.15);--pub-border-xl:rgba(10,10,10,0.2);
    --pub-card-bg:rgba(10,10,10,0.03);--pub-card-hover:rgba(10,10,10,0.06);
    --pub-crimson-tint:rgba(220,38,38,0.05);--pub-crimson-tint-md:rgba(220,38,38,0.12);
    --pub-crimson-tint-lg:rgba(220,38,38,0.15);
  }
`

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const rawLang = (await cookies()).get('lang')?.value
  const lang = resolveLang(rawLang)
  const [enabledPages, logoUrl] = await Promise.all([
    getEnabledNavPages(),
    getLogoUrl(),
  ])

  return (
    <>
      {/* Theme CSS vars — inlined so they're always in the HTML regardless of CSS bundling */}
      <style dangerouslySetInnerHTML={{ __html: PUB_THEME_CSS }} />
      {/* Anti-FOUC: set data-theme before first paint */}
      <script dangerouslySetInnerHTML={{ __html: `(function(){try{var t=localStorage.getItem('pub-theme');if(t==='light')document.documentElement.setAttribute('data-theme','light')}catch(e){}})()` }} />
      <NavBar currentLang={lang} enabledPages={enabledPages} logoUrl={logoUrl} />
      <main style={{ paddingTop: 64 }}>{children}</main>
      <Footer lang={lang} />
      <CookieBanner lang={lang} />
      <Script src="https://www.instagram.com/embed.js" strategy="afterInteractive" />
    </>
  )
}
