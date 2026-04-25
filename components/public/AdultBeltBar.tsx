const ADULT_BELTS = [
  { name: 'Weiß',    color: 'var(--belt-white)' },
  { name: 'Blau',    color: 'var(--belt-blue)' },
  { name: 'Lila',    color: 'var(--belt-purple)' },
  { name: 'Braun',   color: 'var(--belt-brown)' },
  { name: 'Schwarz', color: 'var(--belt-black)', outline: '1px solid rgba(245,245,240,0.25)' },
]

export function AdultBeltBar() {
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
        Gürtelweg Adult
      </p>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        {ADULT_BELTS.map((belt, i) => (
          <div key={belt.name} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                height: 8,
                width: 48,
                background: belt.color,
                outline: belt.outline,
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
            {i < ADULT_BELTS.length - 1 && (
              <span style={{ color: '#dc2626', fontSize: 12, lineHeight: '8px', marginTop: 0, paddingTop: 0 }}>
                →
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
