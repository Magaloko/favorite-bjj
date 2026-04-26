import { cookies } from 'next/headers'
import Link from 'next/link'
import { getWeekSchedule } from '@/lib/schedule'
import { resolveLang } from '@/lib/i18n/resolve-lang'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Trainingsplan | Favorite Brazilian Jiu-Jitsu Academy',
  description:
    'Wöchentlicher Stundenplan bei Favorite Brazilian Jiu-Jitsu Academy. Gi-All Level, No-Gi Beginner, Advanced, Kids Jiu Jitsu, Wrestle Jitsu. Alle Klassen, Uhrzeiten und Coaches auf einen Blick.',
  alternates: { canonical: '/trainingsplan' },
}

const PROGRAM_COLORS: Record<string, string> = {
  gi: '#1e3a5f',
  'no-gi': '#1a1a40',
  'no gi': '#1a1a40',
  wrestling: '#2d1a40',
  kids: '#3a1a0a',
  'open mat': 'transparent',
  comp: '#dc2626',
}

const LEVEL_LABELS: Record<string, string> = {
  beginner: 'Beginner',
  all: 'All-Level',
  advanced: 'Advanced',
  kids: 'Kids',
}

const LEGEND = [
  { label: 'Gi', color: '#1e3a5f', outline: true },
  { label: 'No-Gi', color: '#1a1a40', outline: false },
  { label: 'Wrestling', color: '#2d1a40', outline: false },
  { label: 'Kids', color: '#3a1a0a', outline: false },
  { label: 'Open Mat', color: 'transparent', outline: true },
  { label: 'Comp', color: '#dc2626', outline: false },
]

