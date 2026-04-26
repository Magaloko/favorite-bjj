import Link from 'next/link'
import { Cake } from 'lucide-react'
import type { BirthdayMember } from '@/app/actions/admin'

export function BirthdaysWidget({ birthdays }: { birthdays: BirthdayMember[] }) {
  return (
    <div className="border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Cake size={14} className="text-pink-500" />
          <span className="text-xs font-bold uppercase tracking-widest text-foreground">Geburtstage</span>
          {birthdays.length > 0 && (
            <span className="flex h-4 min-w-4 items-center justify-center bg-pink-500 px-1 text-[9px] font-bold text-white">
              {birthdays.length}
            </span>
          )}
        </div>
        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Diese Woche</span>
      </div>

      {birthdays.length === 0 ? (
        <p className="px-4 py-6 text-center text-xs text-muted-foreground">Keine Geburtstage diese Woche</p>
      ) : (
        <ul className="divide-y divide-border">
          {birthdays.map(b => (
            <li key={b.profileId} className="flex items-center justify-between px-4 py-2.5">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{b.name}</p>
                <p className="text-[10px] text-muted-foreground">wird {b.age}</p>
              </div>
              <span className="ml-3 shrink-0 font-mono text-xs font-bold text-pink-500">
                {b.daysUntil === 0 ? 'Heute 🎂' : `in ${b.daysUntil}d`}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
