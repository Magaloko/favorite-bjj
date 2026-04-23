'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { TimerConfigPanel, type TimerConfig } from './TimerConfig'
import { TimerDisplay } from './TimerDisplay'
import { TimerSummary } from './TimerSummary'
import { saveTimerSession } from '@/app/actions/timer'

type Phase = 'config' | 'running' | 'summary'
type RoundPhase = 'work' | 'rest'

interface RunState {
  currentRound: number     // 1-based
  roundPhase: RoundPhase
  timeLeft: number         // seconds
  completedRounds: number
  paused: boolean
}

// Boxing bell: multiple harmonics for realistic bell tone, long decay
function ringBells(count: number, gapMs = 420) {
  try {
    const ctx = new AudioContext()
    const bellDuration = 1.5
    const totalDuration = bellDuration + (count - 1) * (gapMs / 1000) + 0.3

    for (let i = 0; i < count; i++) {
      const t0 = ctx.currentTime + i * (gapMs / 1000)
      // Bell harmonics: fundamental + overtones
      ;([[800, 0.85], [1600, 0.45], [2240, 0.25], [3200, 0.12]] as [number, number][]).forEach(([freq, amp]) => {
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.type = 'sine'
        osc.frequency.value = freq
        gain.gain.setValueAtTime(amp, t0)
        gain.gain.exponentialRampToValueAtTime(0.001, t0 + bellDuration)
        osc.start(t0)
        osc.stop(t0 + bellDuration)
      })
    }

    setTimeout(() => ctx.close(), totalDuration * 1000)
  } catch {
    // AudioContext not available (SSR guard)
  }
}

function playRoundStart() { ringBells(3, 420) }   // ding ding ding — start
function playRoundEnd()   { ringBells(1) }          // ding — round over
function playRestEnd()    { ringBells(3, 420) }     // ding ding ding — next round
function playFinish()     { ringBells(5, 350) }     // ding×5 — all rounds done