export default async function TrainingsplanPage() {
  const rawLang = (await cookies()).get('lang')?.value
  const _lang = resolveLang(rawLang)
  const schedule = await getWeekSchedule()

  const now = new Date()
  const weekNum = Math.ceil((((now.getTime() - new Date(now.getFullYear(), 0, 1).getTime()) / 86400000) + new Date(now.getFullYear(), 0, 1).getDay() + 1) / 7)

  const totalSessions = schedule.reduce((sum, day) => sum + day.sessions.length, 0)

  return (
    <div className="tatami-dark" style={{ minHeight: '100vh', paddingTop: 80 }}>
      {/* Nav strip */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '20px 32px',
        borderBottom: '1px solid rgba(245,245,240,0.12)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 18, height: 2, background: '#dc2626' }} />
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#f5f5f0', fontWeight: 600 }}>
            Trainingsplan
          </span>
        </div>
        <div style={{ fontFamily: 'var(--f-mono)', fontSize: 11, color: '#6b6b68', letterSpacing: '0.1em' }}>
          KW {weekNum} · {now.getFullYear()}
        </div>
      </div>

      {/* Page header */}
      <div style={{ padding: '40px 32px 32px', borderBottom: '1px solid rgba(245,245,240,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: 24 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ width: 18, height: 2, background: '#dc2626' }} />
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#9a9a96', fontWeight: 600 }}>
                Wochenübersicht
              </span>
            </div>
            <h1 style={{
              fontFamily: 'var(--f-display)',
              fontSize: 'clamp(48px, 6vw, 80px)',
              fontWeight: 900,
              color: '#f5f5f0',
              textTransform: 'uppercase',
              letterSpacing: '-0.02em',
              lineHeight: 0.9,
              marginBottom: 0,
            }}>
              Die Woche.
            </h1>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <button style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              color: '#f5f5f0',
              background: 'transparent',
              border: '1px solid rgba(245,245,240,0.2)',
              padding: '8px 14px',
              cursor: 'pointer',
            }}>
              ‹ KW {weekNum - 1}
            </button>
            <button style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              color: '#dc2626',
              background: 'transparent',
              border: '1px solid #dc2626',
              padding: '8px 14px',
              cursor: 'pointer',
              fontWeight: 700,
            }}>
              Heute
            </button>
            <button style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              color: '#f5f5f0',
              background: 'transparent',
              border: '1px solid rgba(245,245,240,0.2)',
              padding: '8px 14px',
              cursor: 'pointer',
            }}>
              KW {weekNum + 1} ›
            </button>
          </div>
        </div>
      </div>

      {/* Color legend */}
      <div style={{ padding: '16px 32px', borderBottom: '1px solid rgba(245,245,240,0.08)', display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        {LEGEND.map(item => (
          <div key={item.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{
              width: 12,
              height: 12,
              background: item.color,
              border: item.outline ? '1px solid rgba(245,245,240,0.4)' : 'none',
            }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#9a9a96' }}>
              {item.label}
            </span>
          </div>
        ))}
      </div>

      {/* Schedule grid */}
      <div style={{ padding: '24px 32px 40px', overflowX: 'auto' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: '60px repeat(7, 1fr)',
          border: '2px solid rgba(245,245,240,0.15)',
          minWidth: 700,
        }}>
          {/* Header row */}
          <div style={{ borderBottom: '2px solid rgba(245,245,240,0.15)', padding: '12px 8px' }} />
          {schedule.map((day, i) => (
            <div key={day.isoDate} style={{
              borderBottom: '2px solid rgba(245,245,240,0.15)',
              borderLeft: '1px solid rgba(245,245,240,0.08)',
              padding: '12px 8px',
              textAlign: 'center',
              background: day.isoDate === now.toISOString().split('T')[0] ? 'rgba(220,38,38,0.05)' : 'transparent',
            }}>
              <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#6b6b68', marginBottom: 4 }}>
                {day.dayShort}
              </div>
              <div style={{ fontFamily: 'var(--f-display)', fontSize: 22, fontWeight: 900, color: '#f5f5f0' }}>
                {day.dateLabel.split('.')[0]}
              </div>
            </div>
          ))}

          {/* Session rows */}
          {schedule.map((day, dayIdx) =>
            day.sessions.map((session, sessIdx) => {
              const programKey = session.name.toLowerCase().includes('gi') && !session.name.toLowerCase().includes('no')
                ? 'gi'
                : session.name.toLowerCase().includes('no-gi') || session.name.toLowerCase().includes('no gi')
                  ? 'no-gi'
                  : session.name.toLowerCase().includes('wrestling')
                    ? 'wrestling'
                    : session.name.toLowerCase().includes('kids')
                      ? 'kids'
                      : 'gi'
              const bgColor = PROGRAM_COLORS[programKey] ?? '#141414'

              if (dayIdx === 0 && sessIdx === 0) {
                // For the first session, render a time slot marker
              }

              return null // Individual session rendering handled below
            })
          )}
        </div>

        {/* Day columns with sessions */}
        <div style={{ marginTop: 16 }}>
          {schedule.length === 0 && (
            <div style={{ textAlign: 'center', padding: '60px 0', fontFamily: 'var(--f-mono)', color: '#6b6b68', fontSize: 12 }}>
              Keine Klassen diese Woche geplant.
            </div>
          )}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gap: 2,
          }}>
            {schedule.map((day) => (
              <div key={day.isoDate} style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {day.sessions.map((session) => {
                  const programKey = session.name.toLowerCase().includes('no-gi') || session.name.toLowerCase().includes('no gi')
                    ? 'no-gi'
                    : session.gi
                      ? 'gi'
                      : session.name.toLowerCase().includes('wrestling')
                        ? 'wrestling'
                        : session.name.toLowerCase().includes('kids')
                          ? 'kids'
                          : 'gi'
                  const bgColor = PROGRAM_COLORS[programKey] ?? '#141414'

                  return (
                    <div key={session.id} style={{
                      background: bgColor,
                      border: '1px solid rgba(245,245,240,0.08)',
                      padding: '10px 10px',
                    }}>
                      <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8, textTransform: 'uppercase', letterSpacing: '0.12em', color: 'rgba(245,245,240,0.5)', marginBottom: 4 }}>
                        {session.gi ? 'GI' : 'NO-GI'} · {LEVEL_LABELS[session.level] ?? session.level}
                      </div>
                      <div style={{ fontFamily: 'var(--f-display)', fontSize: 14, fontWeight: 900, color: '#f5f5f0', textTransform: 'uppercase', lineHeight: 1, marginBottom: 4 }}>
                        {session.name}
                      </div>
                      <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: 'rgba(245,245,240,0.6)', marginBottom: 4 }}>
                        {session.trainer}
                      </div>
                      <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: '#dc2626', fontWeight: 700 }}>
                        {session.time} – {session.endTime}
                      </div>
                    </div>
                  )
                })}
                {day.sessions.length === 0 && (
                  <div style={{ padding: '20px 10px', fontFamily: 'var(--f-mono)', fontSize: 9, color: 'rgba(245,245,240,0.2)', textAlign: 'center' }}>
                    Ruhetag
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{
        padding: '20px 32px',
        borderTop: '1px solid rgba(245,245,240,0.08)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <div style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#6b6b68', letterSpacing: '0.1em' }}>
          {totalSessions} Klassen diese Woche
        </div>
        <div style={{ display: 'flex', gap: 16 }}>
          <Link href="/trial" style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#dc2626', textDecoration: 'none', letterSpacing: '0.1em' }}>
            Probetraining →
          </Link>
        </div>
      </div>
    </div>
  )
}
