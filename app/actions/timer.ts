'use server'

import { createClient } from '@/lib/supabase/server'

export interface TimerSessionInput {
  exerciseName?: string
  roundCount: number
  roundDurationS: number
  restDurationS: number
  completedRounds: number
  startedAt: string
  endedAt: string
}

export async function saveTimerSession(
  input: TimerSessionInput,
): Promise<{ id?: string; error?: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const row = {
    profile_id: user?.id ?? null,
    exercise_name: input.exerciseName || null,
    round_count: input.roundCount,
    round_duration_s: input.roundDurationS,
    rest_duration_s: input.restDurationS,
    completed_rounds: input.completedRounds,
    started_at: input.startedAt,
    ended_at: input.endedAt,
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('timer_sessions')
    .insert(row)
    .select('id')
    .single()

  if (error) return { error: error.message }
  return { id: data.id }
}

export async function uploadSessionPhoto(
  formData: FormData,
): Promise<{ url?: string; error?: string }> {
  const supabase = await createClient()
  const file = formData.get('file') as File | null
  const sessionId = formData.get('sessionId') as string | null

  if (!file || !sessionId) return { error: 'Fehlende Daten' }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const path = `sessions/${sessionId}.${ext}`

  const arrayBuffer = await file.arrayBuffer()

  const { data, error } = await supabase.storage
    .from('timer-photos')
    .upload(path, new Uint8Array(arrayBuffer), { contentType: file.type, upsert: true })

  if (error) return { error: error.message }

  const { data: { publicUrl } } = supabase.storage
    .from('timer-photos')
    .getPublicUrl(data.path)

  // Best-effort: persist photo_url on session row
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any)
    .from('timer_sessions')
    .update({ photo_url: publicUrl })
    .eq('id', sessionId)

  return { url: publicUrl }
}

export async function saveTimerFeedback(
  sessionId: string,
  rating: number,
  note: string,
): Promise<{ error?: string }> {
  const supabase = await createClient()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { error } = await (supabase as any)
    .from('timer_feedback')
    .insert({ session_id: sessionId, rating, note: note || null })

  if (error) return { error: error.message }
  return {}
}

export interface TimerStats {
  totalSessions: number
  totalRounds: number
  totalMinutes: number
  avgRoundsPerSession: number
  topExercise: string | null
  recentSessions: {
    id: string
    exerciseName: string | null
    roundCount: number
    completedRounds: number
    roundDurationS: number
    startedAt: string
  }[]
}

export async function getTimerStats(): Promise<{ stats?: TimerStats; error?: string }> {
  const supabase = await createClient()

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (supabase as any)
    .from('timer_sessions')
    .select('id, exercise_name, round_count, completed_rounds, round_duration_s, started_at')
    .order('started_at', { ascending: false })
    .limit(200)

  if (error) return { error: error.message }

  const sessions = (data ?? []) as {
    id: string
    exercise_name: string | null
    round_count: number
    completed_rounds: number
    round_duration_s: number
    started_at: string
  }[]

  const totalSessions = sessions.length
  const totalRounds = sessions.reduce((s, r) => s + r.completed_rounds, 0)
  const totalMinutes = Math.round(
    sessions.reduce((s, r) => s + r.completed_rounds * r.round_duration_s, 0) / 60,
  )
  const avgRoundsPerSession = totalSessions ? Math.round(totalRounds / totalSessions) : 0

  const exerciseCounts: Record<string, number> = {}
  for (const s of sessions) {
    if (s.exercise_name) {
      exerciseCounts[s.exercise_name] = (exerciseCounts[s.exercise_name] ?? 0) + 1
    }
  }
  const topExercise = Object.keys(exerciseCounts).sort(
    (a, b) => exerciseCounts[b] - exerciseCounts[a],
  )[0] ?? null

  return {
    stats: {
      totalSessions,
      totalRounds,
      totalMinutes,
      avgRoundsPerSession,
      topExercise,
      recentSessions: sessions.slice(0, 10).map(s => ({
        id: s.id,
        exerciseName: s.exercise_name,
        roundCount: s.round_count,
        completedRounds: s.completed_rounds,
        roundDurationS: s.round_duration_s,
        startedAt: s.started_at,
      })),
    },
  }
}
