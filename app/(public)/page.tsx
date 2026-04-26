import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import Script from 'next/script'
import { Hero } from '@/components/public/Hero'
import { StatsBar } from '@/components/public/StatsBar'
import { ScheduleWidget } from '@/components/public/ScheduleWidget'
import { CoachSection } from '@/components/public/CoachSection'
import { ProgramsGrid } from '@/components/public/ProgramsGrid'
import { LandingPricing } from '@/components/public/LandingPricing'
import { TrialCTA } from '@/components/public/TrialCTA'
import { BlogSection } from '@/components/public/BlogSection'
import { InstagramSection } from '@/components/public/InstagramSection'
import { TournamentSection } from '@/components/public/TournamentSection'
import { QuizSection } from '@/components/public/QuizSection'
import { CountdownStrip } from '@/components/public/CountdownStrip'
import { getPricingPlans } from '@/lib/pricing'
import { getWeekSchedule, getNextClass } from '@/lib/schedule'
import { getActiveHeroSlides } from '@/app/actions/hero-slides'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import { createClient } from '@/lib/supabase/server'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Favorite Brazilian Jiu-Jitsu Academy — BJJ Gym in Wien',
  description:
    'Trainiere Brazilian Jiu-Jitsu in Wien. Gi All level, No-Gi Beginner, Kids Jiu Jitsu, Advanced, Wrestle Jitsu. 1 Woche kostenlos testen.',
  openGraph: {
    title: 'Favorite Brazilian Jiu-Jitsu Academy — BJJ Gym in Wien',
    description: 'Trainiere BJJ in Wien. Gi, No-Gi, Kids, Wrestling. 1 Woche kostenlos testen.',
    url: 'https://www.favorite-jiujitsu.at',
    images: [{ url: '/api/og', width: 1200, height: 630 }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Favorite Brazilian Jiu-Jitsu Academy — BJJ Gym in Wien',
    description: 'Trainiere BJJ in Wien. Gi, No-Gi, Kids, Wrestling. 1 Woche kostenlos testen.',
    images: ['/api/og'],
  },
}

/* eslint-disable @typescript-eslint/no-explicit-any */

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) redirect('/dashboard')

  const rawLang = (await cookies()).get('lang')?.value
  const lang = resolveLang(rawLang)

  const [schedule, pricingPlans, slides, gymSettingsRes] = await Promise.all([
    getWeekSchedule(),
    getPricingPlans(),
    getActiveHeroSlides(),
    (supabase as any)
      .from('gym_settings')
      .select('address_line1, address_line2, postal_code, city, public_transport, parking_info, map_embed_url, hero_tagline, hero_strip, enrollment_fee')
      .eq('id', 1)
      .single(),
  ])

  const gs = gymSettingsRes?.data as {
    address_line1: string | null
    address_line2: string | null
    postal_code: string | null
    city: string | null
    public_transport: string | null
    parking_info: string | null
    map_embed_url: string | null
    hero_tagline: string | null
    hero_strip: string | null
    enrollment_fee: number | null
  } | null

  const nextClass = getNextClass(schedule)
  const enrollmentFee = gs?.enrollment_fee ?? 0

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SportsActivityLocation',
    name: 'Favorite Brazilian Jiu-Jitsu Academy',
    description: 'BJJ · Grappling · Wrestling · Kindertraining in Wien. Gi, No-Gi, Kids, Advanced — seit 2014.',
    url: 'https://www.favorite-jiujitsu.at',
    email: 'info@favorite-jiujitsu.at',
    address: {
      '@type': 'PostalAddress',
      streetAddress: gs?.address_line1 ?? 'Johannagasse 29-35/15/R02',
      addressLocality: gs?.city ?? 'Wien',
      postalCode: gs?.postal_code ?? '1040',
      addressCountry: 'AT',
    },
    image: 'https://www.favorite-jiujitsu.at/api/og',
    priceRange: '€€',
    sameAs: ['https://www.instagram.com/favorite.jiujitsu.academy/'],
  }

  return (
    <>
      <Script
        id="json-ld-localbusiness"
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <CountdownStrip nextClass={nextClass} />
      <Hero
        slides={slides}
        lang={lang}
        heroTagline={gs?.hero_tagline}
        heroStrip={gs?.hero_strip}
        nextClass={nextClass}
      />
      <StatsBar />
      <ProgramsGrid />
      <ScheduleWidget schedule={schedule} lang={lang} />
      <LandingPricing plans={pricingPlans} lang={lang} enrollmentFee={enrollmentFee} />
      <CoachSection lang={lang} />
      <TournamentSection lang={lang} />
      <QuizSection />
      <BlogSection />
      <InstagramSection />
      <TrialCTA lang={lang} />
    </>
  )
}
