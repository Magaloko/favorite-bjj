'use server'

import { getWeekSchedule } from '@/lib/schedule'

/**
 * Fetch the schedule for the week containing the given ISO date.
 * Used by the landing page ScheduleWidget to let visitors navigate
 * to previous / next weeks without a full page reload.
 */
export async function getWeekScheduleAction(weekOf: string) {
  return getWeekSchedule(weekOf)
}
