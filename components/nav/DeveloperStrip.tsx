import { Zap } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

interface Props {
  collapsed?: boolean
}

export function DeveloperStrip({ collapsed }: Props) {
  return (
    <div className={cn(
      'flex shrink-0 items-center gap-2 border-b border-violet-500/20 bg-violet-950/40 px-3 py-2',
      collapsed && 'justify-center px-2',
    )}>
      <Zap size={12} className="shrink-0 text-violet-400" />
      {!collapsed && (
        <span className="text-[10px] font-semibold uppercase tracking-widest text-violet-400">
          God Mode
        </span>
      )}
    </div>
  )
}
