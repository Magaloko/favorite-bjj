'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { CalendarDays, Trophy } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

const TABS = [
  { key: 'klassen',  label: 'Klassen',  Icon: CalendarDays },
  { key: 'turniere', label: 'Turniere', Icon: Trophy },
] as const

export function KalenderTabNav() {
  const params = useSearchParams()
  const active = params.get('tab') ?? 'klassen'

  return (
    <div className="mb-6 flex border-b border-border">
      {TABS.map(({ key, label, Icon }) => (
        <Link
          key={key}
          href={`/admin/klassen${key === 'klassen' ? '' : `?tab=${key}`}`}
          className={cn(
            'flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-bold transition-colors',
            active === key
              ? 'border-primary text-foreground'
              : 'border-transparent text-muted-foreground hover:text-foreground',
          )}
        >
          <Icon size={15} />
          {label}
        </Link>
      ))}
    </div>
  )
}
