// app/(members)/gurtel/page.tsx
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { calcReadiness } from '@/lib/utils/belt'
import { differenceInMonths } from 'date-fns'
import { translations } from '@/lib/i18n'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import { BeltBar } from '@/components/design/BeltBar'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Gürtel' }

interface BeltRankRow {
  id: string; name: string; stripes: number; order: number
  color_hex: string | null; min_sessions: number | null; min_time_months: number | null
}

type BeltKey = 'white' | 'blue' | 'purple' | 'brown' | 'black'

function getBeltKeyFromName(name: string | null): BeltKey {
  if (!name) return 'white'
  const n = name.toLowerCase()
  if (n.includes('schwarz') || n.includes('black')) return 'black'
  if (n.includes('blau') || n.includes('blue')) return 'blue'
  if (n.includes('lila') || n.includes('purple') || n.includes('violett')) return 'purple'
  if (n.includes('braun') || n.includes('brown')) return 'brown'
  return 'white'
}

const BELT_ORDER: { key: BeltKey; label: string }[] = [
  { key: 'white', label: 'Weiß' },
  { key: 'blue', label: 'Blau' },
  { key: 'purple', label: 'Lila' },
  { key: 'brown', label: 'Braun' },
  { key: 'black', label: 'Schwarz' },
]

