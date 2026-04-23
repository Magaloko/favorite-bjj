export function StatsBar() {
  const STATS = [
    { value: '12', label: 'Jahre auf der Matte' },
    { value: '380', label: 'Aktive Mitglieder' },
    { value: '34', label: 'Klassen pro Woche' },
    { value: '11', label: 'Schwarzgurte im Haus' },
    { value: '6am', label: 'Erste Klasse täglich' },
  ]

  return (
    <div
      className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
      style={{
        borderTop: '1px solid rgba(245,245,240,0.12)',
        background: '#0a0a0a',
      }}
    >
      {STATS.map((stat, i) => (
        <div
          key={stat.label}
          className={`p-5 text-center ${i < STATS.length - 1 ? 'border-r border-b lg:border-b-0' : ''}`}
          style={{
            borderColor: 'rgba(245,245,240,0.12)',
          }}
        >
          <div
            style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 32,
              fontWeight: 700,
              color: '#f5f5f0',
              letterSpacing: '-0.04em',
              lineHeight: 1,
              marginBottom: 6,
            }}
          >
            {stat.value}
          </div>
          <div
            style={{
              fontFamily: 'var(--f-mono)',
              fontSize: 9,
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              color: '#6b6b68',
            }}
          >
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  )
}
