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
import { PlatformHero } from '@/components/public/PlatformHero'
import { ForGymOwners } from '@/components/public/ForGymOwners'
import { getPricingPlans } from '@/lib/pricing'
import { getWeekSchedule, getNextClass } from '@/lib/schedule'
import { getActiveHeroSlides } from '@/app/actions/hero-slides'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import { createClient } from '@/lib/supabase/server'
import { getGymContext } from '@/lib/gym-context'
import { getGymSettings } from '@/lib/gym-settings'
import { isPlatformApex } from '@/lib/platform'
import type { Metadata } from 'next'

export const revalidate = 3600

const SPORT_LABEL: Record<string, string> = {
  bjj: 'Brazilian Jiu-Jitsu',
  mma: 'MMA',
  wrestling: 'Wrestling',
  kickboxing: 'Kickboxing',
  grappling: 'Grappling',
}

export async function generateMetadata(): Promise<Metadata> {
  const ctx = await getGymContext()
  const settings = await getGymSettings(ctx.id)
  const sport = SPORT_LABEL[ctx.sport] ?? ctx.sport.toUpperCase()
  const city = settings.city ?? ''
  const cityPart = city ? ` ${city}` : ''
  return {
    title: { absolute: `${sport}${cityPart} | ${ctx.name} – 1 Woche gratis` },
    description: settings.hero_tagline ??
      `${sport} lernen bei ${ctx.name}${cityPart ? `, ${city}` : ''}. 1 Woche gratis testen.`,
    alternates: {
      canonical: ctx.slug === 'favbjj'
        ? 'https://www.favbjj.at'
        : `https://${ctx.slug}.favbjj.at`,
    },
  }
}

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) redirect('/dashboard')

  const rawLang = (await cookies()).get('lang')?.value
  const lang = resolveLang(rawLang)

  const [ctx, schedule, pricingPlans, slides, settings] = await Promise.all([
    getGymContext(),
    getWeekSchedule(),
    getPricingPlans(),
    getActiveHeroSlides(),
    (async () => {
      const ctxInner = await getGymContext()
      return getGymSettings(ctxInner.id)
    })(),
  ])

  const nextClass = getNextClass(schedule)
  const enrollmentFee = settings.enrollment_fee ?? 0

  const showPlatformPitch = isPlatformApex(ctx.slug)

  return (
    <>
      <SchemaOrg ctx={ctx} settings={settings} />
      {showPlatformPitch && <PlatformHero />}
      <div id="gym-landing" />
      <CountdownStrip nextClass={nextClass} />
      <Hero
        slides={slides}
        lang={lang}
        heroTagline={settings.hero_tagline}
        heroStrip={settings.hero_strip}
        gymName={ctx.name}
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
      {showPlatformPitch && <ForGymOwners />}
    </>
  )
}
