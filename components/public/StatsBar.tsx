const C = {
  chalk: 'var(--pub-text)', dim: 'var(--pub-dim)', ink: 'var(--pub-bg)',
  border: 'var(--pub-border-md)',
}

const STATS = [
  { value: '12', label: 'Jahre auf der Matte' },
  { value: '380', label: 'Aktive Mitglieder' },
  { value: '34', label: 'Klassen pro Woche' },
  { value: '11', label: 'Schwarzgurte im Haus' },
  { value: '6am', label: 'Erste Klasse täglich' },
]

export function StatsBar() {
  return (
    <div
      style={{ background: C.ink, borderTop: `1px solid ${C.border}` }}
      className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
    >
      {STATS.map((stat, i) => (
        <div
          key={stat.label}
          style={{
            padding: '24px 20px', textAlign: 'center',
            borderRight: i < STATS.length - 1 ? `1px solid ${C.border}` : undefined,
            borderBottom: `1px solid ${C.border}`,
          }}
        >
          <div style={{
            fontFamily: 'var(--f-mono)', fontSize: 36, fontWeight: 700,
            color: C.chalk, letterSpacing: '-0.04em', lineHeight: 1, marginBottom: 8,
          }}>
            {stat.value}
          </div>
          <div style={{
            fontFamily: 'var(--f-mono)', fontSize: 9,
            textTransform: 'uppercase', letterSpacing: '0.14em', color: C.dim,
          }}>
            {stat.label}
          </div>
        </div>
      ))}
    </div>
  )
}
