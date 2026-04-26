import Link from 'next/link'
import { CountdownClient } from '@/components/public/CountdownClient'
import type { NextClassInfo } from '@/lib/schedule'

interface Props {
  nextClass: NextClassInfo | null
}

export function CountdownStrip({ nextClass }: Props) {
  if (!nextClass) return null

  const { name, startsAt, endsAt, isLive } = nextClass
  const label = isLive ? 'Jetzt' : 'Nächste Klasse'
  const suffix = isLive ? 'endet in' : 'beginnt in'

  return (
    <div style={{
      background: 'rgba(10,10,10,0.97)',
      borderBottom: '1px solid rgba(245,245,240,0.06)',
      height: 44,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 24px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        {isLive && (
          <div style={{
            width: 6, height: 6,
            borderRadius: '50%',
            background: '#dc2626',
            animation: 'pulse 2s infinite',
            flexShrink: 0,
          }} />
        )}
        <span style={{
          fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700,
          letterSpacing: '0.22em', textTransform: 'uppercase',
          color: isLive ? '#dc2626' : '#9a9a96',
        }}>
          {label}:
        </span>
        <span style={{
          fontFamily: 'var(--f-mono)', fontSize: 11, fontWeight: 700,
          color: '#f5f5f0', letterSpacing: '0.06em',
        }}>
          {name}
        </span>
        <span style={{
          fontFamily: 'var(--f-mono)', fontSize: 9,
          color: '#6b6b68', letterSpacing: '0.1em',
        }}>
          {suffix}
        </span>
        <CountdownClient
          startsAt={startsAt.toISOString()}
          endsAt={endsAt.toISOString()}
          isLive={isLive}
        />
      </div>

      <Link
        href="/trainingsplan"
        className="hidden md:block"
        style={{
          fontFamily: 'var(--f-mono)', fontSize: 9, fontWeight: 700,
          letterSpacing: '0.14em', textTransform: 'uppercase',
          color: '#9a9a96', textDecoration: 'none',
        }}
      >
        → Stundenplan
      </Link>
    </div>
  )
}
