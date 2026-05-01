import type { Metadata, Viewport } from 'next'
import { Archivo_Narrow, Archivo, JetBrains_Mono, Newsreader } from 'next/font/google'
import Script from 'next/script'
import './globals.css'
import { themeToCssVars, isDarkTheme } from '@/lib/site-theme'
import { getSiteTheme } from '@/lib/site-theme.server'
import { getGymContext } from '@/lib/gym-context'
import { getGymSettings } from '@/lib/gym-settings'

const SPORT_LABEL: Record<string, string> = {
  bjj: 'Brazilian Jiu-Jitsu',
  mma: 'MMA',
  wrestling: 'Wrestling',
  kickboxing: 'Kickboxing',
  grappling: 'Grappling',
}

const archivoNarrow = Archivo_Narrow({
    subsets: ['latin'],
    weight: ['400', '500', '600', '700'],
    variable: '--font-archivo-narrow',
    display: 'swap',
})

const archivo = Archivo({
    subsets: ['latin'],
    weight: ['400', '500', '600', '700'],
    variable: '--font-archivo',
    display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
    subsets: ['latin'],
    weight: ['400', '500', '600', '700'],
    variable: '--font-jetbrains-mono',
    display: 'swap',
})

const newsreader = Newsreader({
    subsets: ['latin'],
    weight: ['400'],
    style: ['normal', 'italic'],
    variable: '--font-newsreader',
    display: 'swap',
})

export async function generateMetadata(): Promise<Metadata> {
  const ctx = await getGymContext()
  const settings = await getGymSettings(ctx.id)
  const sport = SPORT_LABEL[ctx.sport] ?? ctx.sport.toUpperCase()
  const city = settings.city ?? ''
  const cityPart = city ? ` in ${city}` : ''
  const baseUrl = ctx.slug === 'favbjj'
    ? 'https://www.favbjj.at'
    : `https://${ctx.slug}.favbjj.at`

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: `${ctx.name} — ${sport}${cityPart}`,
      template: `%s | ${ctx.name}`,
    },
    description: settings.hero_tagline ?? `${sport}${cityPart}.`,
    keywords: [sport, ctx.name, ...(city ? [`${sport} ${city}`] : [])],
    manifest: '/manifest.webmanifest',
    appleWebApp: {
      capable: true,
      statusBarStyle: 'black-translucent',
      title: ctx.name,
    },
    icons: {
      icon: [
        { url: '/images/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
        { url: '/images/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
        { url: '/images/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
        { url: '/images/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
      ],
      shortcut: '/images/favicon.ico',
      apple: [{ url: '/images/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
    },
    openGraph: {
      siteName: ctx.name,
      locale: 'de_AT',
      type: 'website',
      images: [{ url: '/api/og', width: 1200, height: 630, alt: ctx.name }],
    },
  }
}

export const viewport: Viewport = {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
    viewportFit: 'cover', // iPhone notch / home indicator
    themeColor: [
      { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
      { media: '(prefers-color-scheme: light)', color: '#dc2626' },
        ],
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
    const theme = await getSiteTheme()
    const dark = isDarkTheme(theme)
    return (
          <html lang="de" style={{ colorScheme: dark ? 'dark' : 'light' }}>
            {/* Google Analytics */}
                  <Script
                            src="https://www.googletagmanager.com/gtag/js?id=G-2629W64F4R"
                            strategy="afterInteractive"
                          />
                  <Script id="google-analytics" strategy="afterInteractive">
                    {`
                              window.dataLayer = window.dataLayer || [];
                                        function gtag(){dataLayer.push(arguments);}
                                                  gtag('js', new Date());
                                                            gtag('config', 'G-2629W64F4R');
                                                                    `}
                  </Script>
                <body
                          className={`${archivoNarrow.variable} ${archivo.variable} ${jetbrainsMono.variable} ${newsreader.variable}`}
                          data-theme={dark ? 'dark' : 'light'}
                          style={themeToCssVars(theme) as React.CSSProperties}
                        >
                  {children}
                        <Script id="register-sw" strategy="afterInteractive">
                          {`if ('serviceWorker' in navigator) { navigator.serviceWorker.register('/sw.js').catch(console.error); }`}
                        </Script>
                </body>
          </html>
        )
}
