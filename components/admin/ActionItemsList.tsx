import type { CSSProperties } from 'react'

interface ActionItem {
  icon: string
  label: string
  subtitle: string
  color: string
  href: string
  key: string
  linkLabel?: string
}

interface Props {
  items: ActionItem[]
}

export function ActionItemsList({ items }: Props) {
  const rowStyle = (color: string): CSSProperties => ({
    background: '#111',
    borderLeft: `3px solid ${color}`,
    padding: '10px 14px',
    marginBottom: 6,
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  })
  const linkStyle = (color: string): CSSProperties => ({
    fontFamily: 'var(--f-mono)',
    fontSize: 9,
    color,
    textDecoration: 'none',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    whiteSpace: 'nowrap',
  })

  if (items.length === 0) {
    return (
      <div style={{ background: '#111', padding: '10px 14px', color: '#6b6b68', fontFamily: 'var(--f-mono)', fontSize: 11 }}>
        ✓ Alles erledigt
      </div>
    )
  }

  return (
    <div>
      {items.map(item => (
        <div key={item.key} style={rowStyle(item.color)}>
          <div>
            <div style={{ fontFamily: 'var(--f-mono)', fontSize: 11, fontWeight: 700, color: '#f5f5f0' }}>
              {item.icon} {item.label}
            </div>
            <div style={{ fontFamily: 'var(--f-mono)', fontSize: 10, color: '#6b6b68', marginTop: 2 }}>
              {item.subtitle}
            </div>
          </div>
          <a href={item.href} style={linkStyle(item.color)}>
            {item.linkLabel ?? 'Ansehen →'}
          </a>
        </div>
      ))}
    </div>
  )
}
