'use client'

import { useState, useTransition } from 'react'
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react'
import { translations, type Lang } from '@/lib/i18n'
import { getWeekScheduleAction } from '@/app/actions/schedule'

export interface PublicSession {
  id: string
  name: string
  time: string
  endTime: string
  level: 'beginner' | 'all' | 'advanced' | 'kids'
  gi: boolean
  trainer: string
  startsAtISO: string
  endsAtISO: string
}

export interface PublicDaySchedule {
  dayLabel: string
  dayShort: string
  dateLabel: string
  isoDate: string
  sessions: PublicSession[]
}

interface Props {
  schedule: PublicDaySchedule[]
  lang: Lang
}

// AXIS colour tokens
const C = {
  crimson: '#dc2626',
  chalk:   'var(--pub-text)',
  muted:   'var(--pub-muted)',
  dim:     'var(--pub-dim2)',
  ink:     'var(--pub-bg)',
  border:  'var(--pub-border-lg)',
  borderHover: 'var(--pub-border-xl)',
}

const LEVEL_COLOR: Record<PublicSession['level'], string> = {
  beginner: C.dim,
  all:      C.crimson,
  advanced: '#3b82f6',
  kids:     '#f59e0b',
}

function shiftWeek(isoDate: string, weeks: number): string {
  const d = new Date(`${isoDate}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + weeks * 7)
  return d.toISOString().slice(0, 10)
}

function fmtWeekRange(start?: string, end?: string): string {
  if (!start || !end) return ''
  const s = new Date(`${start}T12:00:00Z`)
  const e = new Date(`${end}T12:00:00Z`)
  const sStr = `${String(s.getUTCDate()).padStart(2, '0')}.${String(s.getUTCMonth() + 1).padStart(2, '0')}`
  const eStr = `${String(e.getUTCDate()).padStart(2, '0')}.${String(e.getUTCMonth() + 1).padStart(2, '0')}.${e.getUTCFullYear()}`
  return `${sStr} – ${eStr}`
}

// Color by class type — consistent across all days
// Red = Gi (brand), Blue = Advanced, Green = Beginner, Amber = Kids, Purple = Grappling/Wrestling, Orange = Sparring
const CLASS_LEGEND = [
  { color: '#ef4444', label: 'Gi',         match: ['gi alle', 'gi-klasse', 'gi class'] },
  { color: '#60a5fa', label: 'Advanced',   match: ['advanced'] },
  { color: '#4ade80', label: 'Beginner',   match: ['beginner', 'anfänger'] },
  { color: '#fbbf24', label: 'Kids',       match: ['kids'] },
  { color: '#c084fc', label: 'Wrestling',  match: ['wrestle', 'wrestling', 'grappling', 'no-gi'] },
  { color: '#fb923c', label: 'Sparring',   match: ['sparring', 'freies rollen'] },
]

function getClassColor(name: string, level: PublicSession['level']): string {
  const key = name.toLowerCase()
  for (const entry of CLASS_LEGEND) {
    if (entry.match.some(m => key.includes(m))) return entry.color
  }
  return LEVEL_COLOR[level]
}

function ClassCard({ cls, levelLabels }: { cls: PublicSession; levelLabels: Record<PublicSession['level'], string> }) {
  const accent = getClassColor(cls.name, cls.level)
  return (
    <div style={{
      position: 'relative',
      background: `${accent}14`,
      borderTop: `1px solid ${accent}30`,
      borderRight: `1px solid ${accent}20`,
      borderBottom: `1px solid ${accent}20`,
      borderLeft: `4px solid ${accent}`,
      padding: '10px 12px',
      transition: 'border-color 0.15s',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
        <span style={{ fontFamily: 'var(--f-display)', fontSize: 13, fontWeight: 900, textTransform: 'uppercase', color: C.chalk, lineHeight: 1.2 }}>
          {cls.name}
        </span>
        <span style={{
          fontFamily: 'var(--f-mono)', fontSize: 8, fontWeight: 700, letterSpacing: '0.1em',
          padding: '2px 6px', border: `1px solid ${cls.gi ? C.crimson : C.border}`,
          color: cls.gi ? C.crimson : C.dim, whiteSpace: 'nowrap', flexShrink: 0,
        }}>
          {cls.gi ? 'GI' : 'NO-GI'}
        </span>
      </div>
      <div style={{ fontFamily: 'var(--f-mono)', fontSize: 11, fontWeight: 700, color: C.chalk, marginBottom: 2 }}>
        {cls.time} – {cls.endTime}
      </div>
      <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: accent, marginBottom: 4 }}>
        {levelLabels[cls.level]}
      </div>
      <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: C.dim }}>
        {cls.trainer}
      </div>
    </div>
  )
}

export function ScheduleWidget({ schedule: initialSchedule, lang }: Props) {
  const [schedule, setSchedule] = useState(initialSchedule)
  const [activeDay, setActiveDay] = useState(0)
  const [isPending, startTransition] = useTransition()
  const ts = translations[lang].public.schedule

  const LEVEL_LABELS: Record<PublicSession['level'], string> = {
    beginner: ts.levelBeginner,
    all:      ts.levelAll,
    advanced: ts.levelAdvanced,
    kids:     ts.levelKids,
  }

  const weekdays = schedule.filter(d => d.dayShort !== 'SA' && d.dayShort !== 'SO')

  const weekStart = schedule[0]?.isoDate
  const weekEnd   = schedule[schedule.length - 1]?.isoDate
  const isCurrentWeek = weekStart === initialSchedule[0]?.isoDate

  function loadWeek(direction: -1 | 1) {
    if (!weekStart) return
    const next = shiftWeek(weekStart, direction)
    startTransition(async () => {
      const data = await getWeekScheduleAction(next)
      setSchedule(data)
      setActiveDay(0)
    })
  }

  function goToCurrentWeek() {
    startTransition(async () => {
      const data = await getWeekScheduleAction(new Date().toISOString().slice(0, 10))
      setSchedule(data)
      setActiveDay(0)
    })
  }

  const navBtn: React.CSSProperties = {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    width: 36, height: 36,
    border: `1px solid ${C.border}`,
    background: 'transparent', color: C.muted, cursor: 'pointer',
    transition: 'all 0.15s',
  }

  return (
    <section
      id="trainingsplan"
      style={{ background: C.ink, padding: '80px 0', opacity: isPending ? 0.6 : 1, transition: 'opacity 0.2s' }}
    >
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>

        {/* Section header */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 20, marginBottom: 40 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <span style={{ width: 18, height: 2, background: C.crimson, flexShrink: 0 }} />
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.22em', textTransform: 'uppercase', color: C.muted, fontWeight: 600 }}>
                {ts.eyebrow}
              </span>
            </div>
            <h2 style={{
              fontFamily: 'var(--f-display)', fontSize: 'clamp(36px, 5vw, 64px)',
              fontWeight: 900, color: C.chalk, textTransform: 'uppercase',
              letterSpacing: '-0.02em', lineHeight: 0.9, margin: 0,
            }}>
              {ts.heading}
            </h2>
          </div>

          {/* Week navigation */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button style={navBtn} onClick={() => loadWeek(-1)} disabled={isPending} aria-label="Vorherige Woche">
              <ChevronLeft size={16} />
            </button>
            <div style={{
              border: `1px solid ${C.border}`, padding: '8px 16px',
              minWidth: 170, textAlign: 'center',
            }}>
              <div style={{ fontFamily: 'var(--f-mono)', fontSize: 8, letterSpacing: '0.18em', textTransform: 'uppercase', color: C.dim, marginBottom: 2 }}>
                {isCurrentWeek ? 'Diese Woche' : 'Woche'}
              </div>
              <div style={{ fontFamily: 'var(--f-mono)', fontSize: 12, fontWeight: 700, color: C.chalk }}>
                {fmtWeekRange(weekStart, weekEnd)}
              </div>
            </div>
            <button style={navBtn} onClick={() => loadWeek(1)} disabled={isPending} aria-label="Nächste Woche">
              <ChevronRight size={16} />
            </button>
            {!isCurrentWeek && (
              <button
                onClick={goToCurrentWeek}
                disabled={isPending}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  height: 36, padding: '0 12px',
                  border: `1px solid ${C.crimson}`, background: 'transparent',
                  color: C.crimson, fontFamily: 'var(--f-mono)', fontSize: 9,
                  fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.14em',
                  cursor: 'pointer',
                }}
              >
                <CalendarDays size={12} />
                Heute
              </button>
            )}
          </div>
        </div>

        {/* Desktop: 5-column grid (Mo–Fr) */}
        <div className="hidden md:grid" style={{ gridTemplateColumns: 'repeat(5, 1fr)', gap: 2, background: 'var(--pub-border-md)' }}>
          {weekdays.map((day, di) => (
            <div key={day.isoDate} style={{ background: C.ink, padding: '0 8px 8px' }}>
              {/* Day header */}
              <div style={{
                borderBottom: `2px solid ${C.crimson}`,
                padding: '14px 0 10px', marginBottom: 12, textAlign: 'center',
                background: 'var(--pub-crimson-tint)',
              }}>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: 12, fontWeight: 900, letterSpacing: '0.18em', textTransform: 'uppercase', color: C.crimson }}>
                  {day.dayShort}
                </div>
                <div style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: C.muted, marginTop: 3 }}>
                  {day.dateLabel}
                </div>
              </div>
              {day.sessions.length === 0 ? (
                <div style={{ height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--f-mono)', fontSize: 8, letterSpacing: '0.12em', textTransform: 'uppercase', color: C.dim, opacity: 0.4 }}>
                  {ts.noTraining}
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {day.sessions.map(cls => (
                    <ClassCard key={cls.id} cls={cls} levelLabels={LEVEL_LABELS} />
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Mobile: day tabs */}
        <div className="md:hidden">
          <div style={{ display: 'flex', gap: 4, overflowX: 'auto', paddingBottom: 4, marginBottom: 20 }}>
            {weekdays.map((d, i) => (
              <button
                key={d.isoDate}
                aria-label={d.dayShort}
                onClick={() => setActiveDay(i)}
                style={{
                  flexShrink: 0, minWidth: 52, padding: '8px 12px',
                  border: `1px solid ${i === activeDay ? C.crimson : C.border}`,
                  background: i === activeDay ? C.crimson : 'transparent',
                  color: i === activeDay ? C.chalk : C.muted,
                  fontFamily: 'var(--f-mono)', cursor: 'pointer',
                  textAlign: 'center', transition: 'all 0.15s',
                }}
              >
                <div style={{ fontSize: 10, fontWeight: 900, letterSpacing: '0.12em', textTransform: 'uppercase' }}>{d.dayShort}</div>
                <div style={{ fontSize: 9, marginTop: 2, opacity: 0.8 }}>{d.dateLabel}</div>
              </button>
            ))}
          </div>

          <div style={{ fontFamily: 'var(--f-display)', fontSize: 20, fontWeight: 900, textTransform: 'uppercase', color: C.chalk, letterSpacing: '-0.01em', marginBottom: 16 }}>
            {weekdays[activeDay]?.dayLabel}
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 12, fontWeight: 400, color: C.muted, marginLeft: 10 }}>
              {weekdays[activeDay]?.dateLabel}
            </span>
          </div>

          {(weekdays[activeDay]?.sessions.length ?? 0) === 0 ? (
            <p style={{ fontFamily: 'var(--f-mono)', fontSize: 12, color: C.dim }}>{ts.noTrainingDay}</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {weekdays[activeDay]?.sessions.map(cls => (
                <ClassCard key={cls.id} cls={cls} levelLabels={LEVEL_LABELS} />
              ))}
            </div>
          )}
        </div>

        {/* Legend */}
        <div style={{ marginTop: 32, borderTop: `1px solid ${C.border}`, paddingTop: 20 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px 28px', marginBottom: 12 }}>
            {CLASS_LEGEND.map(({ color, label }) => (
              <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 12, height: 12, background: color, flexShrink: 0 }} />
                <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.12em', color: C.muted }}>
                  {label}
                </span>
              </div>
            ))}
          </div>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, color: C.dim }}>
            {ts.footnote}
          </span>
        </div>
      </div>
    </section>
  )
}
