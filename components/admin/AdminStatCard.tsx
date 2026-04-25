// components/admin/AdminStatCard.tsx
interface AdminStatCardProps {
  label: string
  value: number | string
  highlight?: boolean
  accentColor?: string
}

export function AdminStatCard({ label, value, highlight = false, accentColor }: AdminStatCardProps) {
  return (
    <div
      className="border border-border bg-card p-6"
      style={accentColor ? { borderTop: `2px solid ${accentColor}` } : undefined}
    >
      <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{label}</p>
      <p
        className={`mt-2 text-4xl font-black ${highlight ? 'text-primary' : 'text-foreground'}`}
        style={{ fontFamily: 'var(--font-mono)', color: accentColor && !highlight ? accentColor : undefined }}
      >
        {value}
      </p>
    </div>
  )
}
