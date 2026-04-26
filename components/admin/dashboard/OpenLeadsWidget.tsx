import Link from 'next/link'
import { Inbox } from 'lucide-react'
import type { LeadsByStatus } from '@/app/actions/admin'

export function OpenLeadsWidget({ leads }: { leads: LeadsByStatus }) {
  const total = leads.totals.new + leads.totals.contacted
  const allOpen = [...leads.new.map(l => ({ ...l, badge: 'Neu', color: 'text-green-500 bg-green-500' })),
                   ...leads.contacted.map(l => ({ ...l, badge: 'Kontaktiert', color: 'text-blue-500 bg-blue-500' }))]

  return (
    <div className="border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Inbox size={14} className="text-green-500" />
          <span className="text-xs font-bold uppercase tracking-widest text-foreground">Offene Leads</span>
          {total > 0 && (
            <span className="flex h-4 min-w-4 items-center justify-center bg-green-500 px-1 text-[9px] font-bold text-white">
              {total}
            </span>
          )}
        </div>
        <Link href="/admin/leads" className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground hover:text-foreground">
          Alle →
        </Link>
      </div>

      <div className="flex gap-4 border-b border-border px-4 py-2">
        <div className="text-center">
          <p className="font-mono text-lg font-black text-green-500">{leads.totals.new}</p>
          <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Neu</p>
        </div>
        <div className="text-center">
          <p className="font-mono text-lg font-black text-blue-500">{leads.totals.contacted}</p>
          <p className="text-[9px] uppercase tracking-wider text-muted-foreground">Kontaktiert</p>
        </div>
      </div>

      {allOpen.length === 0 ? (
        <p className="px-4 py-6 text-center text-xs text-muted-foreground">Keine offenen Leads ✓</p>
      ) : (
        <ul className="divide-y divide-border">
          {allOpen.slice(0, 5).map(l => (
            <li key={l.id} className="flex items-center justify-between px-4 py-2.5">
              <span className="text-sm font-medium text-foreground truncate">{l.full_name}</span>
              <span className={`ml-3 shrink-0 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide ${l.color.split(' ')[0]} bg-opacity-10 border border-current`}>
                {l.badge}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
