'use client'

import { useState, useTransition } from 'react'
import { CheckCircle, Star, RotateCcw } from 'lucide-react'
import { saveTimerFeedback } from '@/app/actions/timer'
import type { TimerConfig } from './TimerConfig'

interface Props {
  config: TimerConfig
  completedRounds: number
  durationS: number
  sessionId?: string
  onReset: () => void
}

function fmtDuration(s: number) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  if (m === 0) return `${sec}s`
  if (sec === 0) return `${m} min`
  return `${m}:${sec.toString().padStart(2, '0')} min`
}

export function TimerSummary({ config, completedRounds, durationS, sessionId, onReset }: Props) {
  const [rating, setRating] = useState(0)
  const [note, setNote] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [hovered, setHovered] = useState(0)

  const completed = completedRounds >= config.rounds
  const workDoneS = completedRounds * config.roundDurationS

  function handleSubmitFeedback() {
    if (!sessionId || rating === 0) return
    startTransition(async () => {
      await saveTimerFeedback(sessionId, rating, note)
      setSubmitted(true)
    })
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-6 py-12">
      <div className="w-full max-w-md space-y-8">
        {/* Header */}
        <div className="text-center">
          <CheckCircle
            size={56}
            className={completed ? 'mx-auto text-primary' : 'mx-auto text-amber-500'}
          />
          <h1 className="mt-4 text-2xl font-black uppercase tracking-widest text-white">
            {completed ? 'Session abgeschlossen!' : 'Session beendet'}
          </h1>
          {config.exerciseName && (
            <p className="mt-1 text-sm font-semibold uppercase tracking-widest text-zinc-500">
              {config.exerciseName}
            </p>
          )}
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="border border-zinc-800 bg-zinc-900 p-4 text-center">
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Runden</p>
            <p className="mt-1 text-3xl font-black text-white">
              {completedRounds}
              <span className="text-base text-zinc-600">/{config.rounds}</span>
            </p>
          </div>
          <div className="border border-zinc-800 bg-zinc-900 p-4 text-center">
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Arbeitszeit</p>
            <p className="mt-1 text-2xl font-black text-white">{fmtDuration(workDoneS)}</p>
          </div>
          <div className="border border-zinc-800 bg-zinc-900 p-4 text-center">
            <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">Gesamt</p>
            <p className="mt-1 text-2xl font-black text-white">{fmtDuration(durationS)}</p>
          </div>
        </div>

        {/* Round breakdown */}
        <div>
          <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500">
            Rundendetails
          </p>
          <div className="space-y-1">
            {Array.from({ length: config.rounds }).map((_, i) => {
              const done = i < completedRounds
              return (
                <div
                  key={i}
                  className={`flex items-center justify-between border px-3 py-2 text-xs ${
                    done
                      ? 'border-primary/20 bg-primary/5 text-white'
                      : 'border-zinc-800 text-zinc-600'
                  }`}
                >
                  <span className="font-bold">Runde {i + 1}</span>
                  <span>
                    {done
                      ? `${fmtDuration(config.roundDurationS)} ✓`
                      : '—'}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Feedback */}
        {sessionId && !submitted && (
          <div className="border border-zinc-800 bg-zinc-900 p-4">
            <p className="mb-3 text-[10px] font-bold uppercase tracking-widest text-zinc-400">
              Feedback (optional)
            </p>
            <div className="mb-3 flex justify-center gap-2">
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  onClick={() => setRating(n)}
                  onMouseEnter={() => setHovered(n)}
                  onMouseLeave={() => setHovered(0)}
                  className="transition-transform hover:scale-110"
                >
                  <Star
                    size={28}
                    className={
                      n <= (hovered || rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-zinc-700'
                    }
                  />
                </button>
              ))}
            </div>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Notizen zur Session… (optional)"
              rows={2}
              className="w-full resize-none border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-primary focus:outline-none"
            />
            <button
              onClick={handleSubmitFeedback}
              disabled={rating === 0 || isPending}
              className="mt-2 w-full border border-zinc-700 py-2 text-xs font-bold uppercase tracking-widest text-zinc-400 transition-colors hover:border-primary hover:text-primary disabled:opacity-30"
            >
              {isPending ? 'Speichern…' : 'Feedback speichern'}
            </button>
          </div>
        )}

        {submitted && (
          <p className="text-center text-xs font-semibold uppercase tracking-widest text-primary">
            Feedback gespeichert ✓
          </p>
        )}

        {/* Reset */}
        <button
          onClick={onReset}
          className="flex w-full items-center justify-center gap-2 bg-primary px-6 py-4 text-sm font-black uppercase tracking-widest text-primary-foreground transition-opacity hover:opacity-90"
        >
          <RotateCcw size={16} />
          Neuer Timer
        </button>
      </div>
    </div>
  )
}
