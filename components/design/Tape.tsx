interface Props {
  children: React.ReactNode
  dark?: boolean
}
export function Tape({ children, dark = false }: Props) {
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 8,
      fontFamily: 'var(--f-mono)', fontSize: 10, letterSpacing: '0.18em',
      textTransform: 'uppercase',
      color: dark ? '#0a0a0a' : '#f5f5f0',
      fontWeight: 600,
    }}>
      <span style={{ width: 18, height: 2, background: '#dc2626', flexShrink: 0 }}/>
      {children}
    </span>
  )
}
