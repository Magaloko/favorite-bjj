import type { Metadata } from 'next'
import { Inter_Tight, JetBrains_Mono, Instrument_Serif } from 'next/font/google'
import Script from 'next/script'
import './globals.css'
import gymConfig from '@/gym.config'
import { themeToCssVars, isDarkTheme } from '@/lib/site-theme'
import { getSiteTheme } from '@/lib/site-theme.server'

const interTight = Inter_Tight({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-inter-tight',
  display: 'swap',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
})

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: `${gymConfig.name} — Brazilian Jiu-Jitsu in Wien`,
    template: `%s | ${gymConfig.name}`,
  },
  description: gymConfig.tagline,
  keywords: ['BJJ Wien', 'Brazilian Jiu-Jitsu', gymConfig.name, 'Grappling Wien'],
  manifest: '/manifest.webmanifest',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Favorite BJJ',
  },
  icons: {
    icon: [
      { url: '/images/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/images/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/images/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/images/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: { url: '/apple-icon', sizes: '180x180', type: 'image/png' },
  },
  openGraph: {
    siteName: gymConfig.name,
    locale: gymConfig.defaultLanguage === 'de' ? 'de_AT' : 'en_US',
    type: 'website',
    images: [
      {
        url: '/images/logo-full1.png',
        width: 1632,
        height: 624,
        alt: gymConfig.name,
      },
    ],
  },
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const theme = await getSiteTheme()
  const dark = isDarkTheme(theme)
  return (
    <html lang={gymConfig.defaultLanguage} style={{ colorScheme: dark ? 'dark' : 'light' }}>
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
        className={`${interTight.variable} ${jetbrainsMono.variable} ${instrumentSerif.variable}`}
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
