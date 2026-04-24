'use client'

import { Zap } from 'lucide-react'
import { Slider } from '@/components/ui/slider'
import { useSliderWithInput } from '@/components/hooks/use-slider-with-input'

export interface TimerConfig {
  rounds: number
  roundDurationS: number
  restDurationS: number
  exerciseName: string
}

interface Preset {
  label: string
  sub: string
  rounds: number
  roundDurationS: number
  restDurationS: number
}

const PRESETS: Preset[] = [
  { label: 'Drilling',   sub: '5 × 3min',  rounds: 5,  roundDurationS: 180, restDurationS: 60  },
  { label: 'Sparring',   sub: '6 × 5min',  rounds: 6,  roundDurationS: 300, restDurationS: 60  },
  { label: 'No-Gi',      sub: '3 × 7min',  rounds: 3,  roundDurationS: 420, restDurationS: 90  },
  { label: 'HIIT',       sub: '8 × 30s',   rounds: 8,  roundDurationS: 30,  restDurationS: 30  },
]

function fmtS(s: number) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return m > 0 ? `${m}:${sec.toString().padStart(2, '0')}` : `${sec}s`
}

interface SliderRowProps {
  label: string
  value: number[]
  min: number
  max: number
  step?: number
  display: string
  inputVal: string
  onChange: (v: number[]) => void
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>, i: number) => void
  onBlur: (v: string, i: number) => void
}

function SliderRow({ label, value, min, max, step = 1, display, inputVal, onChange, onInputChange, onBlur }: SliderRowProps) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#6b6b68' }}>
          {label}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 22, fontWeight: 700, color: '#f5f5f0', letterSpacing: '-0.03em' }}>
            {display}
          </span>
          <input
            type="text"
            inputMode="numeric"
            value={inputVal}
            onChange={e => onInputChange(e, 0)}
            onBlur={() => onBlur(inputVal, 0)}
            onKeyDown={e => { if (e.key === 'Enter') onBlur(inputVal, 0) }}
            style={{
              width: 44,
              border: '1px solid rgba(245,245,240,0.15)',
              background: 'rgba(245,245,240,0.04)',
              color: '#f5f5f0',
              padding: '4px 8px',
              fontFamily: 'var(--f-mono)',
              fontSize: 11,
              outline: 'none',
              textAlign: 'center',
            }}
          />
        </div>
      </div>
      <Slider
        value={value}
        onValueChange={onChange}
        min={min}
        max={max}
        step={step}
      />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
        <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: '#3d3d3a' }}>{fmtS(min)}</span>
        <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: '#3d3d3a' }}>{fmtS(max)}</span>
      </div>
    </div>
  )
}

interface Props {
  onStart: (config: TimerConfig) => void
}

export function TimerConfigPanel({ onStart }: Props) {
  const rounds = useSliderWithInput({ minValue: 1, maxValue: 20, initialValue: [5] })
  const roundDur = useSliderWithInput({ minValue: 5, maxValue: 600, initialValue: [180] })
  const restDur = useSliderWithInput({ minValue: 0, maxValue: 300, initialValue: [60] })

  function applyPreset(p: Preset) {
    rounds.setValue([p.rounds])
    roundDur.setValue([p.roundDurationS])
    restDur.setValue([p.restDurationS])
  }

  const r = rounds.sliderValue[0]
  const rd = roundDur.sliderValue[0]
  const rs = restDur.sliderValue[0]
  const totalS = r * rd + Math.max(0, r - 1) * rs

  function handleStart() {
    if (rd < 5) return
    onStart({ rounds: r, roundDurationS: rd, restDurationS: rs, exerciseName: '' })
  }

  return (
    <div
      className="tatami-dark"
      style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px' }}
    >
      <div style={{ width: '100%', maxWidth: 520 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 12 }}>
            <span style={{ width: 18, height: 2, background: '#dc2626' }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#9a9a96', fontWeight: 600 }}>
              Trainingstimer · Setup
            </span>
          </div>
          <h1 style={{
            fontFamily: 'var(--f-display)',
            fontSize: 56,
            fontWeight: 900,
            color: '#f5f5f0',
            textTransform: 'uppercase',
            letterSpacing: '-0.02em',
            lineHeight: 0.9,
          }}>
            BJJ Timer
          </h1>
        </div>

        {/* Presets — clicking fills the sliders */}
        <div style={{ marginBottom: 36 }}>
          <div style={{ fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase', letterSpacing: '0.14em', color: '#6b6b68', marginBottom: 10 }}>
            Schnellstart
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            {PRESETS.map(p => {
              const active = r === p.rounds && rd === p.roundDurationS && rs === p.restDurationS
              return (
                <button
                  key={p.label}
                  onClick={() => applyPreset(p)}
                  style={{
                    border: `1px solid ${active ? '#dc2626' : 'rgba(245,245,240,0.15)'}`,
                    background: active ? 'rgba(220,38,38,0.12)' : 'transparent',
                    color: active ? '#dc2626' : '#9a9a96',
                    padding: '10px 8px',
                    fontFamily: 'var(--f-mono)',
                    cursor: 'pointer',
                    textAlign: 'center',
                    transition: 'all 0.15s',
                  }}
                >
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 2 }}>{p.label}</div>
                  <div style={{ fontSize: 9, opacity: 0.7 }}>{p.sub}</div>
                </button>
              )
            })}
          </div>
        </div>

        {/* Sliders — combined config */}
        <div style={{ borderTop: '1px solid rgba(245,245,240,0.06)', paddingTop: 28, marginBottom: 8 }}>
          <SliderRow
            label="Runden"
            value={rounds.sliderValue}
            min={1} max={20}
            display={String(r)}
            inputVal={rounds.inputValues[0]}
            onChange={rounds.handleSliderChange}
            onInputChange={rounds.handleInputChange}
            onBlur={rounds.validateAndUpdateValue}
          />
          <SliderRow
            label="Rundendauer"
            value={roundDur.sliderValue}
            min={5} max={600} step={5}
            display={fmtS(rd)}
            inputVal={roundDur.inputValues[0]}
            onChange={roundDur.handleSliderChange}
            onInputChange={roundDur.handleInputChange}
            onBlur={roundDur.validateAndUpdateValue}
          />
          <SliderRow
            label="Pause"
            value={restDur.sliderValue}
            min={0} max={300} step={5}
            display={rs === 0 ? 'Keine' : fmtS(rs)}
            inputVal={restDur.inputValues[0]}
            onChange={restDur.handleSliderChange}
            onInputChange={restDur.handleInputChange}
            onBlur={restDur.validateAndUpdateValue}
          />
        </div>

        {/* Summary */}
        <div style={{ textAlign: 'center', marginBottom: 20, fontFamily: 'var(--f-mono)', fontSize: 11, color: '#6b6b68' }}>
          {r} × {fmtS(rd)}
          {rs > 0 ? ` + ${fmtS(rs)} Pause` : ''}
          {' · '}Gesamt ca.{' '}
          <span style={{ color: '#f5f5f0', fontWeight: 700 }}>{fmtS(totalS)}</span>
        </div>

        <button
          onClick={handleStart}
          disabled={rd < 5}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            width: '100%',
            background: '#dc2626',
            color: '#f5f5f0',
            border: 'none',
            padding: '20px 24px',
            fontFamily: 'var(--f-mono)',
            fontSize: 13,
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.18em',
            cursor: rd < 5 ? 'not-allowed' : 'pointer',
            opacity: rd < 5 ? 0.4 : 1,
          }}
        >
          <Zap size={16} />
          Timer starten
        </button>
      </div>
    </div>
  )
}
