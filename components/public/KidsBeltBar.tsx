const KIDS_BELTS = [
  { name: 'Weiß',   color: '#e8e4d9' },
  { name: 'Grau',   color: '#9ca3af' },
  { name: 'Gelb',   color: '#d4b800' },
  { name: 'Orange', color: '#f97316' },
  { name: 'Grün',   color: '#16a34a' },
]

export function KidsBeltBar() {
  return (
    <div style={{ marginBottom: 0 }}>
      <p style={{
        fontFamily: 'var(--f-mono)',
        fontSize: 9,
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
        color: '#6b6b68',
        marginBottom: 12,
        marginTop: 0,
      }}>
        Gürtelweg Kinder
      </p>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        {KIDS_BELTS.map((belt, i) => (
          <div key={belt.name} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                height: 8,
                width: 48,
                background: belt.color,
                borderRadius: 2,
                marginBottom: 6,
              }} />
              <p style={{
                fontFamily: 'var(--f-mono)',
                fontSize: 8,
                letterSpacing: '0.1em',
                textTransform: 'uppercase',
                color: '#6b6b68',
                margin: 0,
              }}>
                {belt.name}
              </p>
            </div>
            {i < KIDS_BELTS.length - 1 && (
              <span style={{ color: '#dc2626', fontSize: 12, lineHeight: '8px' }}>
                →
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
