interface Props {
  belt: 'white' | 'blue' | 'purple' | 'brown' | 'black'
  stripes?: number
  height?: number
}

const COLORS = {
  white:  '#e8e4d9',
  blue:   '#1e3a5f',
  purple: '#4c1d95',
  brown:  '#5a3a22',
  black:  '#0a0a0a',
}

export function BeltBar({ belt, stripes = 0, height = 16 }: Props) {
  return (
    <div style={{
      height,
      width: '100%',
      background: COLORS[belt],
      position: 'relative',
      border: belt === 'white' ? '1px solid #0a0a0a' : 'none',
    }}>
      <div style={{
        position: 'absolute', right: '14%', top: 0, bottom: 0, width: '18%',
        background: '#0a0a0a',
        borderLeft: '2px solid #f5f5f0',
        borderRight: '2px solid #f5f5f0',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 3,
      }}>
        {[0,1,2,3].map(i => (
          <div key={i} style={{
            width: 2, height: '60%',
            background: i < stripes ? '#f5f5f0' : 'transparent',
            border: i < stripes ? 'none' : '1px solid rgba(245,245,240,0.2)',
          }}/>
        ))}
      </div>
    </div>
  )
}
