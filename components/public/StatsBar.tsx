export function StatsBar() {
  const STATS = [
    { value: '12', label: 'Jahre auf der Matte' },
    { value: '380', label: 'Aktive Mitglieder' },
    { value: '34', label: 'Klassen pro Woche' },
    { value: '11', label: 'Schwarzgurte im Haus' },
    { value: '6am', label: 'Erste Klasse täglich' },
  ]

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(5, 1fr)',
      borderTop: '1px solid rgba(245,245,240,0.12)',
      background: '#0a0a0a',
    }}>
      {STATS.map((stat, i) => (
        <div
          key={stat.label}
          style={{
            padding: '20px 16px',
            borderRight: i < STATS.length - 1 ? '1px solid rgba(245,245,240,0.12)' : 'none',
            textAlign: 'center',
          }}
        >
          <div style={{
            fontFamily: 'var(--f-mono)',
            fontSize: 32,
            fontWeight: 700,
            color: '#f5f5f0',
            letterSpacing: '-0.04em',
            lineHeight: 1,
            marginBottom: 6,
          }}>
            {stat.value}
          </div>
          <div style={{
            fontFamily: 'var(--f-mono)',
            fontSize: 9,
            textTransform: 'uppercase',
            letterSpacing: '0.12em',
            color: '#6b6b68',
          }}>
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  )
}
