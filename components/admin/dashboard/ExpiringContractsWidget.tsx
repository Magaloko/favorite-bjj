import Link from 'next/link'
import { FileText } from 'lucide-react'
import type { ExpiringContract } from '@/app/actions/admin'

export function ExpiringContractsWidget({ contracts }: { contracts: ExpiringContract[] }) {
  return (
    <div className="border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <FileText size={14} className="text-orange-500" />
          <span className="text-xs font-bold uppercase tracking-widest text-foreground">Verträge ablaufend</span>
          {contracts.length > 0 && (
            <span className="flex h-4 min-w-4 items-center justify-center bg-orange-500 px-1 text-[9px] font-bold text-white">
              {contracts.length}
            </span>
          )}
        </div>
        <Link href="/admin/mitglieder" className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground">
          Alle →
        </Link>
      </div>

      {contracts.length === 0 ? (
        <p className="px-4 py-6 text-center text-xs text-muted-foreground">Keine in den nächsten 30 Tagen</p>
      ) : (
        <ul className="divide-y divide-border">
          {contracts.map(c => (
            <li key={c.profileId} className="flex items-center justify-between px-4 py-2.5">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{c.name}</p>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wide">{c.category}</p>
              </div>
              <span className={`ml-3 shrink-0 font-mono text-xs font-bold ${
                c.daysLeft <= 7 ? 'text-destructive' : c.daysLeft <= 14 ? 'text-amber-500' : 'text-muted-foreground'
              }`}>
                {c.daysLeft}d
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