export function GymTimer() {
  const [phase, setPhase] = useState<Phase>('config')
  const [config, setConfig] = useState<TimerConfig | null>(null)
  const [run, setRun] = useState<RunState | null>(null)
  const [sessionId, setSessionId] = useState<string | undefined>()
  const [startedAt, setStartedAt] = useState<string>('')
  const [durationS, setDurationS] = useState(0)

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  // Track expected tick time for drift correction
  const nextTickRef = useRef<number>(0)

  const stopInterval = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  // Advance timer by one second, handling phase transitions
  const tick = useCallback(() => {
    setRun(prev => {
      if (!prev || prev.paused || !config) return prev

      const timeLeft = prev.timeLeft - 1

      if (timeLeft > 0) {
        return { ...prev, timeLeft }
      }

      // Phase ended
      if (prev.roundPhase === 'work') {
        const completedRounds = prev.completedRounds + 1

        if (completedRounds >= config.rounds) {
          // All rounds done — handled in effect below
          return { ...prev, timeLeft: 0, completedRounds, roundPhase: 'work' }
        }

        if (config.restDurationS > 0) {
          playRoundEnd()
          return {
            ...prev,
            timeLeft: config.restDurationS,
            roundPhase: 'rest',
            completedRounds,
          }
        } else {
          // No rest — go straight to next round
          playRoundEnd()
          return {
            ...prev,
            timeLeft: config.roundDurationS,
            currentRound: prev.currentRound + 1,
            completedRounds,
          }
        }
      } else {
        // Rest ended → next work round
        playRestEnd()
        return {
          ...prev,
          timeLeft: config.roundDurationS,
          roundPhase: 'work',
          currentRound: prev.currentRound + 1,
        }
      }
    })
  }, [config])

  // Drift-corrected interval
  useEffect(() => {
    if (phase !== 'running' || !run || run.paused) {
      stopInterval()
      return
    }

    if (intervalRef.current) return // already running

    nextTickRef.current = Date.now() + 1000
    intervalRef.current = setInterval(() => {
      const now = Date.now()
      const drift = now - nextTickRef.current
      nextTickRef.current = now + 1000 - Math.min(drift, 500)
      tick()
    }, 1000)

    return stopInterval
  }, [phase, run?.paused, tick, stopInterval])

  // Detect when last round work phase ends
  useEffect(() => {
    if (!run || !config || phase !== 'running') return
    if (run.completedRounds >= config.rounds && run.roundPhase === 'work' && run.timeLeft === 0) {
      stopInterval()
      playFinish()
      const endedAt = new Date().toISOString()
      const elapsed = Math.round((Date.now() - new Date(startedAt).getTime()) / 1000)
      setDurationS(elapsed)
      saveTimerSession({
        exerciseName: config.exerciseName || undefined,
        roundCount: config.rounds,
        roundDurationS: config.roundDurationS,
        restDurationS: config.restDurationS,
        completedRounds: run.completedRounds,
        startedAt,
        endedAt,
      }).then(r => setSessionId(r.id))
      setPhase('summary')
    }
  }, [run, config, phase, startedAt, stopInterval])

  function handleStart(cfg: TimerConfig) {
    const now = new Date().toISOString()
    setConfig(cfg)
    setStartedAt(now)
    setSessionId(undefined)
    setRun({
      currentRound: 1,
      roundPhase: 'work',
      timeLeft: cfg.roundDurationS,
      completedRounds: 0,
      paused: false,
    })
    setPhase('running')
    playRoundStart()
  }

  function handleTogglePause() {
    setRun(prev => prev ? { ...prev, paused: !prev.paused } : prev)
  }

  function handleSkip() {
    if (!run || !config) return
    setRun(prev => {
      if (!prev) return prev
      if (prev.roundPhase === 'work') {
        const completedRounds = prev.completedRounds + 1
        if (completedRounds >= config.rounds) return { ...prev, timeLeft: 0, completedRounds }
        if (config.restDurationS > 0) return { ...prev, timeLeft: config.restDurationS, roundPhase: 'rest', completedRounds }
        return { ...prev, timeLeft: config.roundDurationS, currentRound: prev.currentRound + 1, completedRounds }
      } else {
        return { ...prev, timeLeft: config.roundDurationS, roundPhase: 'work', currentRound: prev.currentRound + 1 }
      }
    })
  }

  async function handleStop() {
    stopInterval()
    if (!config || !run) { setPhase('config'); return }
    const endedAt = new Date().toISOString()
    const elapsed = Math.round((Date.now() - new Date(startedAt).getTime()) / 1000)
    setDurationS(elapsed)
    const result = await saveTimerSession({
      exerciseName: config.exerciseName || undefined,
      roundCount: config.rounds,
      roundDurationS: config.roundDurationS,
      restDurationS: config.restDurationS,
      completedRounds: run.completedRounds,
      startedAt,
      endedAt,
    })
    setSessionId(result.id)
    setPhase('summary')
  }

  function handleReset() {
    stopInterval()
    setPhase('config')
    setRun(null)
    setConfig(null)
    setSessionId(undefined)
  }

  if (phase === 'config') {
    return <TimerConfigPanel onStart={handleStart} />
  }

  if (phase === 'running' && run && config) {
    return (
      <TimerDisplay
        phase={run.roundPhase}
        timeLeft={run.timeLeft}
        currentRound={run.currentRound}
        totalRounds={config.rounds}
        completedRounds={run.completedRounds}
        exerciseName={config.exerciseName || undefined}
        paused={run.paused}
        onTogglePause={handleTogglePause}
        onSkip={handleSkip}
        onStop={handleStop}
      />
    )
  }

  if (phase === 'summary' && config && run) {
    return (
      <TimerSummary
        config={config}
        completedRounds={run.completedRounds}
        durationS={durationS}
        sessionId={sessionId}
        onReset={handleReset}
      />
    )
  }

  return null
}
