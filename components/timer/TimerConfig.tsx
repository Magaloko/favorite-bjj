'use client'

import { useState, useEffect } from 'react'
import { Zap, Dumbbell, Shield, Flame, Activity, Target, Layers, Users, Swords } from 'lucide-react'
import { Slider } from '@/components/ui/slider'
import { useSliderWithInput } from '@/components/hooks/use-slider-with-input'

export interface TimerConfig {
  rounds: number
  roundDurationS: number
  restDurationS: number
  exerciseName: string
}

// ── Sport + training unit definitions ─────────────────────────

interface TrainingUnit {
  label: string
  sub: string
  rounds: number
  roundDurationS: number
  restDurationS: number
}

interface Sport {
  id: string
  label: string
  Icon: React.ElementType
  units: TrainingUnit[]
}

const SPORTS: Sport[] = [
  {
    id: 'bjj', label: 'BJJ', Icon: Shield,
    units: [
      { label: 'Sparring',    sub: '6 × 5min',  rounds: 6,  roundDurationS: 300, restDurationS: 60  },
      { label: 'Drilling',    sub: '5 × 3min',  rounds: 5,  roundDurationS: 180, restDurationS: 60  },
      { label: 'Positional',  sub: '5 × 5min',  rounds: 5,  roundDurationS: 300, restDurationS: 60  },
      { label: 'No-Gi',       sub: '3 × 7min',  rounds: 3,  roundDurationS: 420, restDurationS: 90  },
    ],
  },
  {
    id: 'boxing', label: 'Boxing', Icon: Swords,
    units: [
      { label: 'Sparring',    sub: '12 × 3min', rounds: 12, roundDurationS: 180, restDurationS: 60  },
      { label: 'Shadow',      sub: '6 × 3min',  rounds: 6,  roundDurationS: 180, restDurationS: 60  },
      { label: 'Heavy Bag',   sub: '8 × 3min',  rounds: 8,  roundDurationS: 180, restDurationS: 60  },
      { label: 'Pad Work',    sub: '6 × 3min',  rounds: 6,  roundDurationS: 180, restDurationS: 60  },
    ],
  },
  {
    id: 'muaythai', label: 'Muay Thai', Icon: Flame,
    units: [
      { label: 'Sparring',    sub: '10 × 3min', rounds: 10, roundDurationS: 180, restDurationS: 60  },
      { label: 'Pad Work',    sub: '8 × 3min',  rounds: 8,  roundDurationS: 180, restDurationS: 60  },
      { label: 'Bag Work',    sub: '8 × 3min',  rounds: 8,  roundDurationS: 180, restDurationS: 60  },
      { label: 'Clinch',      sub: '5 × 3min',  rounds: 5,  roundDurationS: 180, restDurationS: 60  },
    ],
  },
  {
    id: 'wrestling', label: 'Wrestling', Icon: Users,
    units: [
      { label: 'Live',        sub: '5 × 5min',  rounds: 5,  roundDurationS: 300, restDurationS: 60  },
      { label: 'Drilling',    sub: '6 × 3min',  rounds: 6,  roundDurationS: 180, restDurationS: 60  },
      { label: 'Takedowns',   sub: '8 × 2min',  rounds: 8,  roundDurationS: 120, restDurationS: 30  },
      { label: 'Conditioning',sub: '10 × 1min', rounds: 10, roundDurationS: 60,  restDurationS: 30  },
    ],
  },
  {
    id: 'mma', label: 'MMA', Icon: Target,
    units: [
      { label: 'Sparring',    sub: '5 × 5min',  rounds: 5,  roundDurationS: 300, restDurationS: 60  },
      { label: 'Ground & Pound', sub: '6 × 5min', rounds: 6, roundDurationS: 300, restDurationS: 60 },
      { label: 'Striking',    sub: '8 × 3min',  rounds: 8,  roundDurationS: 180, restDurationS: 60  },
      { label: 'Drilling',    sub: '6 × 3min',  rounds: 6,  roundDurationS: 180, restDurationS: 60  },
    ],
  },
  {
    id: 'hiit', label: 'HIIT', Icon: Activity,
    units: [
      { label: 'Tabata',      sub: '8 × 20s',   rounds: 8,  roundDurationS: 20,  restDurationS: 10  },
      { label: 'AMRAP',       sub: '1 × 20min', rounds: 1,  roundDurationS: 1200, restDurationS: 0  },
      { label: 'EMOM',        sub: '20 × 1min', rounds: 20, roundDurationS: 60,  restDurationS: 0   },
      { label: 'Circuit',     sub: '5 × 5min',  rounds: 5,  roundDurationS: 300, restDurationS: 60  },
    ],
  },
  {
    id: 'fitness', label: 'Fitness', Icon: Dumbbell,
    units: [
      { label: 'Intervalle',  sub: '10 × 2min', rounds: 10, roundDurationS: 120, restDurationS: 60  },
      { label: 'Circuit',     sub: '5 × 4min',  rounds: 5,  roundDurationS: 240, restDurationS: 60  },
      { label: 'Cardio',      sub: '1 × 30min', rounds: 1,  roundDurationS: 1800, restDurationS: 0  },
      { label: 'Kraft',       sub: '5 × 3min',  rounds: 5,  roundDurationS: 180, restDurationS: 90  },
    ],
  },
  {
    id: 'custom', label: 'Eigene', Icon: Layers,
    units: [
      { label: 'Freie Runde', sub: 'eigene Einst.', rounds: 5, roundDurationS: 180, restDurationS: 60 },
    ],
  },
]

