import { redirect } from 'next/navigation'
import { CheckCircle, AlertCircle, Clock } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { verifyCheckinToken } from '@/lib/checkin-token'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Check-In | Favorite BJJ' }

interface Props {
  searchParams: Promise<{ t?: string }>
}

type Status = 'success' | 'already' | 'expired' | 'invalid' | 'no-session'

interface Result {
  status: Status
  sessionName?: string
  startsAt?: string
}

async function processToken(t: string, userId: string): Promise<Result> {
  const sessionId = verifyCheckinToken(t)
  if (!sessionId) return { status: 'expired' }

  const supabase = await createClient()

  const { data: session } = await supabase
    .from('class_sessions')
    .select('id, starts_at, ends_at, class_types(name)')
    .eq('id', sessionId)
    .single()

  if (!session) return { status: 'no-session' }

  const ct = Array.isArray(session.class_types) ? session.class_types[0] : session.class_types
  const sessionName = ct?.name ?? 'Training'

  const { error } = await supabase
    .from('attendances')
    .insert({ profile_id: userId, session_id: sessionId, checked_in_by: userId })

  if (error?.code === '23505') return { status: 'already', sessionName, startsAt: session.starts_at }
  if (error) return { status: 'invalid' }

  return { status: 'success', sessionName, startsAt: session.starts_at }
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString('de-AT', { hour: '2-digit', minute: '2-digit' })
}

export default async function ScanPage({ searchParams }: Props) {
  const { t } = await searchParams

  if (!t) redirect('/dashboard')

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/scan?t=${t}`)}`)
  }

  const result = await processToken(t, user.id)

  const UI: Record<Status, { icon: React.ReactNode; title: string; sub: string; color: string }> = {
    success: {
      icon: <CheckCircle size={64} className="text-green-500" />,
      title: 'Eingecheckt!',
      sub: result.sessionName
        ? `${result.sessionName}${result.startsAt ? ' · ' + formatTime(result.startsAt) : ''}`
        : 'Anwesenheit bestätigt.',
      color: 'text-green-600',
    },
    already: {
      icon: <CheckCircle size={64} className="text-primary" />,
      title: 'Bereits eingecheckt',
      sub: result.sessionName ?? 'Du bist schon für diese Session eingetragen.',
      color: 'text-primary',
    },
    expired: {
      icon: <Clock size={64} className="text-amber-500" />,
      title: 'QR-Code abgelaufen',
      sub: 'Bitte lass dir vom Trainer einen neuen Code zeigen.',
      color: 'text-amber-600',
    },
    invalid: {
      icon: <AlertCircle size={64} className="text-destructive" />,
      title: 'Ungültiger Code',
      sub: 'Dieser QR-Code ist nicht gültig.',
      color: 'text-destructive',
    },
    'no-session': {
      icon: <AlertCircle size={64} className="text-destructive" />,
      title: 'Session nicht gefunden',
      sub: 'Diese Trainingseinheit existiert nicht oder wurde gelöscht.',
      color: 'text-destructive',
    },
  }

  const ui = UI[result.status]

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-6 text-center">
      {ui.icon}
      <div>
        <h1 className={`text-2xl font-black uppercase tracking-wide ${ui.color}`}>
          {ui.title}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{ui.sub}</p>
      </div>
      <a
        href="/dashboard"
        className="mt-4 text-xs font-bold uppercase tracking-widest text-muted-foreground underline underline-offset-4 hover:text-foreground"
      >
        Zum Dashboard
      </a>
    </div>
  )
}