export default async function GuertelPage() {
  const rawLang = (await cookies()).get('lang')?.value
  const lang = resolveLang(rawLang)
  const t = translations[lang].gurtel

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const userId = user.id

  const { data: rankHistory } = await supabase
    .from('profile_ranks')
    .select('promoted_at, belt_ranks(id, name, stripes, order, color_hex, min_sessions, min_time_months)')
    .eq('profile_id', userId)
    .order('promoted_at', { ascending: false })
    .limit(1)

  const latestRow = rankHistory?.[0] ?? null
  const rawBeltRank = latestRow?.belt_ranks
  const beltRank: BeltRankRow | null = Array.isArray(rawBeltRank)
    ? (rawBeltRank[0] ?? null)
    : (rawBeltRank as BeltRankRow | null) ?? null

  const monthsInGrade = latestRow?.promoted_at
    ? differenceInMonths(new Date(), new Date(latestRow.promoted_at))
    : 0

  const { count: sessionsAttended } = await supabase
    .from('attendances')
    .select('*', { count: 'exact', head: true })
    .eq('profile_id', userId)

  const totalSessions = sessionsAttended ?? 0
  const readiness = calcReadiness(
    totalSessions,
    beltRank?.min_sessions ?? null,
    monthsInGrade,
    beltRank?.min_time_months ?? null
  )

  const { data: allRanks } = await supabase
    .from('profile_ranks')
    .select('promoted_at, belt_ranks(name, stripes, color_hex)')
    .eq('profile_id', userId)
    .order('promoted_at', { ascending: true })

  const currentBeltKey = getBeltKeyFromName(beltRank?.name ?? null)
  const yearsInBjj = Math.floor(monthsInGrade / 12)
  const remainingMonths = monthsInGrade % 12

  return (
    <div style={{ background: '#0a0a0a', minHeight: '100vh', padding: '32px' }}>
      {/* Breadcrumb */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 32 }}>
        <span style={{ width: 18, height: 2, background: '#dc2626' }} />
        <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#9a9a96', fontWeight: 600 }}>
          Dashboard / Mein Gürtel
        </span>
      </div>

      {/* Hero */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 32 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <span style={{ width: 18, height: 2, background: '#dc2626' }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#9a9a96', fontWeight: 600 }}>
              Mein Gürtel
              {yearsInBjj > 0 ? ` · ${yearsInBjj} Jahr${yearsInBjj > 1 ? 'e' : ''}` : ''}
              {remainingMonths > 0 ? ` ${remainingMonths} Monat${remainingMonths > 1 ? 'e' : ''}` : ''}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span style={{
              fontFamily: 'var(--f-display)',
              fontSize: 'clamp(72px, 10vw, 144px)',
              fontWeight: 900,
              color: '#f5f5f0',
              textTransform: 'uppercase',
              letterSpacing: '-0.02em',
              lineHeight: 0.85,
            }}>
              {beltRank?.name ?? 'Weiß'}
            </span>
            <span style={{ color: '#dc2626', fontSize: 48, lineHeight: 1 }}>·</span>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{
            fontFamily: 'var(--f-mono)',
            fontSize: 'clamp(48px, 7vw, 72px)',
            fontWeight: 700,
            color: '#f5f5f0',
            letterSpacing: '-0.04em',
            lineHeight: 1,
          }}>
            {beltRank?.stripes ?? 0}
          </div>
          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6b6b68', marginTop: 4 }}>
            Stripes
          </div>
          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#9a9a96', marginTop: 12 }}>
            Nächste →
          </div>
        </div>
      </div>

      {/* Full-width belt bar */}
      <div style={{ marginBottom: 48 }}>
        <BeltBar belt={currentBeltKey} stripes={beltRank?.stripes ?? 0} height={56} />
      </div>

      {/* Belt timeline */}
      <div style={{ marginBottom: 48 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 24 }}>
          <span style={{ width: 18, height: 2, background: '#dc2626' }} />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#9a9a96', fontWeight: 600 }}>
            Gürtel-Verlauf
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 2 }}>
          {BELT_ORDER.map(belt => {
            const isCurrent = belt.key === currentBeltKey
            const rankEntry = allRanks?.find(r => {
              const rb = Array.isArray(r.belt_ranks) ? r.belt_ranks[0] : r.belt_ranks
              const rbTyped = rb as { name: string } | null
              return getBeltKeyFromName(rbTyped?.name ?? null) === belt.key
            })
            const rb = rankEntry
              ? (Array.isArray(rankEntry.belt_ranks) ? rankEntry.belt_ranks[0] : rankEntry.belt_ranks) as { name: string; stripes: number; color_hex: string | null } | null
              : null

            return (
              <div
                key={belt.key}
                style={{
                  border: isCurrent ? '2px solid #dc2626' : '1px solid rgba(245,245,240,0.08)',
                  background: isCurrent ? '#141414' : 'transparent',
                  padding: '20px 16px',
                }}
              >
                {isCurrent && (
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: '#dc2626', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: 8 }}>
                    AKTUELL
                  </div>
                )}
                <div style={{ marginBottom: 12 }}>
                  <BeltBar belt={belt.key} height={10} stripes={rb?.stripes ?? 0} />
                </div>
                <div style={{ fontFamily: 'var(--f-display)', fontSize: 18, fontWeight: 900, color: '#f5f5f0', textTransform: 'uppercase', marginBottom: 4 }}>
                  {belt.label}
                </div>
                {rankEntry && (
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#6b6b68' }}>
                    {rankEntry.promoted_at
                      ? new Date(rankEntry.promoted_at).toLocaleDateString('de-AT', { month: 'short', year: 'numeric' })
                      : '—'}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Progress stats */}
      <div style={{ marginBottom: 48 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
          <span style={{ width: 18, height: 2, background: '#dc2626' }} />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#9a9a96', fontWeight: 600 }}>
            Fortschritt
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, background: 'rgba(245,245,240,0.08)' }}>
          {[
            { label: 'Gesamttrainings', value: totalSessions, accent: false },
            { label: 'Monate im Grad', value: monthsInGrade, accent: false },
            { label: 'Bereitschaft', value: `${readiness}%`, accent: true },
            { label: 'Stripes', value: beltRank?.stripes ?? 0, accent: false },
          ].map(stat => (
            <div key={stat.label} style={{ background: '#0a0a0a', padding: '20px 24px' }}>
              <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6b6b68', marginBottom: 6 }}>
                {stat.label}
              </div>
              <div style={{ fontFamily: 'var(--f-mono)', fontSize: 36, fontWeight: 700, color: stat.accent ? '#dc2626' : '#f5f5f0', letterSpacing: '-0.04em' }}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Promotion history */}
      {allRanks && allRanks.length > 0 && (
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 20 }}>
            <span style={{ width: 18, height: 2, background: '#dc2626' }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#9a9a96', fontWeight: 600 }}>
              {t.history}
            </span>
          </div>
          <div style={{ border: '1px solid rgba(245,245,240,0.08)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr 120px', borderBottom: '1px solid rgba(245,245,240,0.08)', padding: '10px 16px' }}>
              {['Datum', 'Gürtel', 'Klassen'].map(h => (
                <div key={h} style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6b6b68' }}>{h}</div>
              ))}
            </div>
            {[...allRanks].reverse().map((row, i) => {
              const raw = row.belt_ranks
              const rank = (Array.isArray(raw) ? raw[0] : raw) as { name: string; stripes: number; color_hex: string | null } | null
              if (!rank) return null
              const isLatest = i === 0
              return (
                <div
                  key={(row.promoted_at ?? '') + String(i)}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '120px 1fr 120px',
                    padding: '14px 16px',
                    borderBottom: '1px solid rgba(245,245,240,0.05)',
                    background: isLatest ? 'rgba(220,38,38,0.05)' : 'transparent',
                    borderLeft: isLatest ? '3px solid #dc2626' : '3px solid transparent',
                  }}
                >
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#9a9a96' }}>
                    {row.promoted_at
                      ? new Date(row.promoted_at).toLocaleDateString('de-AT', { day: '2-digit', month: '2-digit', year: 'numeric' })
                      : '—'}
                  </div>
                  <div style={{ fontFamily: 'var(--f-display)', fontSize: 16, fontWeight: 900, color: '#f5f5f0', textTransform: 'uppercase' }}>
                    {rank.name} · {rank.stripes}°
                  </div>
                  <div style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#9a9a96', textAlign: 'right' }}>
                    —
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
