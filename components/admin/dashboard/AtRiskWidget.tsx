import Link from 'next/link'
import { AlertTriangle } from 'lucide-react'
import type { AtRiskMember } from '@/app/actions/admin'

function dayLabel(days: number | null) {
  if (days === null) return 'Noch nie'
  if (days === 0) return 'Heute'
  return `${days}d`
}

export function AtRiskWidget({ members }: { members: AtRiskMember[] }) {
  return (
    <div className="border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <AlertTriangle size={14} className="text-amber-500" />
          <span className="text-xs font-bold uppercase tracking-widest text-foreground">At Risk</span>
          {members.length > 0 && (
            <span className="flex h-4 min-w-4 items-center justify-center bg-amber-500 px-1 text-[9px] font-bold text-white">
              {members.length}
            </span>
          )}
        </div>
        <Link href="/admin/mitglieder" className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground">
          Alle →
        </Link>
      </div>

      {members.length === 0 ? (
        <p className="px-4 py-6 text-center text-xs text-muted-foreground">Alle aktiv ✓</p>
      ) : (
        <ul className="divide-y divide-border">
          {members.map(m => (
            <li key={m.profileId} className="flex items-center justify-between px-4 py-2.5">
              <span className="text-sm font-medium text-foreground truncate">{m.name}</span>
              <span className={`ml-3 shrink-0 font-mono text-xs font-bold ${
                m.daysSince === null || m.daysSince >= 60 ? 'text-destructive' : 'text-amber-500'
              }`}>
                {dayLabel(m.daysSince)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
