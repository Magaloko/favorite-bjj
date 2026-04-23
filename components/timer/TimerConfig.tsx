'use client'

import { useState } from 'react'
import { Timer, Zap } from 'lucide-react'

export interface TimerConfig {
  rounds: number
  roundDurationS: number
  restDurationS: number
  exerciseName: string
}

interface Preset {
  label: string
  rounds: number
  roundDurationS: number
  restDurationS: number
}

const PRESETS: Preset[] = [
  { label: 'Drilling 5×3', rounds: 5, roundDurationS: 180, restDurationS: 60 },
  { label: 'Sparring 6×5', rounds: 6, roundDurationS: 300, restDurationS: 60 },
  { label: 'No-Gi 3×7', rounds: 3, roundDurationS: 420, restDurationS: 90 },
  { label: 'HIIT 8×30s', rounds: 8, roundDurationS: 30, restDurationS: 30 },
]

function fmtSec(s: number): string {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return m > 0 ? `${m}:${sec.toString().padStart(2, '0')}` : `${sec}s`
}

interface Props {
  onStart: (config: TimerConfig) => void
}

export function TimerConfigPanel({ onStart }: Props) {
  const [rounds, setRounds] = useState(5)
  const [roundMin, setRoundMin] = useState(3)
  const [roundSec, setRoundSec] = useState(0)
  const [restMin, setRestMin] = useState(1)
  const [restSec, setRestSec] = useState(0)
  const [exerciseName, setExerciseName] = useState('')

  function applyPreset(p: Preset) {
    setRounds(p.rounds)
    setRoundMin(Math.floor(p.roundDurationS / 60))
    setRoundSec(p.roundDurationS % 60)
    setRestMin(Math.floor(p.restDurationS / 60))
    setRestSec(p.restDurationS % 60)
  }

  function handleStart() {
    const roundDurationS = roundMin * 60 + roundSec
    const restDurationS = restMin * 60 + restSec
    if (roundDurationS < 5) return
    onStart({ rounds, roundDurationS, restDurationS, exerciseName })
  }

  const totalS = rounds * (roundMin * 60 + roundSec) + Math.max(0, rounds - 1) * (restMin * 60 + restSec)

  return (
    <div className="mx-auto w-full max-w-lg space-y-8 px-4 py-8">
      <div className="text-center">
        <div className="mb-2 flex items-center justify-center gap-2">
          <Timer size={28} className="text-primary" />
          <h1 className="text-3xl font-black uppercase tracking-widest text-foreground">BJJ Timer</h1>
        </div>
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Trainingstimer für das Gym
        </p>
      </div>

      {/* Presets */}
      <div>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Voreinstellungen</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {PRESETS.map(p => (
            <button
              key={p.label}
              onClick={() => applyPreset(p)}
              className="border border-border bg-card px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-foreground transition-colors hover:border-primary hover:text-primary"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Rounds */}
      <div>
        <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Runden
        </label>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setRounds(r => Math.max(1, r - 1))}
            className="flex h-10 w-10 items-center justify-center border border-border text-xl font-bold hover:border-primary"
          >
            −
          </button>
          <span className="w-12 text-center text-3xl font-black text-foreground">{rounds}</span>
          <button
            onClick={() => setRounds(r => Math.min(30, r + 1))}
            className="flex h-10 w-10 items-center justify-center border border-border text-xl font-bold hover:border-primary"
          >
            +
          </button>
        </div>
      </div>

      {/* Round duration */}
      <div>
        <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Rundendauer
        </label>
        <div className="flex items-center gap-2">
          <div className="flex flex-col items-center gap-1">
            <button onClick={() => setRoundMin(m => Math.min(59, m + 1))} className="h-7 w-10 border border-border text-xs font-bold hover:border-primary">▲</button>
            <span className="w-10 text-center text-2xl font-black text-foreground">{roundMin.toString().padStart(2, '0')}</span>
            <button onClick={() => setRoundMin(m => Math.max(0, m - 1))} className="h-7 w-10 border border-border text-xs font-bold hover:border-primary">▼</button>
            <span className="text-[9px] text-muted-foreground">MIN</span>
          </div>
          <span className="text-2xl font-black text-muted-foreground">:</span>
          <div className="flex flex-col items-center gap-1">
            <button onClick={() => setRoundSec(s => Math.min(59, s + 5))} className="h-7 w-10 border border-border text-xs font-bold hover:border-primary">▲</button>
            <span className="w-10 text-center text-2xl font-black text-foreground">{roundSec.toString().padStart(2, '0')}</span>
            <button onClick={() => setRoundSec(s => Math.max(0, s - 5))} className="h-7 w-10 border border-border text-xs font-bold hover:border-primary">▼</button>
            <span className="text-[9px] text-muted-foreground">SEK</span>
          </div>
        </div>
      </div>

      {/* Rest duration */}
      <div>
        <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Pause zwischen Runden
        </label>
        <div className="flex items-center gap-2">
          <div className="flex flex-col items-center gap-1">
            <button onClick={() => setRestMin(m => Math.min(10, m + 1))} className="h-7 w-10 border border-border text-xs font-bold hover:border-primary">▲</button>
            <span className="w-10 text-center text-2xl font-black text-foreground">{restMin.toString().padStart(2, '0')}</span>
            <button onClick={() => setRestMin(m => Math.max(0, m - 1))} className="h-7 w-10 border border-border text-xs font-bold hover:border-primary">▼</button>
            <span className="text-[9px] text-muted-foreground">MIN</span>
          </div>
          <span className="text-2xl font-black text-muted-foreground">:</span>
          <div className="flex flex-col items-center gap-1">
            <button onClick={() => setRestSec(s => Math.min(59, s + 5))} className="h-7 w-10 border border-border text-xs font-bold hover:border-primary">▲</button>
            <span className="w-10 text-center text-2xl font-black text-foreground">{restSec.toString().padStart(2, '0')}</span>
            <button onClick={() => setRestSec(s => Math.max(0, s - 5))} className="h-7 w-10 border border-border text-xs font-bold hover:border-primary">▼</button>
            <span className="text-[9px] text-muted-foreground">SEK</span>
          </div>
        </div>
      </div>

      {/* Exercise name (optional) */}
      <div>
        <label className="mb-2 block text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          Übung (optional)
        </label>
        <input
          type="text"
          value={exerciseName}
          onChange={e => setExerciseName(e.target.value)}
          placeholder="z. B. Armbar-Drilling, Sparring…"
          className="w-full border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none"
        />
      </div>

      {/* Summary + Start */}
      <div className="space-y-3">
        <p className="text-center text-xs text-muted-foreground">
          {rounds} × {fmtSec(roundMin * 60 + roundSec)} Runde
          {restMin * 60 + restSec > 0 ? ` + ${fmtSec(restMin * 60 + restSec)} Pause` : ''}
          {' · '}Gesamt ca. <strong>{fmtSec(totalS)}</strong>
        </p>
        <button
          onClick={handleStart}
          disabled={(roundMin * 60 + roundSec) < 5}
          className="flex w-full items-center justify-center gap-2 bg-primary px-6 py-4 text-sm font-black uppercase tracking-widest text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          <Zap size={16} />
          Timer starten
        </button>
      </div>
    </div>
  )
}