// ── Helpers ────────────────────────────────────────────────────

function fmtS(s: number) {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return m > 0 ? `${m}:${sec.toString().padStart(2, '0')}` : `${sec}s`
}

const monoLabel: React.CSSProperties = {
  fontFamily: 'var(--f-mono)', fontSize: 9, textTransform: 'uppercase',
  letterSpacing: '0.14em', color: '#6b6b68',
}
const ctrlBtn: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  width: 36, height: 36, border: '1px solid rgba(245,245,240,0.2)',
  background: 'transparent', color: '#f5f5f0',
  fontFamily: 'var(--f-mono)', fontSize: 14, fontWeight: 700, cursor: 'pointer',
}

// ── Slider row ─────────────────────────────────────────────────

interface SliderRowProps {
  label: string; value: number[]; min: number; max: number; step?: number
  display: string; inputVal: string
  onChange: (v: number[]) => void
  onInputChange: (e: React.ChangeEvent<HTMLInputElement>, i: number) => void
  onBlur: (v: string, i: number) => void
}

function SliderRow({ label, value, min, max, step = 1, display, inputVal, onChange, onInputChange, onBlur }: SliderRowProps) {
  return (
    <div style={{ marginBottom: 22 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10 }}>
        <span style={monoLabel}>{label}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 22, fontWeight: 700, color: '#f5f5f0', letterSpacing: '-0.03em' }}>{display}</span>
          <input
            type="text" inputMode="numeric" value={inputVal}
            onChange={e => onInputChange(e, 0)}
            onBlur={() => onBlur(inputVal, 0)}
            onKeyDown={e => { if (e.key === 'Enter') onBlur(inputVal, 0) }}
            style={{ width: 44, border: '1px solid rgba(245,245,240,0.15)', background: 'rgba(245,245,240,0.04)', color: '#f5f5f0', padding: '4px 8px', fontFamily: 'var(--f-mono)', fontSize: 11, outline: 'none', textAlign: 'center' }}
          />
        </div>
      </div>
      <Slider value={value} onValueChange={onChange} min={min} max={max} step={step} />
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
        <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: '#3d3d3a' }}>{fmtS(min)}</span>
        <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8, color: '#3d3d3a' }}>{fmtS(max)}</span>
      </div>
    </div>
  )
}

// ── Classic +/− controls ───────────────────────────────────────

interface ClassicProps {
  rounds: number; setRounds: (n: number) => void
  roundMin: number; setRoundMin: (n: number) => void
  roundSec: number; setRoundSec: (n: number) => void
  restMin: number;  setRestMin:  (n: number) => void
  restSec: number;  setRestSec:  (n: number) => void
}

