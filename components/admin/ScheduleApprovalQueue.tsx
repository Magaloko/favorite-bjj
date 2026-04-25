'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { approveSession, rejectSession } from '@/app/actions/schedule-approval'
import { format } from 'date-fns'
import { de } from 'date-fns/locale'

export interface PendingSession {
  id: string
  starts_at: string
  ends_at: string
  class_type_name: string | null
  coach_name: string | null
}

interface Props {
  sessions: PendingSession[]
}

export function ScheduleApprovalQueue({ sessions }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  if (sessions.length === 0) {
    return (
      <div className="mb-8 border border-border bg-card p-4 text-sm text-muted-foreground">
        Keine ausstehenden Genehmigungen.
      </div>
    )
  }

  function act(id: string, action: 'approve' | 'reject') {
    setError(null)
    startTransition(async () => {
      const result = action === 'approve'
        ? await approveSession(id)
        : await rejectSession(id)
      if (result.error) { setError(result.error); return }
      router.refresh()
    })
  }

  return (
    <div className="mb-8">
      <p className="mb-3 text-xs font-bold uppercase tracking-widest text-muted-foreground">
        Ausstehende Genehmigungen ({sessions.length})
      </p>
      {error && <p className="mb-2 text-xs text-destructive">{error}</p>}
      <ul className="divide-y divide-border border border-border bg-card">
        {sessions.map(s => {
          const dt = new Date(s.starts_at)
          const label = format(dt, "EEE dd.MM. HH:mm", { locale: de })
          return (
            <li key={s.id} className="flex items-center justify-between px-4 py-3">
              <div>
                <p className="text-sm font-bold text-foreground">
                  {s.class_type_name ?? 'Unbekannt'}
                  <span className="ml-2 text-xs font-normal text-muted-foreground">{label}</span>
                </p>
                {s.coach_name && (
                  <p className="text-xs text-muted-foreground">Coach: {s.coach_name}</p>
                )}
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => act(s.id, 'approve')}
                  disabled={isPending}
                  className="bg-primary px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-primary-foreground disabled:opacity-50"
                >
                  Genehmigen
                </button>
                <button
                  onClick={() => act(s.id, 'reject')}
                  disabled={isPending}
                  className="border border-destructive px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-destructive disabled:opacity-50"
                >
                  Ablehnen
                </button>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
