import { createClient } from '@/lib/supabase/server'
import { ProgrammeSection, type ProgrammeRow } from '@/components/public/ProgrammeSection'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'BJJ Programme Wien | Gi, No-Gi, Kids | Favorite BJJ',
  description: 'Gi, No-Gi, Wrestle Jitsu und Kids — alle BJJ-Programme der Favorite BJJ Academy Wien.',
  alternates: { canonical: '/programme' },
}

export default async function ProgrammePage() {
  const supabase = await createClient()

  const { data } = await supabase
    .from('class_types')
    .select('id, name, description, value_proposition, benefits, sessions_per_week, sort_order, discipline, gi, image_url')
    .order('sort_order', { ascending: true })

  const programmes: ProgrammeRow[] = (data ?? []).map(p => ({
    id: p.id,
    name: p.name,
    description: p.description,
    value_proposition: p.value_proposition,
    // benefits is Json[] in the DB; domain type expects string[] — values are always strings at runtime
    benefits: (Array.isArray(p.benefits) ? p.benefits : []) as string[],
    sessions_per_week: p.sessions_per_week,
    discipline: (p.discipline as ProgrammeRow['discipline']) ?? 'bjj',
    gi: p.gi,
    image_url: p.image_url,
    sort_order: p.sort_order ?? 0,
  }))

  return (
    <main>
      {/* Hero header */}
      <section style={{ background: '#0a0a0a', padding: '80px 24px 64px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
            <div style={{ width: 18, height: 2, background: '#dc2626' }} />
            <p style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#dc2626', margin: 0 }}>
              Programme · Classes
            </p>
          </div>
          <h1 style={{
            fontFamily: 'var(--f-display)',
            fontWeight: 900,
            fontSize: 'clamp(40px, 7vw, 96px)',
            textTransform: 'uppercase',
            letterSpacing: '-0.02em',
            color: '#f5f5f0',
            margin: '0 0 20px',
            lineHeight: 1,
          }}>
            Unsere Programme
          </h1>
          <p style={{
            fontFamily: 'var(--f-serif)',
            fontStyle: 'italic',
            fontSize: 18,
            color: '#9a9a96',
            maxWidth: 560,
            lineHeight: 1.65,
            margin: 0,
          }}>
            Vom ersten Armbar bis zur Wettkampfvorbereitung — unsere Klassen decken jeden Punkt deines Jiu-Jitsu-Wegs ab.
          </p>
        </div>
      </section>

      {/* Programme sections */}
      {programmes.map((programme, index) => (
        <ProgrammeSection key={programme.id} programme={programme} index={index} />
      ))}

      {/* CTA footer */}
      <section style={{ background: '#111110', padding: '80px 24px', borderTop: '1px solid rgba(245,245,240,0.06)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', textAlign: 'center' }}>
          <p style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#dc2626', marginBottom: 16 }}>
            Erste Woche gratis
          </p>
          <h2 style={{
            fontFamily: 'var(--f-display)',
            fontWeight: 900,
            fontSize: 'clamp(28px, 4vw, 52px)',
            textTransform: 'uppercase',
            color: '#f5f5f0',
            margin: '0 0 24px',
          }}>
            Komm einfach vorbei
          </h2>
          <a
            href="/trial"
            style={{
              display: 'inline-block',
              background: '#dc2626',
              color: '#f5f5f0',
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              padding: '16px 36px',
              textDecoration: 'none',
              fontWeight: 700,
            }}
          >
            1 Woche Probetraining →
          </a>
        </div>
      </section>
    </main>
  )
}
