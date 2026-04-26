import { describe, it, expect } from 'vitest'
import { getNextClass } from '@/lib/schedule'
import type { PublicDaySchedule } from '@/components/public/ScheduleWidget'

function makeSchedule(sessions: { startsAtISO: string; endsAtISO: string; name: string }[]): PublicDaySchedule[] {
  return [{
    dayLabel: 'Montag',
    dayShort: 'MO',
    dateLabel: '28.04',
    isoDate: '2026-04-28',
    sessions: sessions.map(s => ({
      id: '1', name: s.name, time: '18:00', endTime: '19:30',
      level: 'all' as const, gi: true, trainer: 'Coach',
      startsAtISO: s.startsAtISO, endsAtISO: s.endsAtISO,
    })),
  }]
}

describe('getNextClass', () => {
  it('returns null when all sessions have ended', () => {
    const past = makeSchedule([{
      name: 'Gi', startsAtISO: '2020-01-01T16:00:00Z', endsAtISO: '2020-01-01T17:30:00Z',
    }])
    expect(getNextClass(past)).toBeNull()
  })

  it('returns upcoming session with isLive=false', () => {
    const future = new Date(Date.now() + 2 * 60 * 60 * 1000)
    const laterFuture = new Date(Date.now() + 3.5 * 60 * 60 * 1000)
    const schedule = makeSchedule([{
      name: 'No-Gi', startsAtISO: future.toISOString(), endsAtISO: laterFuture.toISOString(),
    }])
    const result = getNextClass(schedule)
    expect(result).not.toBeNull()
    expect(result!.name).toBe('No-Gi')
    expect(result!.isLive).toBe(false)
  })

  it('returns live session with isLive=true', () => {
    const past = new Date(Date.now() - 30 * 60 * 1000)
    const future = new Date(Date.now() + 60 * 60 * 1000)
    const schedule = makeSchedule([{
      name: 'Gi All-Level', startsAtISO: past.toISOString(), endsAtISO: future.toISOString(),
    }])
    const result = getNextClass(schedule)
    expect(result!.name).toBe('Gi All-Level')
    expect(result!.isLive).toBe(true)
  })

  it('skips ended sessions and returns next one', () => {
    const endedFuture = makeSchedule([
      { name: 'Old', startsAtISO: '2020-01-01T16:00:00Z', endsAtISO: '2020-01-01T17:00:00Z' },
      { name: 'Next', startsAtISO: new Date(Date.now() + 60 * 60 * 1000).toISOString(), endsAtISO: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString() },
    ])
    expect(getNextClass(endedFuture)!.name).toBe('Next')
  })
})
