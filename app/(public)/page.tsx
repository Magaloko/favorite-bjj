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
import { DirectionsSection } from '@/components/public/DirectionsSection'
import { QuizSection } from '@/components/public/QuizSection'
import { CinematicFooter } from '@/components/ui/motion-footer'
import { getPricingPlans } from '@/lib/pricing'
import { getWeekSchedule } from '@/lib/schedule'
import { getActiveHeroSlides } from '@/app/actions/hero-slides'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import { createClient } from '@/lib/supabase/server'
import gymConfig from '@/gym.config'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Favorite Brazilian Jiu-Jitsu Academy — BJJ Gym in Wien',
  description:
    'Trainiere Brazilian Jiu-Jitsu in Wien. Gi All level, No-Gi Beginner, Kids Jiu Jitsu, Advanced, Wrestle Jitsu. 1 Woche kostenlos testen.',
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
      .select('address_line1, address_line2, postal_code, city, public_transport, parking_info, map_embed_url, hero_tagline, hero_strip')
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
  } | null

  const fullAddress = gs?.address_line1 ?? gymConfig.address

  return (
    <>
      <Hero slides={slides} lang={lang} heroTagline={gs?.hero_tagline} heroStrip={gs?.hero_strip} />
      <StatsBar />
      <ScheduleWidget schedule={schedule} lang={lang} />
      <ProgramsGrid />
      <CoachSection lang={lang} />
      <LandingPricing plans={pricingPlans} lang={lang} />
      <TournamentSection lang={lang} />
      <QuizSection />
      <DirectionsSection
        address={fullAddress}
        postalCode={gs?.postal_code ?? undefined}
        city={gs?.city ?? undefined}
        publicTransport={gs?.public_transport ?? undefined}
        parking={gs?.parking_info ?? undefined}
        mapEmbedUrl={gs?.map_embed_url ?? undefined}
      />
      <BlogSection />
      <InstagramSection />
      <TrialCTA lang={lang} />
      <CinematicFooter />
    </>
  )
}
