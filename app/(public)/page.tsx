import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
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
import { TimerPromo } from '@/components/public/TimerPromo'
import { CountdownStrip } from '@/components/public/CountdownStrip'
import { SchemaOrg } from '@/components/public/SchemaOrg'
import { getPricingPlans } from '@/lib/pricing'
import { getWeekSchedule, getNextClass } from '@/lib/schedule'
import { getActiveHeroSlides } from '@/app/actions/hero-slides'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import { createClient } from '@/lib/supabase/server'
import { getCurrentGymId } from '@/lib/gym-context'
import type { Metadata } from 'next'

export const revalidate = 3600

export const metadata: Metadata = {
  title: {
    absolute: 'Brazilian Jiu-Jitsu Wien | Favorite BJJ – 1 Woche gratis',
  },
  description:
    'Brazilian Jiu-Jitsu in Wien lernen: Gi, No-Gi, Kids, Advanced. 1 Woche gratis testen bei Favorite BJJ Academy.',
  alternates: {
    canonical: 'https://www.favbjj.at',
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
    (async () => {
      const gymId = await getCurrentGymId()
      return (supabase as any)
        .from('gym_settings')
        .select('address_line1, address_line2, postal_code, city, public_transport, parking_info, map_embed_url, hero_tagline, hero_strip, enrollment_fee')
        .eq('gym_id', gymId)
        .single()
    })(),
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

  return (
    <>
      <SchemaOrg />
      <CountdownStrip nextClass={nextClass} />
      <Hero
        slides={slides}
        lang={lang}
        heroTagline={gs?.hero_tagline}
        heroStrip={gs?.hero_strip}
      />
      <QuizSection />
      <ScheduleWidget schedule={schedule} lang={lang} />
      <TimerPromo />
      <StatsBar />
      <ProgramsGrid />
      <LandingPricing plans={pricingPlans} lang={lang} enrollmentFee={enrollmentFee} />
      <CoachSection lang={lang} />
      <TournamentSection lang={lang} />
      <BlogSection />
      <InstagramSection />
      <TrialCTA lang={lang} />
    </>
  )
}
