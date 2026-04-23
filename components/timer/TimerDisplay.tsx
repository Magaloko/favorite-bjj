'use client'

import { Square, SkipForward } from 'lucide-react'

interface Props {
  phase: 'work' | 'rest'
  timeLeft: number
  currentRound: number
  totalRounds: number
  completedRounds: number
  exerciseName?: string
  paused: boolean
  onTogglePause: () => void
  onSkip: () => void
  onStop: () => void
}

function pad(n: number) {
  return n.toString().padStart(2, '0')
}

function formatTime(s: number) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${pad(m)}:${pad(sec)}`
}

export function TimerDisplay({
  phase,
  timeLeft,
  currentRound,
  totalRounds,
  completedRounds,
  exerciseName,
  paused,
  onTogglePause,
  onSkip,
  onStop,
}: Props) {
  const isWork = phase === 'work'

  return (
    <div
      className={`flex min-h-screen flex-col items-center justify-center px-6 transition-colors duration-500 ${
        isWork
          ? 'bg-zinc-950'
          : 'bg-zinc-900'
      }`}
    >
      {/* Phase label */}
      <p
        className={`mb-2 text-xs font-black uppercase tracking-[0.4em] ${
          isWork ? 'text-primary' : 'text-blue-400'
        }`}
      >
        {isWork ? 'Runde' : 'Pause'}
      </p>

      {/* Exercise name */}
      {exerciseName && (
        <p className="mb-6 text-sm font-semibold uppercase tracking-widest text-zinc-500">
          {exerciseName}
        </p>
      )}

      {/* Big countdown */}
      <div
        className={`font-black tabular-nums leading-none ${
          isWork ? 'text-white' : 'text-blue-300'
        }`}
        style={{ fontSize: 'clamp(5rem, 22vw, 14rem)' }}
      >
        {formatTime(timeLeft)}
      </div>

      {/* Round indicator */}
      <div className="mt-8 flex items-center gap-1.5">
        {Array.from({ length: totalRounds }).map((_, i) => (
          <div
            key={i}
            className={`h-2 w-2 rounded-full transition-colors ${
              i < completedRounds
                ? 'bg-primary'
                : i === completedRounds && isWork
                  ? 'bg-white'
                  : 'bg-zinc-700'
            }`}
          />
        ))}
      </div>
      <p className="mt-2 text-sm font-semibold text-zinc-500">
        {currentRound} / {totalRounds}
      </p>

      {/* Controls */}
      <div className="mt-12 flex items-center gap-4">
        <button
          onClick={onStop}
          className="flex items-center gap-1.5 border border-zinc-700 px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-zinc-400 transition-colors hover:border-red-500 hover:text-red-400"
        >
          <Square size={12} />
          Stop
        </button>

        <button
          onClick={onTogglePause}
          className={`px-8 py-3 text-sm font-black uppercase tracking-widest transition-colors ${
            paused
              ? 'bg-primary text-primary-foreground hover:opacity-90'
              : 'border border-zinc-600 text-zinc-300 hover:border-zinc-400'
          }`}
        >
          {paused ? 'Weiter' : 'Pause'}
        </button>

        <button
          onClick={onSkip}
          className="flex items-center gap-1.5 border border-zinc-700 px-4 py-2.5 text-xs font-bold uppercase tracking-widest text-zinc-400 transition-colors hover:border-zinc-400 hover:text-zinc-200"
        >
          <SkipForward size={12} />
          Skip
        </button>
      </div>

      {paused && (
        <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-zinc-600">
          — Pausiert —
        </p>
      )}
    </div>
  )
}
