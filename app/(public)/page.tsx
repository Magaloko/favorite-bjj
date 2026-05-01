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
import { FeatureGrid } from '@/components/public/FeatureGrid'
import { FeaturedGyms } from '@/components/public/FeaturedGyms'
import { ForGymOwners } from '@/components/public/ForGymOwners'
import { getPricingPlans } from '@/lib/pricing'
import { getWeekSchedule, getNextClass } from '@/lib/schedule'
import { getActiveHeroSlides } from '@/app/actions/hero-slides'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import { createClient } from '@/lib/supabase/server'
import { getGymContext } from '@/lib/gym-context'
import { getGymSettings } from '@/lib/gym-settings'
import { isPlatformApex, PLATFORM } from '@/lib/platform'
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

  // Apex shows the platform pitch — different metadata
  if (isPlatformApex(ctx.slug)) {
    return {
      title: { absolute: `${PLATFORM.name} — ${PLATFORM.tagline}` },
      description: PLATFORM.heroSubhead,
      alternates: { canonical: 'https://www.favbjj.at' },
    }
  }

  // Subdomain gyms: gym-specific metadata
  const settings = await getGymSettings(ctx.id)
  const sport = SPORT_LABEL[ctx.sport] ?? ctx.sport.toUpperCase()
  const city = settings.city ?? ''
  const cityPart = city ? ` ${city}` : ''
  return {
    title: { absolute: `${sport}${cityPart} | ${ctx.name} – 1 Woche gratis` },
    description: settings.hero_tagline ??
      `${sport} lernen bei ${ctx.name}${cityPart ? `, ${city}` : ''}. 1 Woche gratis testen.`,
    alternates: {
      canonical: `https://${ctx.slug}.favbjj.at`,
    },
  }
}

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (user) redirect('/dashboard')

  const ctx = await getGymContext()

  // ── Apex (platform pitch only — no gym-specific content) ─────────────────
  if (isPlatformApex(ctx.slug)) {
    const settings = await getGymSettings(ctx.id)
    return (
      <>
        <SchemaOrg ctx={ctx} settings={settings} />
        <PlatformHero />

        <FeatureGrid
          id="for-members"
          eyebrow="Für Sportler"
          headline={<>Eine App für <span style={{ color: '#dc2626' }}>dein Training</span>.</>}
          subhead="Buche Klassen, tracke Sessions, sieh deinen Rang-Progress — egal welcher Kampfsport. Alles in einer App, jedes Gym, immer dabei."
          features={PLATFORM.memberFeatures}
          accent="crimson"
          background="#0a0a0a"
        />

        <FeatureGrid
          id="for-gyms"
          eyebrow="Für Gym-Besitzer"
          headline={<>Alles was dein Gym <span style={{ color: '#dc2626' }}>wirklich</span> braucht.</>}
          subhead="Schluss mit WhatsApp-Gruppen, Excel-Tabellen und Insta-DMs. Eigenes Member-Portal mit deiner Subdomain, deinem Logo, deinen Preisen — egal ob BJJ, Boxen, Judo, Karate oder MMA."
          features={PLATFORM.gymFeatures}
          accent="chalk"
          background="#111110"
        />

        <FeaturedGyms excludeSlug={ctx.slug} />
        <ForGymOwners />
      </>
    )
  }

  // ── Subdomain gym (full landing for that gym) ─────────────────────────────
  const rawLang = (await cookies()).get('lang')?.value
  const lang = resolveLang(rawLang)

  const [schedule, pricingPlans, slides, settings] = await Promise.all([
    getWeekSchedule(),
    getPricingPlans(),
    getActiveHeroSlides(),
    getGymSettings(ctx.id),
  ])

  const nextClass = getNextClass(schedule)
  const enrollmentFee = settings.enrollment_fee ?? 0

  return (
    <>
      <SchemaOrg ctx={ctx} settings={settings} />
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
    </>
  )
}
