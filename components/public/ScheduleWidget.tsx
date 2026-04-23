'use client'

import { useState, useTransition } from 'react'
import { ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react'
import { cn } from '@/lib/utils/cn'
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
}

export interface PublicDaySchedule {
  dayLabel: string
  dayShort: string
  dateLabel: string   // e.g. "27.04"
  isoDate: string     // e.g. "2026-04-27"
  sessions: PublicSession[]
}

interface Props {
  schedule: PublicDaySchedule[]
  lang: Lang
}

const LEVEL_BAR: Record<PublicSession['level'], string> = {
  beginner: 'bg-border',
  all:      'bg-primary',
  advanced: 'bg-blue-500',
  kids:     'bg-yellow-400',
}

const LEVEL_TEXT: Record<PublicSession['level'], string> = {
  beginner: 'text-muted-foreground',
  all:      'text-primary',
  advanced: 'text-blue-400',
  kids:     'text-yellow-400',
}

function ClassCard({ cls, levelLabels }: { cls: PublicSession; levelLabels: Record<PublicSession['level'], string> }) {
  return (
    <div className="relative overflow-hidden border border-border bg-card p-3 transition-colors hover:border-primary/50 hover:bg-muted">
      <div className={cn('absolute left-0 top-0 h-full w-1', LEVEL_BAR[cls.level])} />
      <div className="pl-3">
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-black leading-tight text-foreground">{cls.name}</p>
          <span className={cn(
            'shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wider',
            cls.gi
              ? 'bg-primary/10 text-primary'
              : 'border border-border bg-muted text-muted-foreground'
          )}>
            {cls.gi ? 'GI' : 'NO-GI'}
          </span>
        </div>
        <p className="mt-1 font-mono text-xs font-bold text-foreground">
          {cls.time} – {cls.endTime}
        </p>
        <p className={cn('mt-0.5 text-[10px] font-semibold uppercase tracking-wider', LEVEL_TEXT[cls.level])}>
          {levelLabels[cls.level]}
        </p>
        <p className="mt-1.5 truncate text-[10px] text-muted-foreground">
          👤 {cls.trainer}
        </p>
      </div>
    </div>
  )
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

  const weekStart = schedule[0]?.isoDate
  const weekEnd = schedule[schedule.length - 1]?.isoDate
  const initialStart = initialSchedule[0]?.isoDate
  const isCurrentWeek = weekStart === initialStart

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
      const today = new Date().toISOString().slice(0, 10)
      const data = await getWeekScheduleAction(today)
      setSchedule(data)
      setActiveDay(0)
    })
  }

  return (
    <section id="trainingsplan" className="bg-background py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.3em] text-primary">
              {ts.eyebrow}
            </p>
            <h2 className="text-3xl font-black text-foreground sm:text-4xl">
              {ts.heading}
            </h2>
          </div>

          {/* Week navigation */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadWeek(-1)}
              disabled={isPending}
              aria-label="Vorherige Woche"
              className="flex h-9 w-9 items-center justify-center border border-border bg-card text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>
            <div className="min-w-[180px] border border-border bg-card px-4 py-2 text-center">
              <div className="font-mono text-[9px] uppercase tracking-widest text-muted-foreground">
                {isCurrentWeek ? 'Diese Woche' : 'KW-Übersicht'}
              </div>
              <div className="font-mono text-xs font-bold text-foreground">
                {fmtWeekRange(weekStart, weekEnd)}
              </div>
            </div>
            <button
              type="button"
              onClick={() => loadWeek(1)}
              disabled={isPending}
              aria-label="Nächste Woche"
              className="flex h-9 w-9 items-center justify-center border border-border bg-card text-muted-foreground transition-colors hover:border-primary hover:text-primary disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
            {!isCurrentWeek && (
              <button
                type="button"
                onClick={goToCurrentWeek}
                disabled={isPending}
                aria-label="Zur aktuellen Woche"
                title="Zur aktuellen Woche"
                className="flex h-9 items-center gap-1.5 border border-primary bg-transparent px-3 font-mono text-[10px] font-bold uppercase tracking-widest text-primary transition-colors hover:bg-primary hover:text-primary-foreground disabled:opacity-40"
              >
                <CalendarDays size={12} />
                Heute
              </button>
            )}
          </div>
        </div>

        {/* Desktop: full 7-column week grid */}
        <div className="hidden md:block">
          <div className="grid grid-cols-7 gap-3">
            {schedule.map(day => (
              <div key={day.isoDate}>
                <div className="mb-3 border-b-2 border-primary pb-2 text-center">
                  <p className="text-xs font-black uppercase tracking-widest text-primary">{day.dayShort}</p>
                  <p className="mt-0.5 text-[10px] text-muted-foreground">{day.dayLabel}</p>
                  <p className="mt-0.5 font-mono text-[10px] font-bold text-foreground">{day.dateLabel}</p>
                </div>
                {day.sessions.length === 0 ? (
                  <div className="flex h-20 items-center justify-center text-[10px] uppercase tracking-wider text-muted-foreground/40">
                    {ts.noTraining}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {day.sessions.map(cls => (
                      <ClassCard key={`${cls.id}`} cls={cls} levelLabels={LEVEL_LABELS} />
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Mobile: tab per day */}
        <div className="md:hidden">
          <div className="mb-5 flex gap-1.5 overflow-x-auto pb-1">
            {schedule.map((d, i) => (
              <button
                key={d.isoDate}
                onClick={() => setActiveDay(i)}
                className={cn(
                  'min-w-[52px] shrink-0 px-3 py-2 text-xs font-black uppercase tracking-wider transition-all',
                  activeDay === i
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card text-muted-foreground hover:text-foreground'
                )}
              >
                <div>{d.dayShort}</div>
                <div className="mt-0.5 font-mono text-[10px] opacity-80">{d.dateLabel}</div>
              </button>
            ))}
          </div>
          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-foreground">
            {schedule[activeDay]?.dayLabel}
            <span className="ml-2 font-mono text-xs font-normal text-muted-foreground">
              {schedule[activeDay]?.dateLabel}
            </span>
          </p>
          {(schedule[activeDay]?.sessions.length ?? 0) === 0 ? (
            <p className="text-sm text-muted-foreground">{ts.noTrainingDay}</p>
          ) : (
            <div className="flex flex-col gap-2">
              {schedule[activeDay]?.sessions.map(cls => (
                <ClassCard key={cls.id} cls={cls} levelLabels={LEVEL_LABELS} />
              ))}
            </div>
          )}
        </div>

        {/* Legend */}
        <div className="mt-8 flex flex-wrap gap-4">
          {(Object.keys(LEVEL_LABELS) as PublicSession['level'][]).map(level => (
            <div key={level} className="flex items-center gap-2">
              <div className={cn('h-3 w-1 rounded-full', LEVEL_BAR[level])} />
              <span className="text-xs text-muted-foreground">{LEVEL_LABELS[level]}</span>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          {ts.footnote}
        </p>
      </div>
    </section>
  )
}