function ClassicControls({ rounds, setRounds, roundMin, setRoundMin, roundSec, setRoundSec, restMin, setRestMin, restSec, setRestSec }: ClassicProps) {
  return (
    <>
      <div style={{ marginBottom: 28 }}>
        <div style={{ ...monoLabel, marginBottom: 12 }}>Runden</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button style={ctrlBtn} onClick={() => setRounds(Math.max(1, rounds - 1))}>−</button>
          <span style={{ fontFamily: 'var(--f-mono)', fontSize: 40, fontWeight: 700, color: '#f5f5f0', letterSpacing: '-0.04em', minWidth: 60, textAlign: 'center' }}>{rounds}</span>
          <button style={ctrlBtn} onClick={() => setRounds(Math.min(30, rounds + 1))}>+</button>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1px 1fr', gap: 0, marginBottom: 28 }}>
        <div style={{ paddingRight: 20 }}>
          <div style={{ ...monoLabel, marginBottom: 12 }}>Rundendauer</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <button style={ctrlBtn} onClick={() => setRoundMin(Math.min(59, roundMin + 1))}>▲</button>
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 32, fontWeight: 700, color: '#f5f5f0', letterSpacing: '-0.04em' }}>{roundMin.toString().padStart(2, '0')}</span>
              <button style={ctrlBtn} onClick={() => setRoundMin(Math.max(0, roundMin - 1))}>▼</button>
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#6b6b68' }}>MIN</span>
            </div>
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 32, fontWeight: 700, color: '#6b6b68' }}>:</span>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <button style={ctrlBtn} onClick={() => setRoundSec(Math.min(59, roundSec + 5))}>▲</button>
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 32, fontWeight: 700, color: '#f5f5f0', letterSpacing: '-0.04em' }}>{roundSec.toString().padStart(2, '0')}</span>
              <button style={ctrlBtn} onClick={() => setRoundSec(Math.max(0, roundSec - 5))}>▼</button>
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#6b6b68' }}>SEK</span>
            </div>
          </div>
        </div>
        <div style={{ background: 'rgba(245,245,240,0.08)' }} />
        <div style={{ paddingLeft: 20 }}>
          <div style={{ ...monoLabel, marginBottom: 12 }}>Pause</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <button style={ctrlBtn} onClick={() => setRestMin(Math.min(10, restMin + 1))}>▲</button>
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 32, fontWeight: 700, color: '#f5f5f0', letterSpacing: '-0.04em' }}>{restMin.toString().padStart(2, '0')}</span>
              <button style={ctrlBtn} onClick={() => setRestMin(Math.max(0, restMin - 1))}>▼</button>
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#6b6b68' }}>MIN</span>
            </div>
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 32, fontWeight: 700, color: '#6b6b68' }}>:</span>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <button style={ctrlBtn} onClick={() => setRestSec(Math.min(59, restSec + 5))}>▲</button>
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 32, fontWeight: 700, color: '#f5f5f0', letterSpacing: '-0.04em' }}>{restSec.toString().padStart(2, '0')}</span>
              <button style={ctrlBtn} onClick={() => setRestSec(Math.max(0, restSec - 5))}>▼</button>
              <span style={{ fontFamily: 'var(--f-mono)', fontSize: 8, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#6b6b68' }}>SEK</span>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

// ── Main panel ─────────────────────────────────────────────────

interface Props {
  onStart: (config: TimerConfig) => void
}

type ViewMode = 'slider' | 'classic'

export function TimerConfigPanel({ onStart }: Props) {
  const [sportId, setSportId] = useState<string>('bjj')
  const [unitLabel, setUnitLabel] = useState<string>('Sparring')
  const [view, setView] = useState<ViewMode>('slider')

  // Persist sport choice
  useEffect(() => {
    const saved = localStorage.getItem('timer:sport')
    if (saved && SPORTS.find(s => s.id === saved)) setSportId(saved)
  }, [])
  useEffect(() => { localStorage.setItem('timer:sport', sportId) }, [sportId])

  const sport = SPORTS.find(s => s.id === sportId) ?? SPORTS[0]
  const unit  = sport.units.find(u => u.label === unitLabel) ?? sport.units[0]

  // Slider state
  const slRounds   = useSliderWithInput({ minValue: 1,  maxValue: 30,  initialValue: [unit.rounds]       })
  const slRoundDur = useSliderWithInput({ minValue: 5,  maxValue: 1800, initialValue: [unit.roundDurationS] })
  const slRestDur  = useSliderWithInput({ minValue: 0,  maxValue: 300, initialValue: [unit.restDurationS]  })

  // Classic state
  const [clRounds,   setClRounds]   = useState(unit.rounds)
  const [clRoundMin, setClRoundMin] = useState(Math.floor(unit.roundDurationS / 60))
  const [clRoundSec, setClRoundSec] = useState(unit.roundDurationS % 60)
  const [clRestMin,  setClRestMin]  = useState(Math.floor(unit.restDurationS / 60))
  const [clRestSec,  setClRestSec]  = useState(unit.restDurationS % 60)

  function applyUnit(u: TrainingUnit) {
    setUnitLabel(u.label)
    slRounds.setValue([u.rounds])
    slRoundDur.setValue([u.roundDurationS])
    slRestDur.setValue([u.restDurationS])
    setClRounds(u.rounds)
    setClRoundMin(Math.floor(u.roundDurationS / 60))
    setClRoundSec(u.roundDurationS % 60)
    setClRestMin(Math.floor(u.restDurationS / 60))
    setClRestSec(u.restDurationS % 60)
  }

  function changeSport(id: string) {
    setSportId(id)
    const s = SPORTS.find(sp => sp.id === id)!
    applyUnit(s.units[0])
  }

  const r  = view === 'slider' ? slRounds.sliderValue[0]   : clRounds
  const rd = view === 'slider' ? slRoundDur.sliderValue[0] : clRoundMin * 60 + clRoundSec
  const rs = view === 'slider' ? slRestDur.sliderValue[0]  : clRestMin * 60 + clRestSec
  const totalS = r * rd + Math.max(0, r - 1) * rs

  function handleStart() {
    if (rd < 5) return
    onStart({ rounds: r, roundDurationS: rd, restDurationS: rs, exerciseName: `${sport.label} · ${unitLabel}` })
  }

  const activePreset = PRESETS.find(p => p.rounds === r && p.roundDurationS === rd && p.restDurationS === rs)

  return (
    <div className="tatami-dark" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '48px 24px' }}>
      <div style={{ width: '100%', maxWidth: 560 }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 10 }}>
            <span style={{ width: 18, height: 2, background: '#dc2626' }} />
            <span style={{ fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#9a9a96', fontWeight: 600 }}>
              Trainingstimer
            </span>
          </div>
          <h1 style={{ fontFamily: 'var(--f-display)', fontSize: 52, fontWeight: 900, color: '#f5f5f0', textTransform: 'uppercase', letterSpacing: '-0.02em', lineHeight: 0.9 }}>
            Sport<span style={{ color: '#dc2626' }}>timer.</span>
          </h1>
          {/* View toggle */}
          <div style={{ display: 'inline-flex', border: '1px solid rgba(245,245,240,0.12)' }}>
            {(['slider', 'classic'] as ViewMode[]).map(v => (
              <button
                key={v}
                onClick={() => setView(v)}
                style={{
                  padding: '7px 18px',
                  fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700,
                  textTransform: 'uppercase', letterSpacing: '0.14em',
                  background: view === v ? '#dc2626' : 'transparent',
                  color: view === v ? '#f5f5f0' : '#6b6b68',
                  border: 'none', cursor: 'pointer', transition: 'all 0.15s',
                }}
              >
                {v === 'slider' ? 'Slider' : 'Präzise'}
              </button>
            ))}
          </div>
        </div>

        {/* Sport selector */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ ...monoLabel, marginBottom: 10 }}>Sportart</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
            {SPORTS.map(s => {
              const active = s.id === sportId
              return (
                <button
                  key={s.id}
                  onClick={() => changeSport(s.id)}
                  style={{
                    border: `1px solid ${active ? '#dc2626' : 'rgba(245,245,240,0.12)'}`,
                    background: active ? 'rgba(220,38,38,0.12)' : 'transparent',
                    color: active ? '#dc2626' : '#6b6b68',
                    padding: '10px 6px 8px',
                    fontFamily: 'var(--f-mono)', cursor: 'pointer',
                    textAlign: 'center', transition: 'all 0.15s',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5,
                  }}
                >
                  <s.Icon size={16} strokeWidth={1.5} />
                  <span style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{s.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Training unit buttons */}
        <div style={{ marginBottom: 28 }}>
          <div style={{ ...monoLabel, marginBottom: 10 }}>Trainingseinheit</div>
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(${sport.units.length}, 1fr)`, gap: 6 }}>
            {sport.units.map(u => {
              const active = u.label === unitLabel
              return (
                <button
                  key={u.label}
                  onClick={() => applyUnit(u)}
                  style={{
                    border: `1px solid ${active ? '#dc2626' : 'rgba(245,245,240,0.12)'}`,
                    background: active ? 'rgba(220,38,38,0.12)' : 'transparent',
                    color: active ? '#f5f5f0' : '#9a9a96',
                    padding: '10px 8px', fontFamily: 'var(--f-mono)',
                    cursor: 'pointer', textAlign: 'center', transition: 'all 0.15s',
                  }}
                >
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 2, color: active ? '#dc2626' : '#9a9a96' }}>{u.label}</div>
                  <div style={{ fontSize: 9, opacity: 0.6 }}>{u.sub}</div>
                </button>
              )
            })}
          </div>
        </div>

        {/* View toggle + sliders/classic */}
        <div style={{ borderTop: '1px solid rgba(245,245,240,0.06)', paddingTop: 24, marginBottom: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 20 }}>
            <div style={{ display: 'inline-flex', border: '1px solid rgba(245,245,240,0.12)' }}>
              {(['slider', 'classic'] as ViewMode[]).map(v => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  style={{
                    padding: '6px 14px',
                    fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700,
                    textTransform: 'uppercase', letterSpacing: '0.12em',
                    background: view === v ? '#dc2626' : 'transparent',
                    color: view === v ? '#f5f5f0' : '#6b6b68',
                    border: 'none', cursor: 'pointer', transition: 'all 0.15s',
                  }}
                >
                  {v === 'slider' ? 'Slider' : 'Präzise'}
                </button>
              ))}
            </div>
          </div>

          {view === 'slider' ? (
            <>
              <SliderRow
                label="Runden" value={slRounds.sliderValue} min={1} max={30}
                display={String(slRounds.sliderValue[0])} inputVal={slRounds.inputValues[0]}
                onChange={slRounds.handleSliderChange} onInputChange={slRounds.handleInputChange} onBlur={slRounds.validateAndUpdateValue}
              />
              <SliderRow
                label="Rundendauer" value={slRoundDur.sliderValue} min={5} max={1800} step={5}
                display={fmtS(slRoundDur.sliderValue[0])} inputVal={slRoundDur.inputValues[0]}
                onChange={slRoundDur.handleSliderChange} onInputChange={slRoundDur.handleInputChange} onBlur={slRoundDur.validateAndUpdateValue}
              />
              <SliderRow
                label="Pause" value={slRestDur.sliderValue} min={0} max={300} step={5}
                display={slRestDur.sliderValue[0] === 0 ? 'Keine' : fmtS(slRestDur.sliderValue[0])} inputVal={slRestDur.inputValues[0]}
                onChange={slRestDur.handleSliderChange} onInputChange={slRestDur.handleInputChange} onBlur={slRestDur.validateAndUpdateValue}
              />
            </>
          ) : (
            <ClassicControls
              rounds={clRounds} setRounds={setClRounds}
              roundMin={clRoundMin} setRoundMin={setClRoundMin}
              roundSec={clRoundSec} setRoundSec={setClRoundSec}
              restMin={clRestMin}  setRestMin={setClRestMin}
              restSec={clRestSec}  setRestSec={setClRestSec}
            />
          )}
        </div>

        {/* Summary */}
        <div style={{ textAlign: 'center', marginBottom: 20, fontFamily: 'var(--f-mono)', fontSize: 11, color: '#6b6b68' }}>
          <span style={{ color: '#9a9a96', fontWeight: 700 }}>{sport.label} · {unitLabel}</span>
          {'  '}·{'  '}
          {r} × {fmtS(rd)}
          {rs > 0 ? ` + ${fmtS(rs)} Pause` : ''}
          {'  '}·{'  '}Gesamt ca.{' '}
          <span style={{ color: '#f5f5f0', fontWeight: 700 }}>{fmtS(totalS)}</span>
        </div>

        <button
          onClick={handleStart}
          disabled={rd < 5}
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            width: '100%', background: '#dc2626', color: '#f5f5f0', border: 'none',
            padding: '20px 24px', fontFamily: 'var(--f-mono)', fontSize: 13, fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '0.18em',
            cursor: rd < 5 ? 'not-allowed' : 'pointer', opacity: rd < 5 ? 0.4 : 1,
          }}
        >
          <Zap size={16} />
          Timer starten
        </button>
      </div>
    </div>
  )
}
